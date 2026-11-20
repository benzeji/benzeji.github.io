begin;

create schema if not exists site_stats;
revoke all on schema site_stats from public, anon, authenticated;

create table site_stats.owner (
  only_owner boolean primary key default true check (only_owner),
  user_id uuid not null references auth.users(id) on delete cascade
);

create table site_stats.page_views (
  viewed_at timestamptz not null default statement_timestamp(),
  browser_id uuid not null,
  page_path text not null
);

create index page_views_viewed_at_idx on site_stats.page_views (viewed_at);
create index page_views_browser_idx on site_stats.page_views (browser_id, viewed_at);

alter table site_stats.owner enable row level security;
alter table site_stats.page_views enable row level security;
revoke all on all tables in schema site_stats from public, anon, authenticated;

create function public.record_site_view(page_path text, browser_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if $2 is null or $1 is null or not (
    $1 in ('/', '/news/', '/news/post.html', '/privacy-policy/', '/careers/', '/contact/', '/press-kit/', '/tts/')
    or $1 ~ '^/news/post[.]html[?]slug=[a-z0-9-]{1,120}$'
  ) then
    return;
  end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended($2::text, 0));
  insert into site_stats.page_views (page_path, browser_id)
  select $1, $2
  where not exists (
    select 1 from site_stats.page_views as recent
    where recent.browser_id = $2 and recent.page_path = $1
      and recent.viewed_at > statement_timestamp() - interval '2 seconds'
  );
end;
$$;

create function public.get_site_stats(period_days integer)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare result jsonb;
begin
  if not exists (select 1 from site_stats.owner where user_id = auth.uid()) then
    raise insufficient_privilege using message = 'Stats owner access required';
  end if;

  if period_days is null or period_days not in (1, 3, 7, 30) then
    raise invalid_parameter_value using message = 'Invalid stats period';
  end if;

  with recent as (
    select page_path, browser_id from site_stats.page_views
    where viewed_at >= statement_timestamp() - period_days * interval '24 hours'
  ), pages as (
    select page_path as path, count(*) as views from recent group by page_path
  )
  select jsonb_build_object(
    'visitors', (select count(distinct browser_id) from recent),
    'views', (select count(*) from recent),
    'pages', coalesce((select jsonb_agg(to_jsonb(pages) order by views desc, path) from pages), '[]'::jsonb)
  ) into result;

  return result;
end;
$$;

revoke all on function public.record_site_view(text, uuid) from public, anon, authenticated;
revoke all on function public.get_site_stats(integer) from public, anon, authenticated;
grant execute on function public.record_site_view(text, uuid) to anon;
grant execute on function public.get_site_stats(integer) to authenticated;

commit;
