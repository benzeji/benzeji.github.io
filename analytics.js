import { analyticsConfigured, analyticsRequest } from "./analytics-api.js";

const visitorKey = "benzeji-analytics-visitor";
let recorded = false;

export function recordPageView() {
  if (!analyticsConfigured || recorded || !crypto.randomUUID) return;

  let path = location.pathname.replace(/\/index\.html$/, "/");
  if (path === "/news/post.html") {
    const slug = new URLSearchParams(location.search).get("slug");
    if (slug && /^[a-z0-9-]{1,120}$/.test(slug)) path += `?slug=${slug}`;
  } else {
    path = path.replace(/\/?$/, "/");
    if (!["/", "/news/", "/privacy-policy/", "/careers/", "/contact/", "/press-kit/", "/tts/"].includes(path)) return;
  }

  try {
    const visitor = localStorage.getItem(visitorKey) || crypto.randomUUID();
    localStorage.setItem(visitorKey, visitor);
    recorded = true;
    void analyticsRequest("/rest/v1/rpc/record_site_view", {
      page_path: path,
      browser_id: visitor,
    }, undefined, { keepalive: true }).catch(() => {});
  } catch {
    // Analytics must not interfere with browsing when storage is unavailable.
  }
}
