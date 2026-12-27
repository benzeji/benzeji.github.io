(() => {
  "use strict";

  const BENZEJI_MARK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" aria-hidden="true">
    <defs>
      <linearGradient id="bz-mark-grad" x1="8" y1="5" x2="57" y2="59" gradientUnits="userSpaceOnUse">
        <stop stop-color="#BF4342"/>
        <stop offset=".52" stop-color="#E6584B"/>
        <stop offset="1" stop-color="#7D2731"/>
      </linearGradient>
    </defs>
    <path fill="#0B0D12" d="M12 4h31l9 9v13l-6 6 8 8v11l-9 9H12L5 53V11z"/>
    <path fill="url(#bz-mark-grad)" d="M16 12h24l5 5v8l-5 5H16zm0 24h27l4 4v7l-5 5H16zm8-16v4h13l2-2-2-2zm0 24v4h15l2-2-2-2z"/>
  </svg>`;

  const CHECK_CROSS_SVG = `<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" aria-hidden="true"><path d="M2.5 2.5L9.5 9.5M9.5 2.5L2.5 9.5"/></svg>`;

  const FRAME_ASSETS = {
    card: "./assets/obs-frame-card.png",
    bar: "./assets/obs-frame-bar.png",
    sidebar: "./assets/obs-frame-sidebar.png",
  };

  const I18N = {
    ru: {
      devProgress: "Базовые системы",
      progressShort: "Базовые системы",
      nowWorking: "Сейчас в работе",
      liveBadge: "В работе",
      slideSprint: "В работе // Спринт",
      slideDone: "Сделано в игре",
      slideBuild: "Прогресс билда",
      sysActive: "SYS // ACTIVE",
      sysLive: "LIVE // SSE",
      wip: "В работе",
      next: "Далее",
      done: "Готово",
      systemsReady: "Систем готово",
      ofTotal: "из",
      vehicles: "Авто",
      items: "Предметы",
      doneStat: "Готово",
      wipStat: "В работе",
      recentlyDone: "Недавно готово",
      activeTasks: "Активные задачи",
      gameSystems: "Системы игры",
      barDone: "Сделано",
      barBuild: "Билд",
      barRecent: "Готово",
      barSprint: "Спринт",
      loadingTitle: "Загрузка статуса Project Zarya…",
      loadingSub: "Подключение к данным прогресса",
      errorTitle: "Ожидание данных статуса",
      errorSub: "Обновите статус виджета",
      noTasks: "Активных задач пока нет",
      noRecent: "Завершённых задач пока нет",
      telemetryVehicles: "авто",
      telemetryItems: "предм.",
      telemetryDone: "готово",
      telemetryWip: "в работе",
    },
    en: {
      devProgress: "Core Systems",
      progressShort: "Core Systems",
      nowWorking: "In Progress Now",
      liveBadge: "Live",
      slideSprint: "In Progress // Sprint",
      slideDone: "Done in Game",
      slideBuild: "Build Progress",
      sysActive: "SYS // ACTIVE",
      sysLive: "LIVE // SSE",
      wip: "WIP",
      next: "Next",
      done: "Done",
      systemsReady: "Systems ready",
      ofTotal: "of",
      vehicles: "Vehicles",
      items: "Items",
      doneStat: "Done",
      wipStat: "Active",
      recentlyDone: "Recently Done",
      activeTasks: "Active Tasks",
      gameSystems: "Game Systems",
      barDone: "Done",
      barBuild: "Build",
      barRecent: "Completed",
      barSprint: "Sprint",
      loadingTitle: "Loading Project Zarya status…",
      loadingSub: "Connecting to progress data",
      errorTitle: "Waiting for status data",
      errorSub: "Waiting for progress sync",
      noTasks: "No active tasks listed",
      noRecent: "No recently completed items yet",
      telemetryVehicles: "vehicles",
      telemetryItems: "items",
      telemetryDone: "done",
      telemetryWip: "in progress",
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

    const rawSlide = params.get("slide");
    const parsedSlide = rawSlide !== null && rawSlide !== "" ? Number(rawSlide) : 0;
    const initialSlide = Number.isInteger(parsedSlide) && parsedSlide >= 0 ? parsedSlide : 0;

    return { layout, lang, bg, rotate, scale, poll, initialSlide };
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function stripVersionRefs(text) {
    if (!text) return "";
    return String(text)
      .replace(/(?:\s+(?:для|for|к|в))\s+(?:версии\s+|version\s+)?v?\d+\.\d+(?:\.\d+)*(?:-[a-z0-9]+)?(?=$|[\s,.;:!?—–-])/gi, "")
      .replace(/(?:\s+(?:версии|version))\s+v?\d+\.\d+(?:\.\d+)*(?:-[a-z0-9]+)?(?=$|[\s,.;:!?—–-])/gi, "")
      .replace(/\s*\(?\s*\bv?\d+\.\d+(?:\.\d+)*(?:-[a-z0-9]+)?(?:\s*(?:→|->|-|–)\s*v?\d+\.\d+(?:\.\d+)*)?\s*\)?/gi, " ")
      .replace(/\s{2,}/g, " ")
      .replace(/\s+([,.;:!?])/g, "$1")
      .replace(/[\s—–:-]+$/g, "")
      .replace(/^[\s—–:-]+/g, "")
      .trim();
  }

  function pickText(val, lang) {
    if (val == null) return "";
    if (typeof val === "string") return val;
    if (typeof val === "object") {
      return String(val[lang] || val.ru || val.en || "");
    }
    return String(val);
  }

  function pickCleanText(val, lang) {
    return stripVersionRefs(pickText(val, lang));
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

  function renderSegmentedBar(pct, count = 25) {
    const clamped = clampPct(pct);
    const litCount = clamped > 0 ? Math.max(1, Math.round((clamped / 100) * count)) : 0;
    let html = `<div class="obs-seg-trough" style="--seg-count:${count}" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${clamped}">`;
    for (let i = 0; i < count; i += 1) {
      let cls = "obs-seg";
      if (i < litCount) {
        cls = i === litCount - 1 && clamped < 100 ? "obs-seg is-lit is-head" : "obs-seg is-lit";
      }
      html += `<span class="${cls}"></span>`;
    }
    html += `</div>`;
    return html;
  }

  function buildDataSignature(data) {
    if (!data || typeof data !== "object") return "";
    try {
      return JSON.stringify({
        g: data.generatedAt,
        p: data.project?.overallProgress,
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
    slideIndex: config.initialSlide,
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

    if (focus.active && pickCleanText(focus.title, config.lang)) {
      return {
        isLiveFocus: true,
        label: pickCleanText(focus.label, config.lang) || t.nowWorking,
        title: pickCleanText(focus.title, config.lang),
        note: pickCleanText(focus.note, config.lang),
        progress: Number.isFinite(Number(focus.progress)) ? clampPct(focus.progress) : null,
      };
    }

    const fallbackTask = inProg[0] || upNext[0];
    if (fallbackTask) {
      return {
        isLiveFocus: false,
        label: t.nowWorking,
        title: pickCleanText(fallbackTask.title, config.lang),
        note: pickCleanText(cw.sprintTitle, config.lang),
        progress: null,
      };
    }

    return {
      isLiveFocus: false,
      label: t.nowWorking,
      title: pickCleanText(cw.sprintTitle, config.lang) || (data.project?.name || "Project Zarya"),
      note: "",
      progress: null,
    };
  }

  function getVisibleSystems(data) {
    const raw = Array.isArray(data.systems) ? data.systems : [];
    return raw.filter((s) => s && s.status !== "planned");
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
    if (list.length < Math.min(3, maxCount)) {
      const wipSystems = getVisibleSystems(data).filter((s) => s.status === "in_progress");
      for (const sys of wipSystems) {
        if (list.length >= maxCount) break;
        const pct = clampPct(sys.progress);
        list.push({
          title: sys.title,
          tag: `${pct}%`,
          priority: "medium",
          _kind: "wip",
        });
      }
    }
    return list.slice(0, maxCount);
  }

  function getRecentHighlights(data, maxCount) {
    const cw = data.currentWork || {};
    const recent = Array.isArray(cw.recentlyDone) ? cw.recentlyDone : [];
    if (recent.length) return recent.slice(0, maxCount);
    return getVisibleSystems(data)
      .filter((s) => s.status === "done")
      .slice(0, maxCount)
      .map((s) => ({ title: s.title, completedAt: s.updatedAt || "" }));
  }

  function renderStateScreen(kind) {
    const isError = kind === "error";
    root.innerHTML = `
      <div class="obs-shadow-wrap">
        <div class="obs-state-card">
          ${isError ? `<span class="obs-mark-inline">${BENZEJI_MARK_SVG}</span>` : `<span class="obs-spinner" aria-hidden="true"></span>`}
          <div class="obs-state-text">
            <span class="obs-state-title">${escapeHtml(isError ? t.errorTitle : t.loadingTitle)}</span>
            <span class="obs-state-sub">${escapeHtml(isError ? t.errorSub : t.loadingSub)}</span>
          </div>
        </div>
      </div>`;
  }

  /* ------------------------------------------------------------------------
     LAYOUT 1: CARD (440x460 px Nano Banana tactical chassis)
     ------------------------------------------------------------------------ */
  function renderCard(data) {
    const project = data.project || {};
    const metrics = data.metrics || {};
    const cw = data.currentWork || {};
    const systems = getVisibleSystems(data);
    const overall = clampPct(project.overallProgress);
    const phase = pickCleanText(project.phase, config.lang);
    const focus = getActiveFocus(data);

    const tasks = getCombinedTasks(data, 4);
    const doneSystems = systems.filter((s) => s.status === "done");
    const wipSystems = systems.filter((s) => s.status === "in_progress");
    const sysDoneCount = Number.isFinite(Number(metrics.systemsDone)) ? metrics.systemsDone : doneSystems.length;
    const sysInProgCount = Number.isFinite(Number(metrics.systemsInProgress)) ? metrics.systemsInProgress : wipSystems.length;
    const sysTotalCount = Number.isFinite(Number(metrics.systemsTotal)) ? metrics.systemsTotal : systems.length;
    const recentlyDone = getRecentHighlights(data, 3);
    const sprintTitle = pickCleanText(cw.sprintTitle, config.lang);
    const sysStatusLabel = state.sseConnected ? t.sysLive : t.sysActive;

    // Build dynamic slide list:
    // Slide 0: In Progress / Sprint
    // Slide 1..N: Done in Game (single-column full-width rows, 4 per page if >5 so ZERO truncation)
    // Last Slide: Build Progress (4 telemetry cells + recent completions)
    const slides = [];

    // Slide 1: In Progress / Sprint
    const allowClamp2 = tasks.length <= 3;
    const sprintHtml = tasks.length
      ? `<ul class="obs-checklist">
          ${tasks.map((item) => {
            const boxCls = item._kind === "wip" ? "obs-tac-box is-wip" : "obs-tac-box is-next";
            const tag = pickCleanText(item.tag, config.lang);
            return `
              <li class="obs-check-row ${allowClamp2 ? "is-multiline" : ""}">
                <span class="${boxCls}" aria-hidden="true"></span>
                <span class="obs-check-text ${allowClamp2 ? "is-clamp2" : "is-single"}">${escapeHtml(pickCleanText(item.title, config.lang))}</span>
                ${tag ? `<span class="obs-row-meta ${item._kind === "wip" ? "is-ember" : ""}">${escapeHtml(tag)}</span>` : ""}
              </li>`;
          }).join("")}
        </ul>
        ${sprintTitle
          ? `<div class="obs-deck-foot">
              <span>${escapeHtml(sprintTitle)}</span>
              <strong>${escapeHtml(sysInProgCount)} ${escapeHtml(t.telemetryWip)}</strong>
            </div>`
          : ""}`
      : `<div class="obs-empty-note">${escapeHtml(t.noTasks)}</div>`;

    slides.push({ title: t.slideSprint, html: sprintHtml });

    // Done systems — full-width single-column checklist rows (NO 2-column pills, ZERO truncation!)
    const donePerPage = doneSystems.length <= 5 ? 5 : 4;
    const donePages = Math.max(1, Math.ceil(doneSystems.length / donePerPage));
    for (let p = 0; p < donePages; p += 1) {
      const slice = doneSystems.slice(p * donePerPage, p * donePerPage + donePerPage);
      const pageLabel = donePages > 1 ? `${t.slideDone} [${p + 1}/${donePages}]` : t.slideDone;
      const doneHtml = `
        <ul class="obs-checklist">
          ${slice.map((sys) => `
            <li class="obs-check-row">
              <span class="obs-tac-box is-done" aria-hidden="true">${CHECK_CROSS_SVG}</span>
              <span class="obs-check-text is-single">${escapeHtml(pickCleanText(sys.title, config.lang))}</span>
            </li>`).join("")}
        </ul>
        <div class="obs-deck-foot">
          <span>${escapeHtml(t.systemsReady)}</span>
          <strong>${escapeHtml(sysDoneCount)} ${escapeHtml(t.ofTotal)} ${escapeHtml(sysTotalCount)}</strong>
        </div>`;
      slides.push({ title: pageLabel, html: doneHtml });
    }

    // Final Slide: Build Progress (4 clean telemetry tiles + recently done single-column rows)
    const buildHtml = `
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
          <span class="obs-metric-lbl">${escapeHtml(t.doneStat)}</span>
        </div>
        <div class="obs-metric-tile">
          <span class="obs-metric-val">${escapeHtml(sysInProgCount)}</span>
          <span class="obs-metric-lbl">${escapeHtml(t.wipStat)}</span>
        </div>
      </div>
      <ul class="obs-checklist">
        ${recentlyDone.length
          ? recentlyDone.slice(0, 3).map((item) => `
            <li class="obs-check-row">
              <span class="obs-tac-box is-done" aria-hidden="true">${CHECK_CROSS_SVG}</span>
              <span class="obs-check-text is-single">${escapeHtml(pickCleanText(item.title, config.lang))}</span>
              ${item.completedAt ? `<span class="obs-row-meta">${escapeHtml(formatShortDate(item.completedAt, config.lang))}</span>` : ""}
            </li>`).join("")
          : `<li class="obs-empty-note">${escapeHtml(t.noRecent)}</li>`}
      </ul>`;
    slides.push({ title: t.slideBuild, html: buildHtml });

    const slideTitles = slides.map((s) => s.title);
    const activeSlide = state.slideIndex % slides.length;

    const focusRailHtml = focus.isLiveFocus && focus.progress !== null && focus.progress > 0
      ? `<div class="obs-focus-progress-rail"><div class="obs-focus-progress-fill" style="width:${focus.progress}%"></div></div>`
      : "";

    root.innerHTML = `
      <div class="obs-shadow-wrap" id="obs-shadow-wrap">
        <article class="obs-shell obs-card" id="obs-shell">
          <div class="obs-backing" aria-hidden="true"></div>
          <img class="obs-frame-plate" src="${FRAME_ASSETS.card}" alt="" aria-hidden="true">
          <div class="obs-content">
            <header class="obs-head-block">
              <div class="obs-head-top">
                <div class="obs-brand-lockup">
                  <span class="obs-mark-inline">${BENZEJI_MARK_SVG}</span>
                  <h1 class="obs-title">PROJECT <span class="accent">ZARYA</span></h1>
                </div>
                <span class="obs-sys-tag">
                  <span class="obs-cyan-diode" aria-hidden="true"></span>
                  ${escapeHtml(sysStatusLabel)}
                </span>
              </div>
              <div class="obs-header-rule" aria-hidden="true"></div>
            </header>

            <section class="obs-gauge-section">
              <div class="obs-gauge-meta">
                <span class="obs-gauge-label">${escapeHtml(t.devProgress)}</span>
                ${phase ? `<span class="obs-gauge-phase">${escapeHtml(phase)}</span>` : ""}
              </div>
              <div class="obs-gauge-row">
                <div class="obs-gauge-body">
                  ${renderSegmentedBar(overall, 25)}
                  <div class="obs-gauge-ruler" aria-hidden="true"></div>
                </div>
                <span class="obs-gauge-pct">${overall}<small>%</small></span>
              </div>
            </section>

            <section class="obs-focus-box">
              <div class="obs-focus-head">
                <span class="obs-focus-label">
                  <span class="obs-ember-sq" aria-hidden="true"></span>
                  ${escapeHtml(focus.label)}
                </span>
                ${focus.isLiveFocus && focus.progress !== null ? `<span class="obs-focus-pct">${focus.progress}%</span>` : ""}
              </div>
              <div class="obs-focus-body">
                <p class="obs-focus-title">${escapeHtml(focus.title)}</p>
                ${focus.note ? `<p class="obs-focus-note">${escapeHtml(focus.note)}</p>` : ""}
              </div>
              ${focusRailHtml}
            </section>

            <section class="obs-deck-wrap">
              <div class="obs-deck-head">
                <span class="obs-deck-title" id="obs-deck-title">${escapeHtml(slideTitles[activeSlide])}</span>
                <div class="obs-deck-tabs" role="tablist">
                  ${slideTitles.map((title, idx) => `
                    <button
                      type="button"
                      class="obs-deck-tab ${idx === activeSlide ? "is-active" : ""}"
                      data-slide-dot="${idx}"
                      aria-label="${escapeHtml(title)}"
                      aria-selected="${idx === activeSlide ? "true" : "false"}"></button>`).join("")}
                </div>
              </div>
              <div class="obs-deck">
                ${slides.map((s, idx) => `
                  <div class="obs-slide ${idx === activeSlide ? "is-active" : ""}" data-slide="${idx}">${s.html}</div>`).join("")}
              </div>
            </section>

            ${config.rotate > 0 ? `<div class="obs-timer-track"><div class="obs-timer-fill is-running" id="obs-timer-fill"></div></div>` : ""}
          </div>
        </article>
      </div>`;

    root.querySelectorAll("[data-slide-dot]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.slideDot);
        if (Number.isInteger(idx)) {
          setActiveSlide(idx, slideTitles);
          restartRotation(slideTitles.length, slideTitles);
        }
      });
    });

    restartRotation(slides.length, slideTitles);
  }

  /* ------------------------------------------------------------------------
     LAYOUT 2: BAR (1260x88 px Nano Banana tactical ticker chassis)
     ------------------------------------------------------------------------ */
  function renderBar(data) {
    const project = data.project || {};
    const metrics = data.metrics || {};
    const cw = data.currentWork || {};
    const systems = getVisibleSystems(data);
    const overall = clampPct(project.overallProgress);
    const focus = getActiveFocus(data);

    const doneSystems = systems.filter((s) => s.status === "done");
    const wipSystems = systems.filter((s) => s.status === "in_progress");
    const doneNames = doneSystems.slice(0, 4).map((s) => pickCleanText(s.title, config.lang)).join(" · ");
    const sysDoneCount = Number.isFinite(Number(metrics.systemsDone)) ? metrics.systemsDone : doneSystems.length;
    const sysInProgCount = Number.isFinite(Number(metrics.systemsInProgress)) ? metrics.systemsInProgress : wipSystems.length;
    const sysTotalCount = Number.isFinite(Number(metrics.systemsTotal)) ? metrics.systemsTotal : systems.length;
    const latestDoneItem = getRecentHighlights(data, 1)[0];
    const latestDone = latestDoneItem ? pickCleanText(latestDoneItem.title, config.lang) : "";
    const sprintTitle = pickCleanText(cw.sprintTitle, config.lang).replace(/^(?:спринт|sprint)\s*[—–:-]\s*/i, "");
    const phase = pickCleanText(project.phase, config.lang);

    const tickerItems = [];
    if (doneNames) {
      tickerItems.push({ tag: t.barDone, cls: "", text: doneNames });
    }
    tickerItems.push({
      tag: t.barBuild,
      cls: "is-cyan",
      text: `${metrics.vehicles ?? 0} ${t.telemetryVehicles} · ${metrics.items ?? 0} ${t.telemetryItems} · ${sysDoneCount}/${sysTotalCount} ${t.telemetryDone} · ${sysInProgCount} ${t.telemetryWip}`,
    });
    if (latestDone) {
      tickerItems.push({ tag: t.barRecent, cls: "", text: latestDone });
    }
    if (sprintTitle) {
      tickerItems.push({ tag: t.barSprint, cls: "is-crimson", text: sprintTitle });
    }

    const activeIdx = tickerItems.length ? state.slideIndex % tickerItems.length : 0;

    root.innerHTML = `
      <div class="obs-shadow-wrap" id="obs-shadow-wrap">
        <div class="obs-shell obs-bar" id="obs-shell">
          <div class="obs-backing" aria-hidden="true"></div>
          <img class="obs-frame-plate" src="${FRAME_ASSETS.bar}" alt="" aria-hidden="true">
          <div class="obs-content">
            <div class="obs-bar-brand">
              <span class="obs-mark-inline">${BENZEJI_MARK_SVG}</span>
              <div class="obs-bar-brand-text">
                <span class="obs-title">PROJECT <span class="accent">ZARYA</span></span>
                <span class="obs-bar-phase">${escapeHtml(phase || project.studio || "Benzeji Games")}</span>
              </div>
            </div>

            <span class="obs-bar-sep" aria-hidden="true"></span>

            <div class="obs-bar-gauge">
              <div class="obs-bar-gauge-top">
                <span class="obs-bar-gauge-lbl">${escapeHtml(t.progressShort)}</span>
                <span class="obs-bar-gauge-pct">${overall}%</span>
              </div>
              ${renderSegmentedBar(overall, 18)}
            </div>

            <span class="obs-bar-sep" aria-hidden="true"></span>

            <div class="obs-bar-focus">
              <span class="obs-bar-badge">
                <span class="obs-ember-sq" aria-hidden="true"></span>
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
          </div>

          ${config.rotate > 0 && tickerItems.length > 1
            ? `<div class="obs-bar-timer"><div class="obs-timer-fill is-running" id="obs-timer-fill"></div></div>`
            : ""}
        </div>
      </div>`;

    restartRotation(tickerItems.length, null);
  }

  /* ------------------------------------------------------------------------
     LAYOUT 3: SIDEBAR (380x680 px Nano Banana vertical tactical tablet)
     ------------------------------------------------------------------------ */
  function renderSidebar(data) {
    const project = data.project || {};
    const metrics = data.metrics || {};
    const systems = getVisibleSystems(data);
    const overall = clampPct(project.overallProgress);
    const phase = pickCleanText(project.phase, config.lang);
    const focus = getActiveFocus(data);
    const sysStatusLabel = state.sseConnected ? t.sysLive : t.sysActive;

    const tasks = getCombinedTasks(data, 3);
    const recentlyDone = getRecentHighlights(data, 2);

    // Order systems: in_progress first, then done
    const rank = { in_progress: 0, done: 1 };
    const orderedSystems = [...systems].sort((a, b) => {
      const ra = rank[a.status] ?? 2;
      const rb = rank[b.status] ?? 2;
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
    const sysInProgCount = Number.isFinite(Number(metrics.systemsInProgress))
      ? metrics.systemsInProgress
      : systems.filter((s) => s.status === "in_progress").length;
    const sysTotalCount = Number.isFinite(Number(metrics.systemsTotal))
      ? metrics.systemsTotal
      : systems.length;

    const focusRailHtml = focus.isLiveFocus && focus.progress !== null && focus.progress > 0
      ? `<div class="obs-focus-progress-rail"><div class="obs-focus-progress-fill" style="width:${focus.progress}%"></div></div>`
      : "";

    root.innerHTML = `
      <div class="obs-shadow-wrap" id="obs-shadow-wrap">
        <aside class="obs-shell obs-sidebar" id="obs-shell">
          <div class="obs-backing" aria-hidden="true"></div>
          <img class="obs-frame-plate" src="${FRAME_ASSETS.sidebar}" alt="" aria-hidden="true">
          <div class="obs-content">
            <header class="obs-head-block">
              <div class="obs-head-top">
                <div class="obs-brand-lockup">
                  <span class="obs-mark-inline">${BENZEJI_MARK_SVG}</span>
                  <h1 class="obs-title">PROJECT <span class="accent">ZARYA</span></h1>
                </div>
                <span class="obs-sys-tag">
                  <span class="obs-cyan-diode" aria-hidden="true"></span>
                  ${escapeHtml(sysStatusLabel)}
                </span>
              </div>
              <div class="obs-header-rule" aria-hidden="true"></div>
            </header>

            <section class="obs-gauge-section">
              <div class="obs-gauge-meta">
                <span class="obs-gauge-label">${escapeHtml(t.devProgress)}</span>
                ${phase ? `<span class="obs-gauge-phase">${escapeHtml(phase)}</span>` : ""}
              </div>
              <div class="obs-gauge-row">
                <div class="obs-gauge-body">
                  ${renderSegmentedBar(overall, 20)}
                  <div class="obs-gauge-ruler" aria-hidden="true"></div>
                </div>
                <span class="obs-gauge-pct">${overall}<small>%</small></span>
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
                <span class="obs-metric-lbl">${escapeHtml(t.doneStat)}</span>
              </div>
              <div class="obs-metric-tile">
                <span class="obs-metric-val">${escapeHtml(sysInProgCount)}</span>
                <span class="obs-metric-lbl">${escapeHtml(t.wipStat)}</span>
              </div>
            </section>

            <section class="obs-focus-box">
              <div class="obs-focus-head">
                <span class="obs-focus-label">
                  <span class="obs-ember-sq" aria-hidden="true"></span>
                  ${escapeHtml(focus.label)}
                </span>
                ${focus.isLiveFocus && focus.progress !== null ? `<span class="obs-focus-pct">${focus.progress}%</span>` : ""}
              </div>
              <div class="obs-focus-body">
                <p class="obs-focus-title">${escapeHtml(focus.title)}</p>
                ${focus.note ? `<p class="obs-focus-note">${escapeHtml(focus.note)}</p>` : ""}
              </div>
              ${focusRailHtml}
            </section>

            <section class="obs-sec-block">
              <div class="obs-sec-head">
                <span class="obs-sec-title">${escapeHtml(t.activeTasks)}</span>
                <span class="obs-sec-meta">${tasks.length}</span>
              </div>
              ${tasks.length
                ? `<ul class="obs-checklist">
                    ${tasks.map((item) => {
                      const boxCls = item._kind === "wip" ? "obs-tac-box is-wip" : "obs-tac-box is-next";
                      return `
                        <li class="obs-check-row">
                          <span class="${boxCls}" aria-hidden="true"></span>
                          <span class="obs-check-text is-single">${escapeHtml(pickCleanText(item.title, config.lang))}</span>
                        </li>`;
                    }).join("")}
                  </ul>`
                : `<div class="obs-empty-note">${escapeHtml(t.noTasks)}</div>`}
            </section>

            <section class="obs-sec-block">
              <div class="obs-sec-head">
                <span class="obs-sec-title">${escapeHtml(t.gameSystems)}</span>
                <span class="obs-sec-meta">${pageCount > 1 ? `${pageIdx + 1}/${pageCount}` : `${sysDoneCount}/${sysTotalCount}`}</span>
              </div>
              <div class="obs-sys-list">
                ${visibleSystems.map((sys) => {
                  const pct = clampPct(sys.progress);
                  const isDone = sys.status === "done";
                  return `
                    <div class="obs-sys-row">
                      <div class="obs-sys-top">
                        <span class="obs-tac-box ${isDone ? "is-done" : "is-wip"}" aria-hidden="true">${isDone ? CHECK_CROSS_SVG : ""}</span>
                        <span class="obs-sys-name">${escapeHtml(pickCleanText(sys.title, config.lang))}</span>
                        <span class="obs-sys-pct ${isDone ? "is-done" : ""}">${pct}%</span>
                      </div>
                      <div class="obs-mini-track">
                        <div class="obs-mini-fill ${isDone ? "is-done" : ""}" style="width:${pct}%"></div>
                      </div>
                    </div>`;
                }).join("")}
              </div>
            </section>

            <section class="obs-sidebar-recent">
              <div class="obs-sec-head">
                <span class="obs-sec-title">${escapeHtml(t.recentlyDone)}</span>
              </div>
              <ul class="obs-checklist">
                ${recentlyDone.length
                  ? recentlyDone.map((item) => `
                    <li class="obs-check-row">
                      <span class="obs-tac-box is-done" aria-hidden="true">${CHECK_CROSS_SVG}</span>
                      <span class="obs-check-text is-single">${escapeHtml(pickCleanText(item.title, config.lang))}</span>
                    </li>`).join("")
                  : `<li class="obs-empty-note">${escapeHtml(t.noRecent)}</li>`}
              </ul>
            </section>

            ${config.rotate > 0 && pageCount > 1
              ? `<div class="obs-timer-track"><div class="obs-timer-fill is-running" id="obs-timer-fill"></div></div>`
              : ""}
          </div>
        </aside>
      </div>`;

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
    const wrap = document.getElementById("obs-shadow-wrap");
    if (!wrap) return;
    wrap.classList.remove("just-updated");
    void wrap.offsetWidth;
    wrap.classList.add("just-updated");
    clearTimeout(state.flashTimer);
    state.flashTimer = setTimeout(() => wrap.classList.remove("just-updated"), 1000);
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
     DATA TRANSPORT (Initial Fetch + Local SSE via X-Zarya-Mode + Static Poll)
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
        if (state.data) {
          renderData(state.data, { flash: false });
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
