(() => {
  "use strict";

  const BENZEJI_MARK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" aria-hidden="true">
    <defs>
      <linearGradient id="bz-mark-grad" x1="8" y1="5" x2="57" y2="59" gradientUnits="userSpaceOnUse">
        <stop stop-color="#BF4342"/>
        <stop offset=".52" stop-color="#E16A69"/>
        <stop offset="1" stop-color="#7D2731"/>
      </linearGradient>
    </defs>
    <path fill="#0B0D12" d="M12 4h31l9 9v13l-6 6 8 8v11l-9 9H12L5 53V11z"/>
    <path fill="url(#bz-mark-grad)" d="M16 12h24l5 5v8l-5 5H16zm0 24h27l4 4v7l-5 5H16zm8-16v4h13l2-2-2-2zm0 24v4h15l2-2-2-2z"/>
  </svg>`;

  const I18N = {
    ru: {
      devProgress: "Прогресс разработки",
      progressShort: "Прогресс",
      nowWorking: "Сейчас в работе",
      liveBadge: "В работе",
      slideSprint: "В работе / Спринт",
      slideDone: "Сделано в игре",
      slideBuild: "Прогресс билда",
      wip: "В работе",
      next: "Далее",
      done: "Готово",
      systemsReady: "Систем готово",
      ofTotal: "из",
      vehicles: "Авто",
      items: "Предметы",
      systems: "Системы",
      tests: "Тесты",
      recentlyDone: "Недавно готово",
      activeTasks: "Активные задачи",
      gameSystems: "Системы игры",
      barDone: "Сделано",
      barBuild: "Билд",
      barRecent: "Готово",
      barSprint: "Спринт",
      loadingTitle: "Загрузка статуса Project Zarya…",
      loadingSub: "Подключение к данным прогресса",
      errorTitle: "Ожидание data.json",
      errorSub: "Запустите синхронизацию (node src/sync.mjs)",
      noTasks: "Активных задач пока нет",
      noRecent: "Завершённых задач пока нет",
      liveSync: "LIVE",
      telemetryVehicles: "авто",
      telemetryItems: "предм.",
      telemetryTests: "тестов",
      telemetrySystems: "систем",
    },
    en: {
      devProgress: "Development Progress",
      progressShort: "Progress",
      nowWorking: "In Progress Now",
      liveBadge: "Working",
      slideSprint: "In Progress / Sprint",
      slideDone: "Done in Game",
      slideBuild: "Build Telemetry",
      wip: "WIP",
      next: "Next",
      done: "Done",
      systemsReady: "Systems ready",
      ofTotal: "of",
      vehicles: "Vehicles",
      items: "Items",
      systems: "Systems",
      tests: "Tests",
      recentlyDone: "Recently Done",
      activeTasks: "Active Tasks",
      gameSystems: "Game Systems",
      barDone: "Done",
      barBuild: "Build",
      barRecent: "Completed",
      barSprint: "Sprint",
      loadingTitle: "Loading Project Zarya status…",
      loadingSub: "Connecting to progress telemetry",
      errorTitle: "Waiting for data.json",
      errorSub: "Run sync (node src/sync.mjs)",
      noTasks: "No active tasks listed",
      noRecent: "No recently completed items yet",
      liveSync: "LIVE",
      telemetryVehicles: "vehicles",
      telemetryItems: "items",
      telemetryTests: "tests",
      telemetrySystems: "systems",
    },
  };

  function parseConfig() {
    const params = new URLSearchParams(window.location.search);
    const rawLayout = (params.get("layout") || "card").toLowerCase();
    const layout = ["card", "bar", "sidebar"].includes(rawLayout) ? rawLayout : "card";

    const rawLang = (params.get("lang") || "ru").toLowerCase();
    const lang = rawLang === "en" ? "en" : "ru";

    const rawBg = (params.get("bg") || "glass").toLowerCase();
    const bg = ["glass", "solid", "minimal"].includes(rawBg) ? rawBg : "glass";

    const parsedRotate = Number(params.get("rotate"));
    let rotate = Number.isFinite(parsedRotate) ? parsedRotate : 10;
    if (params.get("rotate") === null || params.get("rotate") === "") rotate = 10;
    if (rotate <= 0) rotate = 0;
    else rotate = Math.max(3, Math.min(120, rotate));

    const parsedScale = Number(params.get("scale"));
    const scale = Number.isFinite(parsedScale) && parsedScale > 0
      ? Math.max(0.5, Math.min(2.5, parsedScale))
      : 1;

    const parsedPoll = Number(params.get("poll"));
    const poll = Number.isFinite(parsedPoll) && parsedPoll > 0
      ? Math.max(5, Math.min(600, parsedPoll))
      : 60;

    return { layout, lang, bg, rotate, scale, poll };
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function pickText(val, lang) {
    if (val == null) return "";
    if (typeof val === "string") return val;
    if (typeof val === "object") {
      return String(val[lang] || val.ru || val.en || "");
    }
    return String(val);
  }

  function clampPct(value) {
    const n = Number(value);
    if (!Number.isFinite(n)) return 0;
    return Math.max(0, Math.min(100, Math.round(n)));
  }

  function formatShortDate(iso, lang) {
    if (!iso) return "";
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return String(iso).slice(5, 10);
    try {
      return date.toLocaleDateString(lang === "ru" ? "ru-RU" : "en-US", {
        day: "2-digit",
        month: "short",
      });
    } catch {
      return String(iso).slice(0, 10);
    }
  }

  function buildDataSignature(data) {
    if (!data || typeof data !== "object") return "";
    try {
      return JSON.stringify({
        g: data.generatedAt,
        p: data.project?.overallProgress,
        v: data.project?.version,
        nv: data.project?.nextVersion,
        f: data.streamFocus,
        cw: data.currentWork?.inProgress?.length,
        cw0: data.currentWork?.inProgress?.[0]?.id,
        rd0: data.currentWork?.recentlyDone?.[0]?.id,
        m: data.metrics,
      });
    } catch {
      return String(data.generatedAt || Date.now());
    }
  }

  const config = parseConfig();
  const t = I18N[config.lang];
  const root = document.getElementById("obs-root");

  document.documentElement.lang = config.lang;
  document.body.dataset.layout = config.layout;
  document.body.dataset.bg = config.bg;
  document.body.dataset.lang = config.lang;
  document.documentElement.style.setProperty("--scale", String(config.scale));
  if (config.rotate > 0) {
    document.documentElement.style.setProperty("--rotate-ms", `${config.rotate * 1000}ms`);
  }

  const state = {
    data: null,
    signature: "",
    slideIndex: 0,
    rotateTimer: null,
    pollTimer: null,
    sse: null,
    isLocalLiveMode: false,
    sseConnected: false,
    sseFailures: 0,
    flashTimer: null,
  };

  function getActiveFocus(data) {
    const focus = data.streamFocus || {};
    const cw = data.currentWork || {};
    const inProg = Array.isArray(cw.inProgress) ? cw.inProgress : [];
    const upNext = Array.isArray(cw.upNext) ? cw.upNext : [];

    if (focus.active && pickText(focus.title, config.lang).trim()) {
      return {
        isLiveFocus: true,
        label: pickText(focus.label, config.lang) || t.nowWorking,
        title: pickText(focus.title, config.lang),
        note: pickText(focus.note, config.lang),
        progress: Number.isFinite(Number(focus.progress)) ? clampPct(focus.progress) : null,
      };
    }

    const fallbackTask = inProg[0] || upNext[0];
    if (fallbackTask) {
      return {
        isLiveFocus: false,
        label: t.nowWorking,
        title: pickText(fallbackTask.title, config.lang),
        note: pickText(cw.sprintTitle, config.lang),
        progress: null,
      };
    }

    return {
      isLiveFocus: false,
      label: t.nowWorking,
      title: pickText(cw.sprintTitle, config.lang) || (data.project?.name || "Project Zarya"),
      note: "",
      progress: null,
    };
  }

  function getCombinedTasks(data, maxCount) {
    const cw = data.currentWork || {};
    const inProg = Array.isArray(cw.inProgress) ? cw.inProgress : [];
    const upNext = Array.isArray(cw.upNext) ? cw.upNext : [];
    const list = [];

    for (const item of inProg) {
      list.push({ ...item, _kind: "wip" });
    }
    if (list.length < maxCount) {
      for (const item of upNext) {
        if (list.length >= maxCount) break;
        list.push({ ...item, _kind: "next" });
      }
    }
    return list.slice(0, maxCount);
  }

  function renderVersionPill(project) {
    const ver = project.version ? `v${project.version}` : "";
    const next = project.nextVersion ? `${project.nextVersion}` : "";
    if (ver && next && next !== project.version) {
      return `<span class="obs-version-pill">${escapeHtml(ver)}<span class="arrow">→</span>${escapeHtml(next)}</span>`;
    }
    if (ver) {
      return `<span class="obs-version-pill">${escapeHtml(ver)}</span>`;
    }
    return "";
  }

  function renderStateScreen(kind) {
    const isError = kind === "error";
    root.innerHTML = `
      <div class="obs-shell obs-state-card">
        ${isError ? `<span class="obs-mark">${BENZEJI_MARK_SVG}</span>` : `<span class="obs-spinner" aria-hidden="true"></span>`}
        <div class="obs-state-text">
          <span class="obs-state-title">${escapeHtml(isError ? t.errorTitle : t.loadingTitle)}</span>
          <span class="obs-state-sub">${escapeHtml(isError ? t.errorSub : t.loadingSub)}</span>
        </div>
      </div>`;
  }

  /* ------------------------------------------------------------------------
     LAYOUT: CARD
     ------------------------------------------------------------------------ */
  function renderCard(data) {
    const project = data.project || {};
    const metrics = data.metrics || {};
    const cw = data.currentWork || {};
    const systems = Array.isArray(data.systems) ? data.systems : [];
    const overall = clampPct(project.overallProgress);
    const phase = pickText(project.phase, config.lang);
    const focus = getActiveFocus(data);

    const tasks = getCombinedTasks(data, 4);
    const doneSystems = systems.filter((s) => s.status === "done");
    const sysDoneCount = Number.isFinite(Number(metrics.systemsDone)) ? metrics.systemsDone : doneSystems.length;
    const sysTotalCount = Number.isFinite(Number(metrics.systemsTotal)) ? metrics.systemsTotal : systems.length;
    const recentlyDone = Array.isArray(cw.recentlyDone) ? cw.recentlyDone.slice(0, 3) : [];

    const slideTitles = [t.slideSprint, t.slideDone, t.slideBuild];
    const activeSlide = state.slideIndex % 3;

    const slide1Html = tasks.length
      ? `<ul class="obs-task-list">
          ${tasks.map((item) => {
            const prio = item.priority === "high" ? "is-high" : item.priority === "medium" ? "is-medium" : "";
            const tag = pickText(item.tag, config.lang);
            const chipLabel = tag || (item._kind === "wip" ? t.wip : t.next);
            const chipClass = item._kind === "wip" ? "obs-chip is-wip" : "obs-chip";
            return `
              <li class="obs-task-row">
                <span class="obs-prio-dot ${prio}"></span>
                <span class="obs-task-text">${escapeHtml(pickText(item.title, config.lang))}</span>
                <span class="${chipClass}">${escapeHtml(chipLabel)}</span>
              </li>`;
          }).join("")}
        </ul>`
      : `<div class="obs-empty-note">${escapeHtml(t.noTasks)}</div>`;

    const topDone = doneSystems.slice(0, 6);
    const slide2Html = `
      <div class="obs-done-grid">
        ${topDone.map((sys) => `
          <div class="obs-done-pill">
            <span class="obs-check" aria-hidden="true">✓</span>
            <span class="name">${escapeHtml(pickText(sys.title, config.lang))}</span>
          </div>`).join("")}
      </div>
      <div class="obs-done-summary">
        <span>${escapeHtml(t.systemsReady)}</span>
        <strong>${escapeHtml(sysDoneCount)} ${escapeHtml(t.ofTotal)} ${escapeHtml(sysTotalCount)}</strong>
      </div>`;

    const slide3Html = `
      <div class="obs-metrics-grid">
        <div class="obs-metric-tile">
          <span class="obs-metric-val">${escapeHtml(metrics.vehicles ?? 0)}</span>
          <span class="obs-metric-lbl">${escapeHtml(t.vehicles)}</span>
        </div>
        <div class="obs-metric-tile">
          <span class="obs-metric-val">${escapeHtml(metrics.items ?? 0)}</span>
          <span class="obs-metric-lbl">${escapeHtml(t.items)}</span>
        </div>
        <div class="obs-metric-tile">
          <span class="obs-metric-val">${escapeHtml(sysDoneCount)}/${escapeHtml(sysTotalCount)}</span>
          <span class="obs-metric-lbl">${escapeHtml(t.systems)}</span>
        </div>
        <div class="obs-metric-tile">
          <span class="obs-metric-val">${escapeHtml(metrics.tests ?? 0)}</span>
          <span class="obs-metric-lbl">${escapeHtml(t.tests)}</span>
        </div>
      </div>
      <div class="obs-recent-mini">
        ${recentlyDone.length
          ? recentlyDone.map((item) => `
            <div class="obs-recent-row">
              <span class="obs-check" aria-hidden="true">✓</span>
              <span class="text">${escapeHtml(pickText(item.title, config.lang))}</span>
              ${item.completedAt ? `<span class="date">${escapeHtml(formatShortDate(item.completedAt, config.lang))}</span>` : ""}
            </div>`).join("")
          : `<div class="obs-empty-note">${escapeHtml(t.noRecent)}</div>`}
      </div>`;

    const focusBarHtml = focus.isLiveFocus && focus.progress !== null && focus.progress > 0
      ? `<div class="obs-focus-bar">
          <div class="obs-progress-track is-thin">
            <div class="obs-progress-fill" style="width:${focus.progress}%"></div>
          </div>
        </div>`
      : "";

    root.innerHTML = `
      <article class="obs-shell obs-card" id="obs-shell">
        <header class="obs-card-header">
          <div class="obs-mark">${BENZEJI_MARK_SVG}</div>
          <div class="obs-title-wrap">
            <h1 class="obs-title">PROJECT <span class="accent">ZARYA</span></h1>
            <div class="obs-subtitle-row">
              <span class="obs-live-dot ${state.sseConnected && !focus.isLiveFocus ? "is-cyan" : ""}"></span>
              <span class="obs-subtitle-text">${escapeHtml(phase || project.studio || "Benzeji Games")}</span>
            </div>
          </div>
          ${renderVersionPill(project)}
        </header>

        <section class="obs-overall-block">
          <div class="obs-overall-meta">
            <span class="obs-overall-label">${escapeHtml(t.devProgress)}</span>
            <span class="obs-overall-pct">${overall}<small>%</small></span>
          </div>
          <div class="obs-progress-track">
            <div class="obs-progress-fill" style="width:${overall}%"></div>
          </div>
        </section>

        <section class="obs-focus-box">
          <div class="obs-focus-eyebrow">
            <span class="obs-focus-label">
              <span class="obs-live-dot"></span>
              ${escapeHtml(focus.label)}
            </span>
            ${focus.isLiveFocus && focus.progress !== null ? `<span class="obs-focus-pct">${focus.progress}%</span>` : ""}
          </div>
          <p class="obs-focus-title">${escapeHtml(focus.title)}</p>
          ${focus.note ? `<p class="obs-focus-note">${escapeHtml(focus.note)}</p>` : ""}
          ${focusBarHtml}
        </section>

        <section class="obs-deck-wrap">
          <div class="obs-deck-head">
            <span class="obs-deck-title" id="obs-deck-title">${escapeHtml(slideTitles[activeSlide])}</span>
            <div class="obs-deck-dots" role="tablist">
              ${slideTitles.map((title, idx) => `
                <button
                  type="button"
                  class="obs-deck-dot ${idx === activeSlide ? "is-active" : ""}"
                  data-slide-dot="${idx}"
                  aria-label="${escapeHtml(title)}"
                  aria-selected="${idx === activeSlide ? "true" : "false"}"></button>`).join("")}
            </div>
          </div>
          <div class="obs-deck">
            <div class="obs-slide ${activeSlide === 0 ? "is-active" : ""}" data-slide="0">${slide1Html}</div>
            <div class="obs-slide ${activeSlide === 1 ? "is-active" : ""}" data-slide="1">${slide2Html}</div>
            <div class="obs-slide ${activeSlide === 2 ? "is-active" : ""}" data-slide="2">${slide3Html}</div>
          </div>
        </section>

        ${config.rotate > 0 ? `<div class="obs-timer-track"><div class="obs-timer-fill is-running" id="obs-timer-fill"></div></div>` : ""}
      </article>`;

    root.querySelectorAll("[data-slide-dot]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.slideDot);
        if (Number.isInteger(idx)) {
          setActiveSlide(idx, slideTitles);
          restartRotation(slideTitles.length, slideTitles);
        }
      });
    });

    restartRotation(3, slideTitles);
  }

  /* ------------------------------------------------------------------------
     LAYOUT: BAR (horizontal broadcast ticker)
     ------------------------------------------------------------------------ */
  function renderBar(data) {
    const project = data.project || {};
    const metrics = data.metrics || {};
    const cw = data.currentWork || {};
    const systems = Array.isArray(data.systems) ? data.systems : [];
    const overall = clampPct(project.overallProgress);
    const focus = getActiveFocus(data);

    const doneSystems = systems.filter((s) => s.status === "done");
    const doneNames = doneSystems.slice(0, 4).map((s) => pickText(s.title, config.lang)).join(" · ");
    const sysDoneCount = Number.isFinite(Number(metrics.systemsDone)) ? metrics.systemsDone : doneSystems.length;
    const sysTotalCount = Number.isFinite(Number(metrics.systemsTotal)) ? metrics.systemsTotal : systems.length;
    const latestDone = Array.isArray(cw.recentlyDone) && cw.recentlyDone[0]
      ? pickText(cw.recentlyDone[0].title, config.lang)
      : "";
    const sprintTitle = pickText(cw.sprintTitle, config.lang);

    const tickerItems = [];
    if (doneNames) {
      tickerItems.push({ tag: t.barDone, cls: "", text: doneNames });
    }
    tickerItems.push({
      tag: t.barBuild,
      cls: "is-cyan",
      text: `${metrics.vehicles ?? 0} ${t.telemetryVehicles} · ${metrics.items ?? 0} ${t.telemetryItems} · ${sysDoneCount}/${sysTotalCount} ${t.telemetrySystems} · ${metrics.tests ?? 0} ${t.telemetryTests}`,
    });
    if (latestDone) {
      tickerItems.push({ tag: t.barRecent, cls: "", text: latestDone });
    }
    if (sprintTitle) {
      const nextPrefix = project.nextVersion ? `v${project.nextVersion}: ` : "";
      tickerItems.push({ tag: t.barSprint, cls: "is-crimson", text: `${nextPrefix}${sprintTitle}` });
    }

    const activeIdx = tickerItems.length ? state.slideIndex % tickerItems.length : 0;
    const verText = project.version
      ? (project.nextVersion && project.nextVersion !== project.version
          ? `v${project.version} → ${project.nextVersion}`
          : `v${project.version}`)
      : "";

    root.innerHTML = `
      <div class="obs-shell obs-bar" id="obs-shell">
        <div class="obs-bar-brand">
          <div class="obs-mark">${BENZEJI_MARK_SVG}</div>
          <div class="obs-bar-brand-text">
            <span class="obs-title">PROJECT <span class="accent">ZARYA</span></span>
            ${verText ? `<span class="obs-bar-ver">${escapeHtml(verText)}</span>` : ""}
          </div>
        </div>

        <span class="obs-bar-sep" aria-hidden="true"></span>

        <div class="obs-bar-progress">
          <div class="obs-bar-progress-top">
            <span class="obs-bar-progress-lbl">${escapeHtml(t.progressShort)}</span>
            <span class="obs-bar-progress-val">${overall}%</span>
          </div>
          <div class="obs-progress-track is-thin">
            <div class="obs-progress-fill" style="width:${overall}%"></div>
          </div>
        </div>

        <span class="obs-bar-sep" aria-hidden="true"></span>

        <div class="obs-bar-focus">
          <span class="obs-bar-badge">
            <span class="obs-live-dot"></span>
            ${escapeHtml(t.liveBadge)}${focus.isLiveFocus && focus.progress !== null && focus.progress > 0 ? ` · ${focus.progress}%` : ""}
          </span>
          <span class="obs-bar-focus-text">
            ${escapeHtml(focus.title)}${focus.note ? `<span class="obs-bar-focus-note">— ${escapeHtml(focus.note)}</span>` : ""}
          </span>
        </div>

        <span class="obs-bar-sep" aria-hidden="true"></span>

        <div class="obs-bar-ticker">
          ${tickerItems.map((item, idx) => `
            <div class="obs-bar-slide ${idx === activeIdx ? "is-active" : ""}" data-slide="${idx}">
              <span class="obs-bar-slide-tag ${item.cls}">${escapeHtml(item.tag)}</span>
              <span class="obs-bar-slide-text">${escapeHtml(item.text)}</span>
            </div>`).join("")}
        </div>

        ${config.rotate > 0 && tickerItems.length > 1
          ? `<div class="obs-timer-track"><div class="obs-timer-fill is-running" id="obs-timer-fill"></div></div>`
          : ""}
      </div>`;

    restartRotation(tickerItems.length, null);
  }

  /* ------------------------------------------------------------------------
     LAYOUT: SIDEBAR (vertical stream HUD, 350x640px)
     ------------------------------------------------------------------------ */
  function renderSidebar(data) {
    const project = data.project || {};
    const metrics = data.metrics || {};
    const cw = data.currentWork || {};
    const systems = Array.isArray(data.systems) ? data.systems : [];
    const overall = clampPct(project.overallProgress);
    const phase = pickText(project.phase, config.lang);
    const focus = getActiveFocus(data);

    const tasks = getCombinedTasks(data, 3);
    const recentlyDone = Array.isArray(cw.recentlyDone) ? cw.recentlyDone.slice(0, 2) : [];

    // Order systems: in_progress first, then done, then planned
    const rank = { in_progress: 0, done: 1, planned: 2 };
    const orderedSystems = [...systems].sort((a, b) => {
      const ra = rank[a.status] ?? 3;
      const rb = rank[b.status] ?? 3;
      if (ra !== rb) return ra - rb;
      return clampPct(b.progress) - clampPct(a.progress);
    });

    const pageSize = 5;
    const pageCount = Math.max(1, Math.ceil(orderedSystems.length / pageSize));
    const pageIdx = state.slideIndex % pageCount;
    const visibleSystems = orderedSystems.slice(pageIdx * pageSize, pageIdx * pageSize + pageSize);

    const sysDoneCount = Number.isFinite(Number(metrics.systemsDone))
      ? metrics.systemsDone
      : systems.filter((s) => s.status === "done").length;
    const sysTotalCount = Number.isFinite(Number(metrics.systemsTotal))
      ? metrics.systemsTotal
      : systems.length;

    const focusBarHtml = focus.isLiveFocus && focus.progress !== null && focus.progress > 0
      ? `<div class="obs-focus-bar">
          <div class="obs-progress-track is-thin">
            <div class="obs-progress-fill" style="width:${focus.progress}%"></div>
          </div>
        </div>`
      : "";

    root.innerHTML = `
      <aside class="obs-shell obs-sidebar" id="obs-shell">
        <header class="obs-card-header">
          <div class="obs-mark">${BENZEJI_MARK_SVG}</div>
          <div class="obs-title-wrap">
            <h1 class="obs-title">PROJECT <span class="accent">ZARYA</span></h1>
            <div class="obs-subtitle-row">
              <span class="obs-live-dot ${state.sseConnected && !focus.isLiveFocus ? "is-cyan" : ""}"></span>
              <span class="obs-subtitle-text">${escapeHtml(phase || "Benzeji Games")}</span>
            </div>
          </div>
          ${renderVersionPill(project)}
        </header>

        <section class="obs-overall-block">
          <div class="obs-overall-meta">
            <span class="obs-overall-label">${escapeHtml(t.devProgress)}</span>
            <span class="obs-overall-pct">${overall}<small>%</small></span>
          </div>
          <div class="obs-progress-track">
            <div class="obs-progress-fill" style="width:${overall}%"></div>
          </div>
        </section>

        <section class="obs-metrics-grid">
          <div class="obs-metric-tile">
            <span class="obs-metric-val">${escapeHtml(metrics.vehicles ?? 0)}</span>
            <span class="obs-metric-lbl">${escapeHtml(t.vehicles)}</span>
          </div>
          <div class="obs-metric-tile">
            <span class="obs-metric-val">${escapeHtml(metrics.items ?? 0)}</span>
            <span class="obs-metric-lbl">${escapeHtml(t.items)}</span>
          </div>
          <div class="obs-metric-tile">
            <span class="obs-metric-val">${escapeHtml(sysDoneCount)}/${escapeHtml(sysTotalCount)}</span>
            <span class="obs-metric-lbl">${escapeHtml(t.systems)}</span>
          </div>
          <div class="obs-metric-tile">
            <span class="obs-metric-val">${escapeHtml(metrics.tests ?? 0)}</span>
            <span class="obs-metric-lbl">${escapeHtml(t.tests)}</span>
          </div>
        </section>

        <section class="obs-focus-box">
          <div class="obs-focus-eyebrow">
            <span class="obs-focus-label">
              <span class="obs-live-dot"></span>
              ${escapeHtml(focus.label)}
            </span>
            ${focus.isLiveFocus && focus.progress !== null ? `<span class="obs-focus-pct">${focus.progress}%</span>` : ""}
          </div>
          <p class="obs-focus-title">${escapeHtml(focus.title)}</p>
          ${focus.note ? `<p class="obs-focus-note">${escapeHtml(focus.note)}</p>` : ""}
          ${focusBarHtml}
        </section>

        <section>
          <div class="obs-section-head">
            <span class="obs-section-title">${escapeHtml(t.activeTasks)}</span>
            <span class="obs-section-meta">${tasks.length}</span>
          </div>
          ${tasks.length
            ? `<ul class="obs-task-list">
                ${tasks.map((item) => {
                  const prio = item.priority === "high" ? "is-high" : item.priority === "medium" ? "is-medium" : "";
                  const chipLabel = item._kind === "wip" ? t.wip : t.next;
                  const chipClass = item._kind === "wip" ? "obs-chip is-wip" : "obs-chip";
                  return `
                    <li class="obs-task-row">
                      <span class="obs-prio-dot ${prio}"></span>
                      <span class="obs-task-text">${escapeHtml(pickText(item.title, config.lang))}</span>
                      <span class="${chipClass}">${escapeHtml(chipLabel)}</span>
                    </li>`;
                }).join("")}
              </ul>`
            : `<div class="obs-empty-note">${escapeHtml(t.noTasks)}</div>`}
        </section>

        <section>
          <div class="obs-section-head">
            <span class="obs-section-title">${escapeHtml(t.gameSystems)}</span>
            <span class="obs-section-meta">${pageCount > 1 ? `${pageIdx + 1}/${pageCount}` : `${sysDoneCount}/${sysTotalCount}`}</span>
          </div>
          <div class="obs-sys-list">
            ${visibleSystems.map((sys) => {
              const pct = clampPct(sys.progress);
              const isDone = sys.status === "done";
              const isPlanned = sys.status === "planned";
              const trackCls = isDone ? "is-done" : isPlanned ? "is-planned" : "";
              const pctCls = isDone ? "is-done" : isPlanned ? "" : "is-wip";
              return `
                <div class="obs-sys-row">
                  <div class="obs-sys-top">
                    <span class="obs-sys-name">
                      <span class="obs-prio-dot ${isDone ? "is-done" : isPlanned ? "" : "is-high"}"></span>
                      ${escapeHtml(pickText(sys.title, config.lang))}
                    </span>
                    <span class="obs-sys-pct ${pctCls}">${pct}%</span>
                  </div>
                  <div class="obs-progress-track is-thin ${trackCls}">
                    <div class="obs-progress-fill" style="width:${pct}%"></div>
                  </div>
                </div>`;
            }).join("")}
          </div>
        </section>

        <section class="obs-sidebar-bottom">
          <div class="obs-section-head">
            <span class="obs-section-title">${escapeHtml(t.recentlyDone)}</span>
          </div>
          <div class="obs-recent-mini">
            ${recentlyDone.length
              ? recentlyDone.map((item) => `
                <div class="obs-recent-row">
                  <span class="obs-check" aria-hidden="true">✓</span>
                  <span class="text">${escapeHtml(pickText(item.title, config.lang))}</span>
                  ${item.completedAt ? `<span class="date">${escapeHtml(formatShortDate(item.completedAt, config.lang))}</span>` : ""}
                </div>`).join("")
              : `<div class="obs-empty-note">${escapeHtml(t.noRecent)}</div>`}
          </div>
        </section>

        ${config.rotate > 0 && pageCount > 1
          ? `<div class="obs-timer-track"><div class="obs-timer-fill is-running" id="obs-timer-fill"></div></div>`
          : ""}
      </aside>`;

    if (config.rotate > 0 && pageCount > 1) {
      clearTimeout(state.rotateTimer);
      state.rotateTimer = setTimeout(() => {
        state.slideIndex = (state.slideIndex + 1) % pageCount;
        if (state.data) renderSidebar(state.data);
      }, config.rotate * 1000);
    }
  }

  /* ------------------------------------------------------------------------
     ROTATION & UPDATE FLASH HELPERS
     ------------------------------------------------------------------------ */
  function restartTimerAnimation() {
    const fill = document.getElementById("obs-timer-fill");
    if (!fill) return;
    fill.classList.remove("is-running");
    void fill.offsetWidth;
    fill.classList.add("is-running");
  }

  function setActiveSlide(nextIndex, slideTitles) {
    state.slideIndex = nextIndex;
    root.querySelectorAll("[data-slide]").forEach((el) => {
      el.classList.toggle("is-active", Number(el.dataset.slide) === nextIndex);
    });
    root.querySelectorAll("[data-slide-dot]").forEach((btn) => {
      const active = Number(btn.dataset.slideDot) === nextIndex;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });
    if (slideTitles) {
      const titleEl = document.getElementById("obs-deck-title");
      if (titleEl && slideTitles[nextIndex]) {
        titleEl.textContent = slideTitles[nextIndex];
      }
    }
    restartTimerAnimation();
  }

  function restartRotation(count, slideTitles) {
    clearInterval(state.rotateTimer);
    clearTimeout(state.rotateTimer);
    if (config.rotate <= 0 || count <= 1) return;
    restartTimerAnimation();
    state.rotateTimer = setInterval(() => {
      const next = (state.slideIndex + 1) % count;
      setActiveSlide(next, slideTitles);
    }, config.rotate * 1000);
  }

  function triggerUpdateFlash() {
    const shell = document.getElementById("obs-shell");
    if (!shell) return;
    shell.classList.remove("just-updated");
    void shell.offsetWidth;
    shell.classList.add("just-updated");
    clearTimeout(state.flashTimer);
    state.flashTimer = setTimeout(() => shell.classList.remove("just-updated"), 1000);
  }

  function renderData(data, { flash = false } = {}) {
    state.data = data;
    if (config.layout === "bar") {
      renderBar(data);
    } else if (config.layout === "sidebar") {
      renderSidebar(data);
    } else {
      renderCard(data);
    }
    if (flash) {
      triggerUpdateFlash();
    }
  }

  function applyIncomingData(payload, { isInitial = false } = {}) {
    const data = payload && payload.project ? payload : payload?.data;
    if (!data || typeof data !== "object") return;
    const nextSig = buildDataSignature(data);
    const changed = Boolean(state.signature) && nextSig !== state.signature;
    state.signature = nextSig;

    if (isInitial || changed || !state.data) {
      renderData(data, { flash: !isInitial && changed });
    }
  }

  /* ------------------------------------------------------------------------
     DATA TRANSPORT (Initial Fetch + Local SSE + Static Cache-Busted Polling)
     ------------------------------------------------------------------------ */
  async function fetchStaticData({ isInitial = false } = {}) {
    try {
      const response = await fetch(`./data.json?t=${Date.now()}`, { cache: "no-store" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const modeHeader = (response.headers.get("X-Zarya-Mode") || "").toLowerCase();
      if (modeHeader === "local") {
        state.isLocalLiveMode = true;
      }
      const json = await response.json();
      applyIncomingData(json, { isInitial });
      return true;
    } catch {
      if (!state.data) {
        renderStateScreen("error");
      }
      return false;
    }
  }

  function startPolling() {
    if (state.pollTimer) return;
    state.pollTimer = setInterval(() => {
      void fetchStaticData({ isInitial: false });
    }, config.poll * 1000);
  }

  function connectSseIfLocal() {
    if (!state.isLocalLiveMode || typeof window.EventSource !== "function") {
      startPolling();
      return;
    }

    try {
      const es = new EventSource("/api/events");
      state.sse = es;

      es.addEventListener("open", () => {
        state.sseConnected = true;
        state.sseFailures = 0;
        if (state.pollTimer) {
          clearInterval(state.pollTimer);
          state.pollTimer = null;
        }
      });

      const handlePayload = (event) => {
        if (!event.data) return;
        try {
          const parsed = JSON.parse(event.data);
          applyIncomingData(parsed, { isInitial: !state.data });
        } catch {
          // Ignore non-JSON heartbeat payloads
        }
      };

      es.addEventListener("update", handlePayload);
      es.onmessage = handlePayload;

      es.onerror = () => {
        state.sseConnected = false;
        state.sseFailures += 1;
        // If running on a plain static local server without /api/events,
        // stop reconnecting and seamlessly fall back to polling.
        if (state.sseFailures >= 2) {
          try {
            es.close();
          } catch {
            // ignore
          }
          state.sse = null;
          startPolling();
        }
      };
    } catch {
      startPolling();
    }
  }

  renderStateScreen("loading");
  void fetchStaticData({ isInitial: true }).finally(() => {
    connectSseIfLocal();
  });
})();
