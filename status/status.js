(() => {
  "use strict";

  const LOCALE_STORAGE_KEY = "benzeji-games-locale";
  const STATIC_POLL_MS = 120000;
  const CHECKLIST_PREVIEW_LIMIT = 6;
  const SYSTEMS_PREVIEW_LIMIT = 4;
  const TIMELINE_PREVIEW_LIMIT = 5;

  const UI_STRINGS = {
    ru: {
      pageTitle: "Project Zarya — Статус разработки | Benzeji Games",
      skipToContent: "Перейти к содержимому",
      nav: { current: "Сейчас", systems: "Системы", timeline: "Хронология" },
      header: { localLive: "Local Live" },
      hero: {
        eyebrow: "ЖИВОЙ ТРЕКЕР РАЗРАБОТКИ",
        description:
          "Публичный статус разработки Project Zarya: какие базовые системы уже работают в билде и над чем идёт работа прямо сейчас.",
        stageLabel: "ТЕКУЩИЙ ЭТАП",
        activeSprint: "Активный этап",
        steamWishlist: "Страница в Steam",
        overallLabel: "Готовность базовых систем",
        loading: "Загрузка данных…",
        updatedPrefix: "Обновлено",
        liveConnected: "Live (SSE)",
        systemsBreakdown: "{done} готово · {wip} в работе (из {total} базовых систем)",
        overallMeta: "Прогресс по {total} базовым системам",
      },
      metrics: {
        vehicles: "Транспорт",
        vehiclesSub: "управляемых моделей",
        items: "Предметы",
        itemsSub: "предметов в игре",
        systemsDone: "Готово систем",
        systemsDoneSub: "работает в билде",
        systemsWip: "В работе",
        systemsWipSub: "систем в доработке",
      },
      status: {
        done: "Сделано",
        in_progress: "В работе",
      },
      categories: {
        core: "Ядро",
        gameplay: "Геймплей",
        world: "Мир",
        content: "Контент",
      },
      sources: {
        codex: "В работе",
        kanban: "Задачи",
        sprint: "Спринт",
        manual: "Фокус",
      },
      current: {
        eyebrow: "АКТИВНЫЙ СПРИНТ",
        title: "Что делается сейчас",
        inProgress: "В работе сейчас",
        upNext: "Ближайшие задачи",
        recentlyDone: "Недавно завершено",
        activeAreas: "Области активной работы:",
        emptyInProgress: "Активных задач в работе пока нет.",
        emptyUpNext: "Открытых публичных задач пока нет.",
        emptyDone: "Пока нет недавно завершённых задач.",
        focusProgress: "Готовность фокуса",
        defaultFocusLabel: "Сейчас на стриме",
      },
      systems: {
        eyebrow: "БАЗОВЫЕ СИСТЕМЫ БИЛДА",
        title: "Что сделано по игре",
        subtitle: "Подробный статус базовых игровых механик, мира, транспорта и интерфейса.",
        showAll: "Показать все ({count})",
        showLess: "Свернуть",
        showAllCards: "Показать все системы (ещё {count})",
        collapseCards: "Свернуть список систем",
        updated: "Обн.",
        emptyFilter: "В этой категории пока нет систем.",
      },
      filters: {
        all: "Все",
        done: "Сделано",
        in_progress: "В работе",
      },
      timeline: {
        eyebrow: "ДНЕВНИК РАЗРАБОТКИ",
        title: "Хронология разработки",
        subtitle: "Свежие этапы и полная история дат разработки Project Zarya.",
        inProgressBadge: "В работе",
        doneBadge: "Готово",
        totalDates: "Всего дат: {count}",
        showAll: "Показать всю историю (ещё {count})",
        showRecent: "Свернуть до последних 5",
      },
      error: {
        title: "Не удалось загрузить данные о статусе",
        detail: "Проверьте подключение или попробуйте обновить страницу.",
        retry: "Повторить",
      },
      footer: {
        copyright: "© Benzeji Games {year} все права защищены",
        youtube: "YouTube",
        twitter: "X",
        patreon: "Patreon",
        tiktok: "TikTok",
        discord: "Discord",
        steam: "Steam",
        privacyPolicy: "Политика конфиденциальности",
        careers: "Присоединиться к команде",
        contact: "Контакты",
      },
      toastLiveUpdate: "Статус обновлён в реальном времени",
    },
    en: {
      pageTitle: "Project Zarya — Development Status | Benzeji Games",
      skipToContent: "Skip to content",
      nav: { current: "Current", systems: "Systems", timeline: "Timeline" },
      header: { localLive: "Local Live" },
      hero: {
        eyebrow: "LIVE DEVELOPMENT TRACKER",
        description:
          "Public development status for Project Zarya: which core systems are already working in the build and what is actively being refined right now.",
        stageLabel: "CURRENT STAGE",
        activeSprint: "Active Stage",
        steamWishlist: "Steam Page",
        overallLabel: "Core Systems Progress",
        loading: "Loading status…",
        updatedPrefix: "Updated",
        liveConnected: "Live (SSE)",
        systemsBreakdown: "{done} done · {wip} in progress (of {total} core systems)",
        overallMeta: "Progress across {total} core systems",
      },
      metrics: {
        vehicles: "Vehicles",
        vehiclesSub: "drivable vehicles",
        items: "Items",
        itemsSub: "in-game items",
        systemsDone: "Systems Done",
        systemsDoneSub: "working in build",
        systemsWip: "In Progress",
        systemsWipSub: "actively refined",
      },
      status: {
        done: "Done",
        in_progress: "In Progress",
      },
      categories: {
        core: "Core",
        gameplay: "Gameplay",
        world: "World",
        content: "Content",
      },
      sources: {
        codex: "Active",
        kanban: "Tasks",
        sprint: "Sprint",
        manual: "Focus",
      },
      current: {
        eyebrow: "ACTIVE SPRINT",
        title: "What's Being Built Now",
        inProgress: "In Progress",
        upNext: "Up Next",
        recentlyDone: "Recently Done",
        activeAreas: "Active work areas:",
        emptyInProgress: "No active in-progress tasks right now.",
        emptyUpNext: "No public queued tasks right now.",
        emptyDone: "No recently completed tasks yet.",
        focusProgress: "Focus progress",
        defaultFocusLabel: "Live on Stream",
      },
      systems: {
        eyebrow: "CORE BUILD SYSTEMS",
        title: "Implemented & Active Systems",
        subtitle: "Status of core gameplay mechanics, world, vehicles, and UI currently in the build.",
        showAll: "Show all ({count})",
        showLess: "Show less",
        showAllCards: "Show all systems ({count} more)",
        collapseCards: "Collapse systems list",
        updated: "Upd.",
        emptyFilter: "No systems match this filter.",
      },
      filters: {
        all: "All",
        done: "Done",
        in_progress: "In Progress",
      },
      timeline: {
        eyebrow: "DEVELOPMENT LOG",
        title: "Development Timeline",
        subtitle: "Latest milestones plus the full history of Project Zarya development dates.",
        inProgressBadge: "In Progress",
        doneBadge: "Done",
        totalDates: "{count} dates total",
        showAll: "Show full history ({count} more)",
        showRecent: "Collapse to latest 5",
      },
      error: {
        title: "Could not load development status",
        detail: "Check your connection or try refreshing.",
        retry: "Retry",
      },
      footer: {
        copyright: "© Benzeji Games {year} all rights reserved",
        youtube: "YouTube",
        twitter: "X",
        patreon: "Patreon",
        tiktok: "TikTok",
        discord: "Discord",
        steam: "Steam",
        privacyPolicy: "Privacy Policy",
        careers: "Join the Team",
        contact: "Contact",
      },
      toastLiveUpdate: "Status updated live",
    },
  };

  const state = {
    lang: resolveInitialLang(),
    data: null,
    lastDataSignature: "",
    filter: "all",
    expandedSystems: new Set(),
    systemsExpanded: false,
    timelineExpanded: false,
    isLocalLiveServer: false,
    sseConnected: false,
    lastFetchAt: 0,
  };

  let eventSource = null;
  let staticPollTimer = null;
  let visibilityListenerBound = false;
  let toastTimer = null;

  function resolveInitialLang() {
    const param = new URLSearchParams(window.location.search).get("lang");
    if (param === "ru" || param === "en") return param;
    try {
      const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
      if (stored === "ru" || stored === "en") return stored;
    } catch {}
    return "ru";
  }

  function saveLang(lang) {
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, lang);
    } catch {}
  }

  function getByPath(obj, path) {
    return path.split(".").reduce((acc, part) => (acc && part in acc ? acc[part] : undefined), obj);
  }

  function ui(path, vars) {
    let text = getByPath(UI_STRINGS[state.lang], path);
    if (typeof text !== "string") text = getByPath(UI_STRINGS.ru, path) || path;
    if (vars) {
      Object.entries(vars).forEach(([k, v]) => {
        text = text.replace(new RegExp(`\\{${k}\\}`, "g"), String(v));
      });
    }
    return text;
  }

  function tText(value, lang = state.lang) {
    if (value == null) return "";
    if (typeof value === "string") return value;
    if (typeof value === "object") {
      if (typeof value[lang] === "string" && value[lang].trim()) return value[lang];
      const fallback = lang === "ru" ? value.en : value.ru;
      if (typeof fallback === "string" && fallback.trim()) return fallback;
    }
    return String(value);
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function clampPercent(value) {
    const n = Number(value);
    if (!Number.isFinite(n)) return 0;
    return Math.max(0, Math.min(100, Math.round(n)));
  }

  function formatDateTime(iso) {
    if (!iso) return "—";
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return String(iso);
    return date.toLocaleString(state.lang === "ru" ? "ru-RU" : "en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function formatDateOnly(isoOrYmd) {
    if (!isoOrYmd) return "";
    const normalized = /^\d{4}-\d{2}-\d{2}$/.test(isoOrYmd) ? `${isoOrYmd}T12:00:00Z` : isoOrYmd;
    const date = new Date(normalized);
    if (Number.isNaN(date.getTime())) return String(isoOrYmd);
    return date.toLocaleDateString(state.lang === "ru" ? "ru-RU" : "en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  function formatLongDate(isoOrYmd) {
    if (!isoOrYmd) return "";
    const normalized = /^\d{4}-\d{2}-\d{2}$/.test(isoOrYmd) ? `${isoOrYmd}T12:00:00Z` : isoOrYmd;
    const date = new Date(normalized);
    if (Number.isNaN(date.getTime())) return String(isoOrYmd);
    const formatted = date.toLocaleDateString(state.lang === "ru" ? "ru-RU" : "en-US", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
    return state.lang === "ru" ? formatted.replace(/\s*г\.$/, "") : formatted;
  }

  function stripVersionTokens(text) {
    return String(text ?? "")
      .replace(/(?:Спринт|Sprint)\s+v?\d+\.\d+(?:\.\d+)?\s*[—–-]\s*/gi, "")
      .replace(/\s*\(?\bv?\d+\.\d+\.\d+\b\)?/gi, "")
      .replace(/\s{2,}/g, " ")
      .trim();
  }

  function showToast(message) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      el.classList.remove("is-visible");
    }, 2600);
  }

  function applyStaticUiStrings() {
    document.documentElement.lang = state.lang;
    document.body.dataset.locale = state.lang;
    document.title = ui("pageTitle");

    document.querySelectorAll("[data-ui]").forEach((el) => {
      const key = el.getAttribute("data-ui");
      if (key) el.textContent = ui(key);
    });

    const langSwitch = document.getElementById("lang-switch");
    if (langSwitch) {
      const targetLang = state.lang === "ru" ? "en" : "ru";
      const flagImg = document.getElementById("lang-switch-flag");
      const codeEl = document.getElementById("lang-switch-code");
      if (flagImg) flagImg.setAttribute("src", targetLang === "en" ? "./assets/flag-gb.svg" : "./assets/flag-ru.svg");
      if (codeEl) codeEl.textContent = targetLang;
      langSwitch.setAttribute("title", targetLang === "ru" ? "Русская версия" : "English version");
      langSwitch.setAttribute("data-target-lang", targetLang);
      try {
        const langUrl = new URL(window.location.href);
        langUrl.searchParams.set("lang", targetLang);
        langSwitch.setAttribute("href", `${langUrl.pathname}${langUrl.search}${langUrl.hash}`);
      } catch {
        langSwitch.setAttribute("href", `?lang=${targetLang}`);
      }
    }

    const footerCopy = document.getElementById("footer-copy");
    if (footerCopy) {
      footerCopy.textContent = ui("footer.copyright", { year: new Date().getFullYear() });
    }

    const siteOrigin = state.isLocalLiveServer ? "https://benzejigames.xyz" : "";
    const langQuery = state.lang === "ru" ? "?lang=ru" : "";
    document.querySelectorAll("[data-site-path]").forEach((link) => {
      const path = link.getAttribute("data-site-path");
      if (path) link.setAttribute("href", `${siteOrigin}${path}${langQuery}`);
    });
  }

  function getPublicSystems(data) {
    const raw = Array.isArray(data?.systems) ? data.systems : [];
    return raw.filter((s) => s && (s.status === "done" || s.status === "in_progress"));
  }

  function renderHero(data) {
    const project = data.project || {};
    const metrics = data.metrics || {};
    const systems = getPublicSystems(data);

    const updatedEl = document.getElementById("hero-updated");
    const syncDot = document.getElementById("hero-sync-dot");
    const ts = data.generatedAt || project.lastActivityDate || project.lastCommitDate;
    if (updatedEl) {
      const formatted = formatDateTime(ts);
      updatedEl.textContent = state.sseConnected
        ? `${ui("hero.liveConnected")} · ${formatted}`
        : `${ui("hero.updatedPrefix")}: ${formatted}`;
    }
    if (syncDot) {
      syncDot.classList.toggle("is-live", state.sseConnected);
      syncDot.classList.toggle("is-static", !state.sseConnected);
    }

    const entries = Array.isArray(data.releases) ? data.releases : [];
    const latestDate = entries[0]?.date || project.lastActivityDate || project.lastCommitDate || data.generatedAt;
    const stageDateEl = document.getElementById("hero-stage-date");
    if (stageDateEl) {
      stageDateEl.textContent = latestDate ? formatDateOnly(latestDate) : "—";
      if (latestDate) stageDateEl.setAttribute("datetime", String(latestDate).slice(0, 10));
    }

    const stageNameEl = document.getElementById("hero-stage-name");
    if (stageNameEl) {
      const rawStage = tText(data.currentWork?.sprintTitle) || tText(entries[0]?.title);
      const cleanStage = stripVersionTokens(rawStage);
      stageNameEl.textContent = cleanStage || "—";
    }

    const pct = clampPercent(project.overallProgress);
    const pctEl = document.getElementById("hero-progress-pct");
    const barEl = document.getElementById("hero-progress-bar");
    const fillEl = document.getElementById("hero-progress-fill");
    if (pctEl) pctEl.textContent = `${pct}%`;
    if (barEl) barEl.setAttribute("aria-valuenow", String(pct));
    if (fillEl) fillEl.style.width = `${pct}%`;

    const doneCount = Number.isFinite(metrics.systemsDone)
      ? metrics.systemsDone
      : systems.filter((s) => s.status === "done").length;
    const wipCount = Number.isFinite(metrics.systemsInProgress)
      ? metrics.systemsInProgress
      : systems.filter((s) => s.status === "in_progress").length;
    const totalCount = Number.isFinite(metrics.systemsTotal) ? metrics.systemsTotal : doneCount + wipCount;

    const breakdownEl = document.getElementById("hero-systems-breakdown");
    if (breakdownEl) {
      breakdownEl.textContent = ui("hero.systemsBreakdown", {
        done: doneCount,
        wip: wipCount,
        total: totalCount,
      });
    }

    const progressMetaEl = document.getElementById("hero-progress-meta");
    if (progressMetaEl) {
      progressMetaEl.textContent = ui("hero.overallMeta", { total: totalCount });
    }

    renderTelemetry(metrics, doneCount, wipCount, totalCount);
  }

  function renderTelemetry(metrics, doneCount, wipCount, totalCount) {
    const grid = document.getElementById("telemetry-grid");
    if (!grid) return;

    const cards = [
      {
        label: ui("metrics.vehicles"),
        value: Number(metrics.vehicles ?? 0),
        sub: ui("metrics.vehiclesSub"),
      },
      {
        label: ui("metrics.items"),
        value: Number(metrics.items ?? 0),
        sub: ui("metrics.itemsSub"),
      },
      {
        label: ui("metrics.systemsDone"),
        value: `${doneCount}/${totalCount}`,
        sub: ui("metrics.systemsDoneSub"),
      },
      {
        label: ui("metrics.systemsWip"),
        value: Number(wipCount ?? 0),
        sub: ui("metrics.systemsWipSub"),
      },
    ];

    grid.innerHTML = cards
      .map(
        (card) => `
          <article class="stat-card">
            <span class="stat-label">${escapeHtml(card.label)}</span>
            <strong class="stat-value">${escapeHtml(card.value)}</strong>
            <span class="stat-sub">${escapeHtml(card.sub)}</span>
          </article>
        `
      )
      .join("");
  }

  function renderCurrentWork(data) {
    const cw = data.currentWork || {};
    const focus = data.streamFocus || null;

    const sprintTitleEl = document.getElementById("sprint-title-display");
    if (sprintTitleEl) {
      sprintTitleEl.textContent = stripVersionTokens(tText(cw.sprintTitle));
      sprintTitleEl.hidden = !sprintTitleEl.textContent;
    }

    const focusSlot = document.getElementById("stream-focus-slot");
    if (focusSlot) {
      if (focus && focus.active && tText(focus.title)) {
        const hasProgress =
          focus.progress !== null &&
          focus.progress !== undefined &&
          focus.progress !== "" &&
          Number.isFinite(Number(focus.progress)) &&
          clampPercent(focus.progress) > 0;
        const focusPct = hasProgress ? clampPercent(focus.progress) : 0;
        const focusLabel = tText(focus.label) || ui("current.defaultFocusLabel");
        const focusNote = tText(focus.note);
        const focusTime = focus.updatedAt ? formatDateTime(focus.updatedAt) : "";

        focusSlot.hidden = false;
        focusSlot.innerHTML = `
          <article class="stream-focus-card">
            <div class="stream-focus-top">
              <span class="stream-live-pill">
                <span class="live-dot" aria-hidden="true"></span>
                <span>${escapeHtml(focusLabel)}</span>
              </span>
              ${focusTime ? `<span class="stream-focus-updated">${escapeHtml(focusTime)}</span>` : ""}
            </div>
            <div class="stream-focus-body">
              <div>
                <h3 class="stream-focus-title">${escapeHtml(tText(focus.title))}</h3>
                ${focusNote ? `<p class="stream-focus-note">${escapeHtml(focusNote)}</p>` : ""}
              </div>
              ${hasProgress ? `
              <div class="stream-focus-progress-box">
                <div class="stream-focus-progress-head">
                  <span>${escapeHtml(ui("current.focusProgress"))}</span>
                  <strong>${focusPct}%</strong>
                </div>
                <div class="progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${focusPct}">
                  <span class="progress-fill" style="width: ${focusPct}%"></span>
                </div>
              </div>` : ""}
            </div>
          </article>
        `;
      } else {
        focusSlot.hidden = true;
        focusSlot.innerHTML = "";
      }
    }

    const inProgress = Array.isArray(cw.inProgress) ? cw.inProgress : [];
    const upNext = Array.isArray(cw.upNext) ? cw.upNext : [];
    const recentlyDone = Array.isArray(cw.recentlyDone) ? cw.recentlyDone : [];

    const ipCount = document.getElementById("in-progress-count");
    const unCount = document.getElementById("up-next-count");
    const rdCount = document.getElementById("recently-done-count");
    if (ipCount) ipCount.textContent = String(inProgress.length);
    if (unCount) unCount.textContent = String(upNext.length);
    if (rdCount) rdCount.textContent = String(recentlyDone.length);

    const sprintGrid = document.getElementById("sprint-grid");
    const upNextCol = document.getElementById("up-next-column");
    const hasUpNext = upNext.length > 0;
    if (upNextCol) upNextCol.hidden = !hasUpNext;
    if (sprintGrid) sprintGrid.classList.toggle("is-two-col", !hasUpNext);

    renderTaskList("in-progress-list", inProgress, "wip", ui("current.emptyInProgress"));
    if (hasUpNext) {
      renderTaskList("up-next-list", upNext, "next", ui("current.emptyUpNext"));
    }
    renderTaskList("recently-done-list", recentlyDone, "done", ui("current.emptyDone"));

    const areas = Array.isArray(cw.activeAreas) ? cw.activeAreas : [];
    const areasWrap = document.getElementById("active-areas-wrap");
    const areasList = document.getElementById("active-areas-list");
    if (areasWrap && areasList) {
      if (areas.length) {
        areasWrap.hidden = false;
        areasList.innerHTML = areas
          .map((area) => {
            const label = tText(area.label);
            if (!label) return "";
            return `<span class="area-chip"><span>${escapeHtml(label)}</span></span>`;
          })
          .filter(Boolean)
          .join("");
      } else {
        areasWrap.hidden = true;
        areasList.innerHTML = "";
      }
    }
  }

  function renderTaskList(elementId, items, mode, emptyText) {
    const list = document.getElementById(elementId);
    if (!list) return;

    if (!items.length) {
      list.innerHTML = `<li class="task-empty">${escapeHtml(emptyText)}</li>`;
      return;
    }

    list.innerHTML = items
      .map((item) => {
        const title = tText(item.title);
        const tag = tText(item.tag);
        const sourceKey = item.source ? `sources.${item.source}` : "";
        const sourceLabel = item.source && getByPath(UI_STRINGS[state.lang], sourceKey) ? ui(sourceKey) : "";
        const priority = ["high", "medium", "low"].includes(item.priority) ? item.priority : "medium";
        const completed = item.completedAt ? formatDateOnly(item.completedAt) : "";

        const bulletHtml =
          mode === "done"
            ? `<span class="task-bullet task-bullet-done" aria-hidden="true">✓</span>`
            : `<span class="priority-dot priority-${priority}" aria-hidden="true"></span>`;

        const metaChips = [];
        if (tag) {
          metaChips.push(`<span class="chip ${mode === "wip" ? "chip-accent" : ""}">${escapeHtml(tag)}</span>`);
        }
        if (sourceLabel) {
          metaChips.push(`<span class="chip">${escapeHtml(sourceLabel)}</span>`);
        }
        if (completed) {
          metaChips.push(`<span class="chip-date">${escapeHtml(completed)}</span>`);
        }

        return `
          <li class="task-item">
            <div class="task-item-top">
              ${bulletHtml}
              <span class="task-title">${escapeHtml(title)}</span>
            </div>
            ${metaChips.length ? `<div class="task-meta">${metaChips.join("")}</div>` : ""}
          </li>
        `;
      })
      .join("");
  }

  function renderSystems(data) {
    const systems = getPublicSystems(data);
    if (!["all", "done", "in_progress"].includes(state.filter)) {
      state.filter = "all";
    }
    const counts = {
      all: systems.length,
      done: systems.filter((s) => s.status === "done").length,
      in_progress: systems.filter((s) => s.status === "in_progress").length,
    };

    Object.entries(counts).forEach(([key, count]) => {
      const countEl = document.querySelector(`[data-filter-count="${key}"]`);
      if (countEl) countEl.textContent = String(count);
    });

    document.querySelectorAll("#systems-filters .filter-pill").forEach((btn) => {
      const active = btn.getAttribute("data-filter") === state.filter;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    const filtered = state.filter === "all" ? systems : systems.filter((s) => s.status === state.filter);
    const grid = document.getElementById("systems-grid");
    const systemsToggleWrap = document.getElementById("systems-toggle-wrap");
    const systemsToggleBtn = document.getElementById("systems-toggle-btn");
    if (!grid) return;

    if (!filtered.length) {
      grid.innerHTML = `<p class="task-empty">${escapeHtml(ui("systems.emptyFilter"))}</p>`;
      if (systemsToggleWrap) systemsToggleWrap.hidden = true;
      return;
    }

    const hiddenSystemsCount = Math.max(0, filtered.length - SYSTEMS_PREVIEW_LIMIT);
    const visibleSystems =
      state.systemsExpanded || hiddenSystemsCount === 0
        ? filtered
        : filtered.slice(0, SYSTEMS_PREVIEW_LIMIT);

    grid.innerHTML = visibleSystems
      .map((sys) => {
        const id = String(sys.id || tText(sys.title));
        const status = sys.status === "done" ? "done" : "in_progress";
        const pct = clampPercent(sys.progress);
        const statusLabel = ui(`status.${status}`);
        const catKey = sys.category ? `categories.${sys.category}` : "";
        const categoryLabel = sys.category && getByPath(UI_STRINGS[state.lang], catKey) ? ui(catKey) : sys.category || "";

        const doneItems = (Array.isArray(sys.doneItems) ? sys.doneItems : []).map((x) => ({
          type: "done",
          text: tText(x),
        }));
        const wipItems = (Array.isArray(sys.wipItems) ? sys.wipItems : []).map((x) => ({
          type: "wip",
          text: tText(x),
        }));
        const allItems = [...doneItems, ...wipItems].filter((x) => x.text);

        const isExpanded = state.expandedSystems.has(id);
        const canCollapse = allItems.length > CHECKLIST_PREVIEW_LIMIT;
        const visibleItems = canCollapse && !isExpanded ? allItems.slice(0, CHECKLIST_PREVIEW_LIMIT) : allItems;

        const checklistHtml = visibleItems.length
          ? `<ul class="system-checklist">
              ${visibleItems
                .map(
                  (item) => `
                    <li class="checklist-item ${item.type === "wip" ? "is-wip" : ""}">
                      <span class="check-icon check-icon-${item.type}" aria-hidden="true">${item.type === "done" ? "✓" : "◐"}</span>
                      <span>${escapeHtml(item.text)}</span>
                    </li>
                  `
                )
                .join("")}
            </ul>`
          : "";

        const expandBtnHtml = canCollapse
          ? `<button type="button" class="expand-btn" data-expand-system="${escapeHtml(id)}">
              ${escapeHtml(isExpanded ? ui("systems.showLess") : ui("systems.showAll", { count: allItems.length }))}
            </button>`
          : "";

        const updatedHtml = sys.updatedAt
          ? `<span class="system-updated">${escapeHtml(ui("systems.updated"))} ${escapeHtml(formatDateOnly(sys.updatedAt))}</span>`
          : "";

        return `
          <article class="system-card" data-status="${status}">
            <div class="system-card-top">
              <div>
                <div class="system-badges">
                  <span class="status-badge status-badge-${status}">${escapeHtml(statusLabel)}</span>
                  ${categoryLabel ? `<span class="category-badge">${escapeHtml(categoryLabel)}</span>` : ""}
                </div>
                <h3 class="system-title">${escapeHtml(tText(sys.title))}</h3>
              </div>
              <span class="system-pct">${pct}%</span>
            </div>

            <div class="progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}">
              <span class="progress-fill system-progress-fill-${status}" style="width: ${pct}%"></span>
            </div>

            ${tText(sys.summary) ? `<p class="system-summary">${escapeHtml(tText(sys.summary))}</p>` : ""}
            ${checklistHtml}
            ${
              expandBtnHtml || updatedHtml
                ? `<div class="system-card-footer">${expandBtnHtml}${updatedHtml}</div>`
                : ""
            }
          </article>
        `;
      })
      .join("");

    if (systemsToggleWrap && systemsToggleBtn) {
      if (hiddenSystemsCount > 0) {
        systemsToggleWrap.hidden = false;
        systemsToggleBtn.setAttribute("aria-expanded", String(state.systemsExpanded));
        systemsToggleBtn.classList.toggle("is-expanded", state.systemsExpanded);
        const label = state.systemsExpanded
          ? ui("systems.collapseCards")
          : ui("systems.showAllCards", { count: hiddenSystemsCount });
        const arrow = state.systemsExpanded ? "↑" : "↓";
        systemsToggleBtn.innerHTML = `<span>${escapeHtml(label)}</span><span class="timeline-toggle-arrow" aria-hidden="true">${arrow}</span>`;
      } else {
        systemsToggleWrap.hidden = true;
      }
    }
  }

  function renderTimeline(data) {
    const timeline = document.getElementById("devlog-timeline");
    if (!timeline) return;

    const entries = Array.isArray(data.releases) ? data.releases : [];
    const countEl = document.getElementById("timeline-total-count");
    const toggleWrap = document.getElementById("timeline-toggle-wrap");
    const toggleBtn = document.getElementById("timeline-toggle-btn");

    if (countEl) {
      if (entries.length) {
        countEl.textContent = ui("timeline.totalDates", { count: entries.length });
        countEl.hidden = false;
      } else {
        countEl.hidden = true;
      }
    }

    if (!entries.length) {
      timeline.innerHTML = "";
      if (toggleWrap) toggleWrap.hidden = true;
      return;
    }

    const hiddenCount = Math.max(0, entries.length - TIMELINE_PREVIEW_LIMIT);
    const visibleEntries =
      state.timelineExpanded || hiddenCount === 0
        ? entries
        : entries.slice(0, TIMELINE_PREVIEW_LIMIT);

    timeline.innerHTML = visibleEntries
      .map((entry) => {
        const isWip = entry.status === "in_progress";
        const badgeText = isWip ? ui("timeline.inProgressBadge") : ui("timeline.doneBadge");
        const badgeClass = isWip ? "status-badge-in_progress" : "status-badge-done";
        const dateStr = entry.date ? formatLongDate(entry.date) : "";
        const dateAttr = entry.date ? String(entry.date).slice(0, 10) : "";
        const cleanTitle = stripVersionTokens(tText(entry.title));
        const highlights = Array.isArray(entry.highlights)
          ? entry.highlights.map((h) => stripVersionTokens(tText(h))).filter(Boolean)
          : [];
        const areas = Array.isArray(entry.areas)
          ? entry.areas.map((a) => tText(a)).filter(Boolean)
          : [];
        const isCompact = !isWip && highlights.length === 0;

        return `
          <li class="timeline-item ${isWip ? "is-wip" : ""} ${isCompact ? "is-compact" : ""}">
            <span class="timeline-dot" aria-hidden="true"></span>
            <div class="timeline-card">
              <div class="timeline-head">
                ${dateStr ? `<time class="timeline-date" datetime="${escapeHtml(dateAttr)}">${escapeHtml(dateStr)}</time>` : ""}
                <span class="status-badge ${badgeClass}">${escapeHtml(badgeText)}</span>
              </div>
              ${cleanTitle ? `<h3 class="timeline-title">${escapeHtml(cleanTitle)}</h3>` : ""}
              ${
                highlights.length
                  ? `<ul class="timeline-highlights">${highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join("")}</ul>`
                  : ""
              }
              ${
                !highlights.length && areas.length
                  ? `<div class="timeline-areas">${areas.map((a) => `<span class="timeline-area-chip">${escapeHtml(a)}</span>`).join("")}</div>`
                  : ""
              }
            </div>
          </li>
        `;
      })
      .join("");

    if (toggleWrap && toggleBtn) {
      if (hiddenCount > 0) {
        toggleWrap.hidden = false;
        toggleBtn.setAttribute("aria-expanded", String(state.timelineExpanded));
        toggleBtn.classList.toggle("is-expanded", state.timelineExpanded);
        const label = state.timelineExpanded
          ? ui("timeline.showRecent")
          : ui("timeline.showAll", { count: hiddenCount });
        const arrow = state.timelineExpanded ? "↑" : "↓";
        toggleBtn.innerHTML = `<span>${escapeHtml(label)}</span><span class="timeline-toggle-arrow" aria-hidden="true">${arrow}</span>`;
      } else {
        toggleWrap.hidden = true;
      }
    }
  }

  function renderAll() {
    applyStaticUiStrings();
    if (state.data) {
      renderHero(state.data);
      renderCurrentWork(state.data);
      renderSystems(state.data);
      renderTimeline(state.data);
    }
  }

  function setErrorState(visible, detail) {
    const banner = document.getElementById("status-error");
    const detailEl = document.getElementById("status-error-detail");
    if (!banner) return;
    banner.hidden = !visible;
    if (detailEl) {
      detailEl.textContent = detail || ui("error.detail");
    }
  }

  function syncLocalBadge() {
    const badge = document.getElementById("local-live-badge");
    if (badge) badge.hidden = !state.isLocalLiveServer;
  }

  function hideToast() {
    const el = document.getElementById("toast");
    window.clearTimeout(toastTimer);
    if (el) el.classList.remove("is-visible");
  }

  async function fetchStatusData({ silent = false } = {}) {
    try {
      const response = await fetch(`./data.json?t=${Date.now()}`, { cache: "no-store" });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const isLocal = (response.headers.get("X-Zarya-Mode") || "").toLowerCase() === "local";
      const data = await response.json();
      state.isLocalLiveServer = isLocal;
      state.data = data;
      state.lastDataSignature = JSON.stringify(data);
      state.lastFetchAt = Date.now();
      syncLocalBadge();
      setErrorState(false);
      renderAll();
      return { ok: true, isLocal };
    } catch (err) {
      if (!silent || !state.data) {
        setErrorState(true, `${ui("error.detail")} (${err.message})`);
      }
      return { ok: false, isLocal: false };
    }
  }

  function connectLiveTransport(isLocal) {
    if (isLocal && typeof window.EventSource === "function") {
      if (eventSource) return;
      if (staticPollTimer) {
        window.clearInterval(staticPollTimer);
        staticPollTimer = null;
      }
      syncLocalBadge();
      try {
        eventSource = new window.EventSource("/api/events");
        const handlePayload = (event) => {
          if (!event || !event.data) return;
          try {
            const nextData = JSON.parse(event.data);
            if (nextData && typeof nextData === "object") {
              const nextSig = JSON.stringify(nextData);
              const prevSig = state.lastDataSignature;
              const prevGeneratedAt = state.data?.generatedAt;
              const actuallyChanged =
                Boolean(prevSig) && (nextSig !== prevSig || nextData.generatedAt !== prevGeneratedAt);
              state.data = nextData;
              state.lastDataSignature = nextSig;
              state.lastFetchAt = Date.now();
              setErrorState(false);
              renderAll();
              if (actuallyChanged) showToast(ui("toastLiveUpdate"));
            }
          } catch {}
        };

        eventSource.addEventListener("open", () => {
          state.sseConnected = true;
          syncLocalBadge();
          if (state.data) renderHero(state.data);
        });
        eventSource.addEventListener("update", handlePayload);
        eventSource.onmessage = handlePayload;
        eventSource.onerror = () => {
          state.sseConnected = false;
          if (state.data) renderHero(state.data);
        };
      } catch {
        startStaticPolling();
      }
      return;
    }

    startStaticPolling();
  }

  function startStaticPolling() {
    if (staticPollTimer) return;
    staticPollTimer = window.setInterval(() => {
      if (document.visibilityState === "hidden") return;
      void fetchStatusData({ silent: true });
    }, STATIC_POLL_MS);

    if (!visibilityListenerBound) {
      visibilityListenerBound = true;
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible" && !state.sseConnected && Date.now() - state.lastFetchAt > STATIC_POLL_MS) {
          void fetchStatusData({ silent: true });
        }
      });
    }
  }

  function setLanguage(nextLang) {
    if (nextLang !== "ru" && nextLang !== "en") return;
    if (state.lang === nextLang) return;
    state.lang = nextLang;
    saveLang(nextLang);
    hideToast();
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("lang", nextLang);
      window.history.replaceState({}, "", `${url.pathname}${url.search}${url.hash}`);
    } catch {}
    renderAll();
  }

  function bindEvents() {
    const langSwitch = document.getElementById("lang-switch");
    langSwitch?.addEventListener("click", (event) => {
      event.preventDefault();
      const targetLang = langSwitch.getAttribute("data-target-lang") || (state.lang === "ru" ? "en" : "ru");
      setLanguage(targetLang);
    });

    const filters = document.getElementById("systems-filters");
    filters?.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-filter]");
      if (!btn) return;
      state.filter = btn.getAttribute("data-filter") || "all";
      state.systemsExpanded = false;
      if (state.data) renderSystems(state.data);
    });

    const systemsToggle = document.getElementById("systems-toggle-btn");
    systemsToggle?.addEventListener("click", () => {
      const wasExpanded = state.systemsExpanded;
      state.systemsExpanded = !wasExpanded;
      if (state.data) renderSystems(state.data);
      if (wasExpanded) {
        const section = document.getElementById("systems");
        if (section && section.getBoundingClientRect().top < 0) {
          section.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }
    });

    const timelineToggle = document.getElementById("timeline-toggle-btn");
    timelineToggle?.addEventListener("click", () => {
      const wasExpanded = state.timelineExpanded;
      state.timelineExpanded = !wasExpanded;
      if (state.data) renderTimeline(state.data);
      if (wasExpanded) {
        const section = document.getElementById("timeline");
        if (section) {
          const rect = section.getBoundingClientRect();
          if (rect.top < 0) {
            section.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        }
      }
    });

    const systemsGrid = document.getElementById("systems-grid");
    systemsGrid?.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-expand-system]");
      if (!btn) return;
      const id = btn.getAttribute("data-expand-system");
      if (!id) return;
      if (state.expandedSystems.has(id)) {
        state.expandedSystems.delete(id);
      } else {
        state.expandedSystems.add(id);
      }
      if (state.data) renderSystems(state.data);
    });

    document.getElementById("retry-btn")?.addEventListener("click", () => {
      void fetchStatusData({ silent: false }).then((res) => {
        if (res.ok) connectLiveTransport(res.isLocal);
      });
    });

    window.addEventListener("beforeunload", () => {
      if (eventSource) eventSource.close();
      if (staticPollTimer) window.clearInterval(staticPollTimer);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    applyStaticUiStrings();
    bindEvents();
    void fetchStatusData({ silent: false }).then((res) => {
      connectLiveTransport(res.ok && res.isLocal);
    });
  });
})();
