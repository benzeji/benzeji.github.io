(() => {
  "use strict";

  const ASSET_VER = "hud4";
  const ASSETS = {
    card: `./assets/obs-frame-card.png?v=${ASSET_VER}`,
    bar: `./assets/obs-frame-bar.png?v=${ASSET_VER}`,
    sidebar: `./assets/obs-frame-sidebar.png?v=${ASSET_VER}`,
    sun: `./assets/obs-frame-sun.png?v=${ASSET_VER}`,
  };

  /* Concise stream-readable names by system ID (graceful fallback to sys.title) */
  const SHORT_SYSTEM_NAMES = {
    core: { ru: "Сохранения и база", en: "Core & Saves" },
    movement: { ru: "Движение и камера", en: "Movement & Camera" },
    survival: { ru: "Выживание", en: "Survival" },
    inventory: { ru: "Инвентарь и лут", en: "Inventory & Loot" },
    electricity: { ru: "Электричество", en: "Electricity" },
    combat: { ru: "Стрельба и бой", en: "Combat" },
    "audio-fx": { ru: "Графика и звук", en: "Audio & FX" },
    vehicles: { ru: "Транспорт", en: "Vehicles" },
    zombies: { ru: "ИИ врагов", en: "Enemy AI" },
    world: { ru: "Игровой мир", en: "Game World" },
    "ui-settings": { ru: "Интерфейс", en: "UI & Menus" },
  };

  /* Crisp HUD check icon for completed systems */
  const DONE_CHECK_SVG = `<svg viewBox="0 0 14 14" fill="none" aria-hidden="true">
    <path d="M2.6 7.3 L5.6 10.2 L11.4 3.8" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;

  const I18N = {
    ru: {
      overallLabel: "Готовность систем",
      overallShort: "Системы",
      systemsReady: (done, total) => `${done}/${total} готово`,
      liveLabel: "Сейчас на стриме",
      nowLabel: "Сейчас",
      taskLabel: "Задача",
      tasksCount: (n) => `${n} задачи`,
      inWork: "В работе",
      done: "Готово",
      doneTag: "Готово",
      wipTag: "В работе",
      loadingTitle: "Загрузка Project Zarya…",
      errorTitle: "Ожидание данных",
    },
    en: {
      overallLabel: "Systems Ready",
      overallShort: "Systems",
      systemsReady: (done, total) => `${done}/${total} done`,
      liveLabel: "Live on Stream",
      nowLabel: "Now",
      taskLabel: "Task",
      tasksCount: (n) => `${n} tasks`,
      inWork: "In Progress",
      done: "Done",
      doneTag: "Done",
      wipTag: "Active",
      loadingTitle: "Loading Project Zarya…",
      errorTitle: "Waiting for data",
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

  function getShortSystemName(sys, lang) {
    const mapped = sys && sys.id ? SHORT_SYSTEM_NAMES[sys.id] : null;
    if (mapped) return mapped[lang] || mapped.ru || mapped.en;
    return pickCleanText(sys?.title, lang);
  }

  function clampPct(value) {
    const n = Number(value);
    if (!Number.isFinite(n)) return 0;
    return Math.max(0, Math.min(100, Math.round(n)));
  }

  function buildDataSignature(data) {
    if (!data || typeof data !== "object") return "";
    try {
      return JSON.stringify({
        g: data.generatedAt,
        p: data.project?.overallProgress,
        ph: data.project?.phase,
        f: data.streamFocus,
        cw: (data.currentWork?.inProgress || []).map((i) => `${i.source}:${pickText(i.title, config.lang)}`),
        up: (data.currentWork?.upNext || []).map((i) => `${i.source}:${pickText(i.title, config.lang)}`),
        sys: (data.systems || []).map((s) => `${s.id}:${s.status}:${s.progress}`),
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

  function getVisibleSystems(data) {
    const raw = Array.isArray(data.systems) ? data.systems : [];
    return raw.filter((s) => s && s.status !== "planned");
  }

  function getInProgressSystems(data) {
    return getVisibleSystems(data)
      .filter((s) => s.status === "in_progress")
      .sort((a, b) => clampPct(b.progress) - clampPct(a.progress));
  }

  function getDoneSystems(data) {
    return getVisibleSystems(data).filter((s) => s.status === "done");
  }

  function getSystemsCount(data) {
    const visible = getVisibleSystems(data);
    const done = visible.filter((s) => s.status === "done").length;
    const total = visible.length || Number(data.metrics?.systemsTotal) || 0;
    return { done, total };
  }

  function getLiveTaskItems(data) {
    const cw = data.currentWork || {};
    const inProg = Array.isArray(cw.inProgress) ? cw.inProgress : [];
    const upNext = Array.isArray(cw.upNext) ? cw.upNext : [];
    return [...inProg, ...upNext].filter(
      (item) => item && (item.source === "codex" || item.source === "kanban")
    );
  }

  function getActiveFocus(data) {
    const focus = data.streamFocus || {};
    if (focus.active && pickCleanText(focus.title, config.lang)) {
      const hasNumericProgress =
        focus.progress !== null &&
        focus.progress !== undefined &&
        focus.progress !== "" &&
        Number.isFinite(Number(focus.progress));
      return {
        isLiveFocus: true,
        resolvedFrom: focus.resolvedFrom || focus.source || "manual",
        activeCount: Number(focus.activeCount) || 0,
        label: pickCleanText(focus.label, config.lang) || t.liveLabel,
        title: pickCleanText(focus.title, config.lang),
        note: pickCleanText(focus.note, config.lang),
        progress: hasNumericProgress ? clampPct(focus.progress) : null,
      };
    }

    const liveTask = getLiveTaskItems(data)[0];
    if (liveTask) {
      return {
        isLiveFocus: false,
        resolvedFrom: liveTask.source || "kanban",
        activeCount: 1,
        label: t.nowLabel,
        title: pickCleanText(liveTask.title, config.lang),
        note: pickCleanText(liveTask.tag, config.lang),
        progress: null,
      };
    }

    const topWip = getInProgressSystems(data)[0];
    if (topWip) {
      return {
        isLiveFocus: false,
        resolvedFrom: "system",
        activeCount: 0,
        label: t.nowLabel,
        title: getShortSystemName(topWip, config.lang),
        note: pickCleanText(topWip.summary, config.lang),
        progress: clampPct(topWip.progress),
      };
    }

    return {
      isLiveFocus: false,
      resolvedFrom: "fallback",
      activeCount: 0,
      label: t.nowLabel,
      title: data.project?.name || "Project Zarya",
      note: "",
      progress: null,
    };
  }

  function getActiveRows(data, maxCount = Infinity) {
    const rows = [];
    const liveTasks = getLiveTaskItems(data);
    for (const item of liveTasks) {
      if (rows.length >= maxCount) break;
      rows.push({
        label: pickCleanText(item.title, config.lang),
        pct: null,
        isTask: true,
      });
    }
    const wipSystems = getInProgressSystems(data);
    for (const sys of wipSystems) {
      if (rows.length >= maxCount) break;
      rows.push({
        label: getShortSystemName(sys, config.lang),
        pct: clampPct(sys.progress),
        isTask: false,
      });
    }
    return Number.isFinite(maxCount) ? rows.slice(0, maxCount) : rows;
  }

  function renderHeaderBlock(data) {
    const project = data.project || {};
    const overall = clampPct(project.overallProgress);
    const phase = pickCleanText(project.phase, config.lang);
    const counts = getSystemsCount(data);
    const breakdown = counts.total > 0 ? t.systemsReady(counts.done, counts.total) : "";

    return `
      <header class="obs-top-block">
        <div class="obs-brand-row">
          <div class="obs-brand-left">
            <img class="obs-sun-img" src="${ASSETS.sun}" alt="" aria-hidden="true">
            <h1 class="obs-title-line">PROJECT ZARYA</h1>
          </div>
          ${phase ? `<span class="obs-phase-pill">${escapeHtml(phase)}</span>` : ""}
        </div>

        <div class="obs-divider" aria-hidden="true"></div>

        <div class="obs-overall-block">
          <div class="obs-overall-meta">
            <div class="obs-overall-labels">
              <span class="obs-overall-title">${escapeHtml(t.overallLabel)}</span>
              ${breakdown ? `<span class="obs-overall-count">${escapeHtml(breakdown)}</span>` : ""}
            </div>
            <span class="obs-overall-pct">${overall}%</span>
          </div>
          <div class="obs-meter-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${overall}">
            <div class="obs-meter-fill" style="width:${overall}%"></div>
            <div class="obs-meter-ticks" aria-hidden="true"></div>
          </div>
        </div>
      </header>`;
  }

  function renderFocusCard(focus) {
    const hasProgress = focus.progress !== null && focus.progress > 0;
    const hasNote = Boolean(focus.note);
    const chipHtml = hasProgress
      ? `<span class="obs-focus-progress-chip">
           <span class="obs-focus-progress-key">${escapeHtml(t.taskLabel)}</span>
           <span class="obs-focus-progress-val">${focus.progress}%</span>
         </span>`
      : focus.activeCount > 1
        ? `<span class="obs-focus-progress-chip">
             <span class="obs-focus-progress-val">${escapeHtml(t.tasksCount(focus.activeCount))}</span>
           </span>`
        : focus.resolvedFrom === "codex"
          ? `<span class="obs-focus-progress-chip">
               <span class="obs-focus-progress-val">${escapeHtml(t.wipTag)}</span>
             </span>`
          : "";

    return `
      <section class="obs-focus-card">
        <div class="obs-focus-head">
          <span class="obs-focus-badge">
            <span class="obs-live-dot" aria-hidden="true"></span>
            ${escapeHtml(focus.label)}
          </span>
          ${chipHtml}
        </div>
        <p class="obs-focus-title">${escapeHtml(focus.title)}</p>
        ${hasNote ? `<p class="obs-focus-note">${escapeHtml(focus.note)}</p>` : ""}
        ${hasProgress ? `
          <div class="obs-focus-bar" aria-hidden="true">
            <div class="obs-focus-bar-fill" style="width:${focus.progress}%"></div>
          </div>` : ""}
      </section>`;
  }

  function renderWipRow(row) {
    if (row.pct !== null) {
      return `
        <li class="obs-wip-row">
          <div class="obs-wip-top">
            <span class="obs-wip-name">${escapeHtml(row.label)}</span>
            <span class="obs-wip-pct">${row.pct}%</span>
          </div>
          <div class="obs-mini-track" aria-hidden="true">
            <div class="obs-mini-fill" style="width:${row.pct}%"></div>
          </div>
        </li>`;
    }

    return `
      <li class="obs-wip-row obs-wip-row-task">
        <div class="obs-wip-top">
          <span class="obs-wip-bullet" aria-hidden="true"></span>
          <span class="obs-wip-name">${escapeHtml(row.label)}</span>
          <span class="obs-wip-tag">${escapeHtml(t.wipTag)}</span>
        </div>
      </li>`;
  }

  function renderDoneRow(sys) {
    return `
      <li class="obs-done-row">
        <span class="obs-done-icon" aria-hidden="true">${DONE_CHECK_SVG}</span>
        <span class="obs-done-name">${escapeHtml(getShortSystemName(sys, config.lang))}</span>
        <span class="obs-done-badge">${escapeHtml(t.doneTag)}</span>
      </li>`;
  }

  function renderStateScreen(kind) {
    const isError = kind === "error";
    root.innerHTML = `
      <div class="obs-shadow-wrap">
        <div class="obs-state-card">
          ${isError ? `<img class="obs-sun-img" style="width:40px;height:25px" src="${ASSETS.sun}" alt="">` : `<span class="obs-spinner" aria-hidden="true"></span>`}
          <span class="obs-state-title">${escapeHtml(isError ? t.errorTitle : t.loadingTitle)}</span>
        </div>
      </div>`;
  }

  /* ------------------------------------------------------------------------
     LAYOUT 1: CARD (440x460 px, OBS recommended 460x480 px)
     ------------------------------------------------------------------------ */
  function renderCard(data) {
    const focus = getActiveFocus(data);
    const activeRows = getActiveRows(data);
    const doneSystems = getDoneSystems(data);
    const wipTotal = activeRows.length;

    const slides = [];

    // Slides 0..M: В работе (live tasks first, then WIP systems with progress bars, 4 per page)
    const wipPerPage = 4;
    const wipPages = Math.max(1, Math.ceil(activeRows.length / wipPerPage));
    for (let p = 0; p < wipPages; p += 1) {
      const slice = activeRows.slice(p * wipPerPage, p * wipPerPage + wipPerPage);
      slides.push({
        group: "wip",
        page: p + 1,
        pageCount: wipPages,
        html: `<ul class="obs-wip-list">${slice.map(renderWipRow).join("")}</ul>`,
      });
    }

    // Slides M..N: Готово (emerald checkmark rows, 4 per page)
    const donePerPage = 4;
    const donePages = Math.max(1, Math.ceil(doneSystems.length / donePerPage));
    for (let p = 0; p < donePages; p += 1) {
      const slice = doneSystems.slice(p * donePerPage, p * donePerPage + donePerPage);
      slides.push({
        group: "done",
        page: p + 1,
        pageCount: donePages,
        html: `<ul class="obs-done-list">${slice.map(renderDoneRow).join("")}</ul>`,
      });
    }

    const activeSlideIdx = state.slideIndex % slides.length;
    const activeMeta = slides[activeSlideIdx];

    root.innerHTML = `
      <div class="obs-shadow-wrap" id="obs-shadow-wrap">
        <article class="obs-shell obs-card" id="obs-shell" data-active-group="${activeMeta.group}">
          <div class="obs-solid-backing" aria-hidden="true"></div>
          <img class="obs-frame-plate" src="${ASSETS.card}" alt="" aria-hidden="true">
          <div class="obs-content">
            ${renderHeaderBlock(data)}
            ${renderFocusCard(focus)}

            <section class="obs-deck-wrap">
              <div class="obs-deck-head">
                <div class="obs-tab-strip" role="tablist">
                  <button
                    type="button"
                    class="obs-tab-btn obs-tab-wip ${activeMeta.group === "wip" ? "is-active" : ""}"
                    data-tab-group="wip"
                    aria-selected="${activeMeta.group === "wip" ? "true" : "false"}">
                    <span>${escapeHtml(t.inWork)}</span>
                    <span class="obs-tab-count">${wipTotal}</span>
                  </button>
                  <button
                    type="button"
                    class="obs-tab-btn obs-tab-done ${activeMeta.group === "done" ? "is-active" : ""}"
                    data-tab-group="done"
                    aria-selected="${activeMeta.group === "done" ? "true" : "false"}">
                    <span>${escapeHtml(t.done)}</span>
                    <span class="obs-tab-count">${doneSystems.length}</span>
                  </button>
                </div>

                <div class="obs-deck-pager" id="obs-deck-pager">
                  ${renderDeckPager(slides, activeSlideIdx)}
                </div>
              </div>

              <div class="obs-deck">
                ${slides.map((s, idx) => `
                  <div class="obs-slide ${idx === activeSlideIdx ? "is-active" : ""}" data-slide="${idx}">${s.html}</div>`).join("")}
              </div>
            </section>
          </div>
          ${config.rotate > 0
            ? `<div class="obs-timer-track"><div class="obs-timer-fill is-running" id="obs-timer-fill"></div></div>`
            : ""}
        </article>
      </div>`;

    root.querySelectorAll("[data-tab-group]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const group = btn.dataset.tabGroup;
        const currentIdx = state.slideIndex % slides.length;
        const current = slides[currentIdx];
        if (group === "wip") {
          let nextIdx = 0;
          if (current && current.group === "wip" && wipPages > 1) {
            const candidate = currentIdx + 1;
            nextIdx = candidate < wipPages ? candidate : 0;
          }
          setActiveCardSlide(nextIdx, slides);
          restartCardRotation(slides);
        } else {
          const firstDone = slides.findIndex((s) => s.group === "done");
          let nextIdx = firstDone;
          if (current && current.group === "done" && donePages > 1) {
            const nextDone = currentIdx + 1;
            nextIdx = nextDone < slides.length ? nextDone : firstDone;
          }
          if (nextIdx >= 0) {
            setActiveCardSlide(nextIdx, slides);
            restartCardRotation(slides);
          }
        }
      });
    });

    restartCardRotation(slides);
  }

  function renderDeckPager(slides, activeIdx) {
    const meta = slides[activeIdx];
    const pageText = meta && meta.pageCount > 1
      ? `<span class="obs-page-label">${meta.page}/${meta.pageCount}</span>`
      : "";
    const dots = slides.map((s, idx) => `
      <span class="obs-page-dot ${s.group === "done" ? "is-done" : "is-wip"} ${idx === activeIdx ? "is-active" : ""}"></span>`).join("");
    return `${pageText}<span class="obs-page-dots" aria-hidden="true">${dots}</span>`;
  }

  function setActiveCardSlide(nextIndex, slides) {
    state.slideIndex = nextIndex;
    const meta = slides[nextIndex] || slides[0];
    const shell = document.getElementById("obs-shell");
    if (shell && meta) {
      shell.dataset.activeGroup = meta.group;
    }

    root.querySelectorAll("[data-slide]").forEach((el) => {
      el.classList.toggle("is-active", Number(el.dataset.slide) === nextIndex);
    });

    root.querySelectorAll("[data-tab-group]").forEach((btn) => {
      const active = meta && btn.dataset.tabGroup === meta.group;
      btn.classList.toggle("is-active", Boolean(active));
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });

    const pager = document.getElementById("obs-deck-pager");
    if (pager) {
      pager.innerHTML = renderDeckPager(slides, nextIndex);
    }

    restartTimerAnimation();
  }

  function restartCardRotation(slides) {
    clearInterval(state.rotateTimer);
    clearTimeout(state.rotateTimer);
    if (config.rotate <= 0 || slides.length <= 1) return;
    restartTimerAnimation();
    state.rotateTimer = setInterval(() => {
      const next = (state.slideIndex + 1) % slides.length;
      setActiveCardSlide(next, slides);
    }, config.rotate * 1000);
  }

  /* ------------------------------------------------------------------------
     LAYOUT 2: BAR (1260x92 px, OBS recommended 1272x104 px)
     ------------------------------------------------------------------------ */
  function renderBar(data) {
    const project = data.project || {};
    const overall = clampPct(project.overallProgress);
    const counts = getSystemsCount(data);
    const breakdown = counts.total > 0 ? t.systemsReady(counts.done, counts.total) : "";
    const focus = getActiveFocus(data);
    const wipSystems = getInProgressSystems(data);
    const doneSystems = getDoneSystems(data);
    const phase = pickCleanText(project.phase, config.lang);
    const barSub = phase && breakdown ? `${phase} · ${breakdown}` : (breakdown || phase);
    const hasFocusPct = focus.progress !== null && focus.progress > 0;

    const tickerItems = [];
    for (const sys of wipSystems) {
      tickerItems.push({
        kind: "wip",
        kicker: t.inWork,
        text: getShortSystemName(sys, config.lang),
        pct: clampPct(sys.progress),
      });
    }
    for (const sys of doneSystems) {
      tickerItems.push({
        kind: "done",
        kicker: t.done,
        text: getShortSystemName(sys, config.lang),
        pct: 100,
      });
    }

    const activeIdx = tickerItems.length ? state.slideIndex % tickerItems.length : 0;

    root.innerHTML = `
      <div class="obs-shadow-wrap" id="obs-shadow-wrap">
        <div class="obs-shell obs-bar" id="obs-shell">
          <div class="obs-solid-backing" aria-hidden="true"></div>
          <img class="obs-frame-plate" src="${ASSETS.bar}" alt="" aria-hidden="true">
          <div class="obs-content">
            <div class="obs-bar-brand">
              <img class="obs-sun-img" src="${ASSETS.sun}" alt="" aria-hidden="true">
              <div class="obs-bar-brand-copy">
                <span class="obs-bar-title">PROJECT ZARYA</span>
                ${barSub ? `<span class="obs-bar-sub">${escapeHtml(barSub)}</span>` : ""}
              </div>
            </div>

            <span class="obs-bar-sep" aria-hidden="true"></span>

            <div class="obs-bar-progress">
              <div class="obs-bar-meter-col">
                <span class="obs-bar-meter-label">${escapeHtml(t.overallLabel)}</span>
                <div class="obs-meter-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${overall}">
                  <div class="obs-meter-fill" style="width:${overall}%"></div>
                  <div class="obs-meter-ticks" aria-hidden="true"></div>
                </div>
              </div>
              <span class="obs-bar-progress-pct">${overall}%</span>
            </div>

            <span class="obs-bar-sep" aria-hidden="true"></span>

            <div class="obs-bar-focus">
              <span class="obs-bar-badge">
                <span class="obs-live-dot" aria-hidden="true"></span>
                ${escapeHtml(t.nowLabel)}${hasFocusPct ? ` · ${focus.progress}%` : ""}
              </span>
              <div class="obs-bar-focus-copy">
                <span class="obs-bar-focus-text">${escapeHtml(focus.title)}</span>
                ${focus.note ? `<span class="obs-bar-focus-note">${escapeHtml(focus.note)}</span>` : ""}
              </div>
            </div>

            <span class="obs-bar-sep" aria-hidden="true"></span>

            <div class="obs-bar-ticker">
              ${tickerItems.map((item, idx) => `
                <div class="obs-bar-slide ${item.kind === "done" ? "is-done" : "is-wip"} ${idx === activeIdx ? "is-active" : ""}" data-slide="${idx}">
                  <div class="obs-bar-slide-top">
                    <span class="obs-bar-slide-kicker">${escapeHtml(item.kicker)}</span>
                    ${item.kind === "done"
                      ? `<span class="obs-bar-slide-done">${DONE_CHECK_SVG}</span>`
                      : `<span class="obs-bar-slide-pct">${item.pct}%</span>`}
                  </div>
                  <span class="obs-bar-slide-text">${escapeHtml(item.text)}</span>
                  ${item.kind === "wip"
                    ? `<div class="obs-mini-track" aria-hidden="true"><div class="obs-mini-fill" style="width:${item.pct}%"></div></div>`
                    : ""}
                </div>`).join("")}
            </div>
          </div>

          ${config.rotate > 0 && tickerItems.length > 1
            ? `<div class="obs-bar-timer"><div class="obs-timer-fill is-running" id="obs-timer-fill"></div></div>`
            : ""}
        </div>
      </div>`;

    restartSimpleRotation(tickerItems.length);
  }

  /* ------------------------------------------------------------------------
     LAYOUT 3: SIDEBAR (380x680 px, OBS recommended 400x700 px)
     ------------------------------------------------------------------------ */
  function renderSidebar(data) {
    const focus = getActiveFocus(data);
    const activeRows = getActiveRows(data, 4);
    const wipTotal = getInProgressSystems(data).length || activeRows.length;
    const doneSystems = getDoneSystems(data);

    const donePerPage = 4;
    const donePageCount = Math.max(1, Math.ceil(doneSystems.length / donePerPage));
    const pageIdx = state.slideIndex % donePageCount;
    const visibleDone = doneSystems.slice(pageIdx * donePerPage, pageIdx * donePerPage + donePerPage);

    root.innerHTML = `
      <div class="obs-shadow-wrap" id="obs-shadow-wrap">
        <aside class="obs-shell obs-sidebar" id="obs-shell">
          <div class="obs-solid-backing" aria-hidden="true"></div>
          <img class="obs-frame-plate" src="${ASSETS.sidebar}" alt="" aria-hidden="true">
          <div class="obs-content">
            ${renderHeaderBlock(data)}
            ${renderFocusCard(focus)}

            <section class="obs-sec-block">
              <div class="obs-sec-head">
                <span class="obs-sec-title obs-sec-title-wip">${escapeHtml(t.inWork)}</span>
                <span class="obs-sec-count">${wipTotal}</span>
              </div>
              <ul class="obs-wip-list">
                ${activeRows.map(renderWipRow).join("")}
              </ul>
            </section>

            <section class="obs-sec-block">
              <div class="obs-sec-head">
                <span class="obs-sec-title obs-sec-title-done">${escapeHtml(t.done)}</span>
                <div class="obs-sec-head-right">
                  <span class="obs-sec-count is-done">${doneSystems.length}</span>
                  ${donePageCount > 1 ? `<span class="obs-page-label">${pageIdx + 1}/${donePageCount}</span>` : ""}
                </div>
              </div>
              <ul class="obs-done-list">
                ${visibleDone.map(renderDoneRow).join("")}
              </ul>
            </section>
          </div>
          ${config.rotate > 0 && donePageCount > 1
            ? `<div class="obs-timer-track"><div class="obs-timer-fill is-running is-done" id="obs-timer-fill"></div></div>`
            : ""}
        </aside>
      </div>`;

    clearInterval(state.rotateTimer);
    clearTimeout(state.rotateTimer);
    if (config.rotate > 0 && donePageCount > 1) {
      restartTimerAnimation();
      state.rotateTimer = setTimeout(() => {
        state.slideIndex = (state.slideIndex + 1) % donePageCount;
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

  function restartSimpleRotation(count) {
    clearInterval(state.rotateTimer);
    clearTimeout(state.rotateTimer);
    if (config.rotate <= 0 || count <= 1) return;
    restartTimerAnimation();
    state.rotateTimer = setInterval(() => {
      const next = (state.slideIndex + 1) % count;
      state.slideIndex = next;
      root.querySelectorAll("[data-slide]").forEach((el) => {
        el.classList.toggle("is-active", Number(el.dataset.slide) === next);
      });
      restartTimerAnimation();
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
