(() => {
  "use strict";

  const LOCALE_STORAGE_KEY = "benzeji-games-locale";
  const PUBLIC_STATUS_BASE = "https://benzejigames.xyz/status/";
  const STATIC_POLL_MS = 120000;
  const CHECKLIST_PREVIEW_LIMIT = 6;

  const UI_STRINGS = {
    ru: {
      pageTitle: "Project Zarya — Статус разработки | Benzeji Games",
      skipToContent: "Перейти к содержимому",
      nav: { current: "Сейчас", systems: "Системы", releases: "Версии" },
      header: { obsWidget: "OBS Виджет", localLive: "Local Live" },
      hero: {
        eyebrow: "ЖИВОЙ ТРЕКЕР РАЗРАБОТКИ",
        description:
          "Прозрачный статус разработки постапокалиптического выживания в открытом мире: что уже работает в билде, над чем идёт работа прямо сейчас и что запланировано дальше.",
        versionLabel: "ТЕКУЩИЙ БИЛД → СПРИНТ",
        activeSprint: "Активный спринт",
        steamWishlist: "Страница в Steam",
        addObs: "Добавить в OBS",
        overallLabel: "Общий прогресс разработки",
        loading: "Загрузка данных…",
        updatedPrefix: "Обновлено",
        liveConnected: "Live (SSE)",
        dirtyChanges: "Изменений в спринте",
        lastCommit: "Последний коммит",
        systemsBreakdown: "{done} готово · {wip} в работе · {planned} в планах (всего {total})",
        overallMeta: "Взвешенная готовность по {total} игровым системам",
      },
      metrics: {
        vehicles: "Транспорт",
        vehiclesSub: "управляемых машин",
        items: "Предметы",
        itemsSub: "ассетов в базе",
        systems: "Системы",
        systemsSub: "+{wip} в активной работе",
        tests: "EditMode тесты",
        testsSub: "автотестов в Unity",
        docs: "Документация",
        docsSub: "спецификаций систем",
      },
      status: {
        done: "Сделано",
        in_progress: "В работе",
        planned: "В планах",
      },
      categories: {
        core: "Ядро",
        gameplay: "Геймплей",
        world: "Мир",
        content: "Контент",
        multiplayer: "Кооп",
      },
      sources: {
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
        activeAreas: "Недавно затронутые модули:",
        emptyInProgress: "Активных задач в работе пока нет.",
        emptyUpNext: "Очередь ближайших задач пуста.",
        emptyDone: "Пока нет недавно завершённых задач.",
        focusProgress: "Готовность фокуса",
        defaultFocusLabel: "Сейчас на стриме",
      },
      systems: {
        eyebrow: "АРХИТЕКТУРА И ДОРОЖНАЯ КАРТА",
        title: "Что сделано по игре",
        subtitle: "Подробный статус всех ключевых игровых механик, мира, транспорта и сетевых модулей.",
        showAll: "Показать все ({count})",
        showLess: "Свернуть",
        updated: "Обн.",
        emptyFilter: "В этой категории пока нет систем.",
      },
      filters: {
        all: "Все",
        done: "Сделано",
        in_progress: "В работе",
        planned: "В планах",
      },
      releases: {
        eyebrow: "ЖУРНАЛ БИЛДОВ",
        title: "История версий",
        subtitle: "Недавние сборки Project Zarya и ключевые изменения каждого этапа.",
        inProgressBadge: "В разработке",
        releasedBadge: "Сборка готова",
      },
      obs: {
        eyebrow: "BROWSER SOURCE ДЛЯ СТРИМОВ",
        title: "Виджет для стрима в OBS",
        subtitle:
          "Прозрачный оверлей прогресса для OBS Studio. Выберите формат, скопируйте ссылку и добавьте как Browser Source.",
        layoutLabel: "Макет виджета",
        layoutCard: "Карточка",
        layoutBar: "Нижняя полоса",
        layoutSidebar: "Боковая панель",
        langLabel: "Язык оверлея",
        bgLabel: "Фон",
        bgGlass: "Стекло",
        bgSolid: "Плотный",
        bgMinimal: "Минимал",
        rotateLabel: "Ротация вкладок",
        rot10: "10 сек",
        rot15: "15 сек",
        rotOff: "Выкл",
        sourceHostLabel: "Источник URL для копирования",
        hostLocal: "Локальный (Live SSE)",
        hostPublic: "Сайт benzejigames.xyz",
        urlLabel: "Ссылка для OBS Browser Source",
        copyUrl: "Копировать URL",
        openTab: "Открыть отдельно",
        previewTitle: "Живой предпросмотр оверлея",
        dimensionsHint: "Рекомендуемый размер в OBS Browser Source: {w} × {h} px (прозрачный фон встроен).",
        shorthandHtml: "Также работает короткая ссылка: <code>{url}</code>",
        copied: "Ссылка для OBS скопирована",
        copyFailed: "Не удалось скопировать ссылку — выделите поле вручную",
      },
      error: {
        title: "Не удалось загрузить данные о статусе",
        detail: "Проверьте подключение или попробуйте обновить страницу.",
        retry: "Повторить",
      },
      toastLiveUpdate: "Статус обновлён в реальном времени",
      footerCopy: "© Benzeji Games {year} · Project Zarya",
    },
    en: {
      pageTitle: "Project Zarya — Development Status | Benzeji Games",
      skipToContent: "Skip to content",
      nav: { current: "Current", systems: "Systems", releases: "Releases" },
      header: { obsWidget: "OBS Widget", localLive: "Local Live" },
      hero: {
        eyebrow: "LIVE DEVELOPMENT TRACKER",
        description:
          "Transparent development progress for the post-apocalyptic open-world survival game: what already works in the build, what is actively in progress, and what comes next.",
        versionLabel: "CURRENT BUILD → SPRINT",
        activeSprint: "Active Sprint",
        steamWishlist: "Steam Page",
        addObs: "Add to OBS",
        overallLabel: "Overall Development Progress",
        loading: "Loading status…",
        updatedPrefix: "Updated",
        liveConnected: "Live (SSE)",
        dirtyChanges: "Sprint changes",
        lastCommit: "Last commit",
        systemsBreakdown: "{done} done · {wip} in progress · {planned} planned ({total} total)",
        overallMeta: "Weighted completion across {total} core game systems",
      },
      metrics: {
        vehicles: "Vehicles",
        vehiclesSub: "drivable cars",
        items: "Items",
        itemsSub: "database assets",
        systems: "Systems",
        systemsSub: "+{wip} in progress",
        tests: "EditMode Tests",
        testsSub: "Unity test suites",
        docs: "Docs",
        docsSub: "system specs",
      },
      status: {
        done: "Done",
        in_progress: "In Progress",
        planned: "Planned",
      },
      categories: {
        core: "Core",
        gameplay: "Gameplay",
        world: "World",
        content: "Content",
        multiplayer: "Co-op",
      },
      sources: {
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
        activeAreas: "Recently touched modules:",
        emptyInProgress: "No active in-progress tasks right now.",
        emptyUpNext: "No queued tasks right now.",
        emptyDone: "No recently completed tasks yet.",
        focusProgress: "Focus progress",
        defaultFocusLabel: "Live on Stream",
      },
      systems: {
        eyebrow: "ARCHITECTURE & ROADMAP",
        title: "Implemented & Planned Systems",
        subtitle: "Detailed completion status across core gameplay mechanics, world building, vehicles, and multiplayer.",
        showAll: "Show all ({count})",
        showLess: "Show less",
        updated: "Upd.",
        emptyFilter: "No systems match this filter.",
      },
      filters: {
        all: "All",
        done: "Done",
        in_progress: "In Progress",
        planned: "Planned",
      },
      releases: {
        eyebrow: "BUILD LOG",
        title: "Release History",
        subtitle: "Recent Project Zarya milestones and key additions per build.",
        inProgressBadge: "In Progress",
        releasedBadge: "Released",
      },
      obs: {
        eyebrow: "STREAM BROWSER SOURCE",
        title: "OBS Stream Widget",
        subtitle:
          "Transparent live progress overlay for OBS Studio. Pick a layout, copy the URL, and add it as a Browser Source.",
        layoutLabel: "Widget Layout",
        layoutCard: "Card",
        layoutBar: "Bottom Bar",
        layoutSidebar: "Sidebar",
        langLabel: "Overlay Language",
        bgLabel: "Background",
        bgGlass: "Glass",
        bgSolid: "Solid",
        bgMinimal: "Minimal",
        rotateLabel: "Auto-Rotate",
        rot10: "10s",
        rot15: "15s",
        rotOff: "Off",
        sourceHostLabel: "Copy URL Target",
        hostLocal: "Local (Live SSE)",
        hostPublic: "benzejigames.xyz",
        urlLabel: "OBS Browser Source URL",
        copyUrl: "Copy URL",
        openTab: "Open Standalone",
        previewTitle: "Live Overlay Preview",
        dimensionsHint: "Recommended OBS Browser Source size: {w} × {h} px (transparent background built-in).",
        shorthandHtml: "Shorthand redirect also works: <code>{url}</code>",
        copied: "OBS URL copied to clipboard",
        copyFailed: "Could not copy automatically — select the field manually",
      },
      error: {
        title: "Could not load development status",
        detail: "Check your connection or try refreshing.",
        retry: "Retry",
      },
      toastLiveUpdate: "Status updated live",
      footerCopy: "© Benzeji Games {year} · Project Zarya",
    },
  };

  const OBS_PRESETS = {
    card: { width: 420, height: 430 },
    bar: { width: 1220, height: 80 },
    sidebar: { width: 370, height: 660 },
  };

  const ITEM_CATEGORY_LABELS = {
    ru: {
      Food: "Еда",
      Components: "Компоненты",
      VehicleParts: "Запчасти",
      Medicine: "Медицина",
      Resources: "Ресурсы",
      Electrical: "Электрика",
      Weapons: "Оружие",
      Ammunition: "Патроны",
      Clothing: "Одежда",
      Tools: "Инструменты",
      Construction: "Стройка",
      Base: "База",
    },
    en: {
      VehicleParts: "Vehicle Parts",
    },
  };

  const isLoopbackHost =
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1" ||
    window.location.hostname === "::1" ||
    window.location.hostname === "[::1]";

  const state = {
    lang: resolveInitialLang(),
    data: null,
    lastDataSignature: "",
    filter: "all",
    expandedSystems: new Set(),
    isLocalLiveServer: false,
    sseConnected: false,
    lastFetchAt: 0,
    obsHostUserSelected: false,
    obs: {
      layout: "card",
      lang: resolveInitialLang(),
      bg: "glass",
      rotate: "10",
      host: "public",
    },
    lastIframeSrc: "",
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

    document.querySelectorAll(".lang-btn[data-lang]").forEach((btn) => {
      const active = btn.getAttribute("data-lang") === state.lang;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    const footerCopy = document.getElementById("footer-copy");
    if (footerCopy) {
      footerCopy.textContent = ui("footerCopy", { year: new Date().getFullYear() });
    }
  }

  function renderHero(data) {
    const project = data.project || {};
    const metrics = data.metrics || {};
    const systems = Array.isArray(data.systems) ? data.systems : [];

    const phaseEl = document.getElementById("hero-phase");
    if (phaseEl) phaseEl.textContent = tText(project.phase) || "—";

    const engineEl = document.getElementById("hero-engine");
    if (engineEl) {
      const engineText = tText(project.engine);
      engineEl.textContent = engineText;
      engineEl.hidden = !engineText;
    }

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

    const verCur = document.getElementById("hero-version-current");
    const verNext = document.getElementById("hero-version-next");
    if (verCur) verCur.textContent = project.version ? `v${String(project.version).replace(/^v/i, "")}` : "—";
    if (verNext) {
      const next = project.nextVersion ? `v${String(project.nextVersion).replace(/^v/i, "")}` : "";
      verNext.textContent = next;
      verNext.hidden = !next;
      const arrow = verNext.previousElementSibling;
      if (arrow) arrow.hidden = !next;
    }

    const activityEl = document.getElementById("hero-activity-note");
    if (activityEl) {
      const parts = [];
      if (project.lastCommitDate) {
        parts.push(`${ui("hero.lastCommit")}: ${formatDateOnly(project.lastCommitDate)}`);
      }
      const dirty = Number(project.dirtyFilesCount || 0);
      if (dirty > 0) {
        const formattedDirty = dirty.toLocaleString(state.lang === "ru" ? "ru-RU" : "en-US");
        parts.push(`${ui("hero.dirtyChanges")}: ${formattedDirty}`);
      }
      activityEl.textContent = parts.join(" · ") || "—";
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
    const plannedCount = Number.isFinite(metrics.systemsPlanned)
      ? metrics.systemsPlanned
      : systems.filter((s) => s.status === "planned").length;
    const totalCount = Number.isFinite(metrics.systemsTotal) ? metrics.systemsTotal : systems.length;

    const breakdownEl = document.getElementById("hero-systems-breakdown");
    if (breakdownEl) {
      breakdownEl.textContent = ui("hero.systemsBreakdown", {
        done: doneCount,
        wip: wipCount,
        planned: plannedCount,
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

    let itemSub = ui("metrics.itemsSub");
    if (metrics.itemsByCategory && typeof metrics.itemsByCategory === "object") {
      const catLabels = ITEM_CATEGORY_LABELS[state.lang] || {};
      const topCats = Object.entries(metrics.itemsByCategory)
        .filter(([, count]) => Number(count) > 0)
        .sort((a, b) => Number(b[1]) - Number(a[1]))
        .slice(0, 3)
        .map(([name, count]) => `${catLabels[name] || name}: ${count}`);
      if (topCats.length) itemSub = topCats.join(" · ");
    }

    const cards = [
      {
        label: ui("metrics.vehicles"),
        value: Number(metrics.vehicles ?? 0),
        sub: ui("metrics.vehiclesSub"),
      },
      {
        label: ui("metrics.items"),
        value: Number(metrics.items ?? 0),
        sub: itemSub,
      },
      {
        label: ui("metrics.systems"),
        value: `${doneCount}/${totalCount}`,
        sub: ui("metrics.systemsSub", { wip: wipCount }),
      },
      {
        label: ui("metrics.tests"),
        value: Number(metrics.tests ?? 0),
        sub: ui("metrics.testsSub"),
      },
      {
        label: ui("metrics.docs"),
        value: Number(metrics.docs ?? 0),
        sub: ui("metrics.docsSub"),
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
      sprintTitleEl.textContent = tText(cw.sprintTitle) || "";
      sprintTitleEl.hidden = !sprintTitleEl.textContent;
    }

    const focusSlot = document.getElementById("stream-focus-slot");
    if (focusSlot) {
      if (focus && focus.active && tText(focus.title)) {
        const focusPct = clampPercent(focus.progress);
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
              <div class="stream-focus-progress-box">
                <div class="stream-focus-progress-head">
                  <span>${escapeHtml(ui("current.focusProgress"))}</span>
                  <strong>${focusPct}%</strong>
                </div>
                <div class="progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${focusPct}">
                  <span class="progress-fill" style="width: ${focusPct}%"></span>
                </div>
              </div>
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

    renderTaskList("in-progress-list", inProgress, "wip", ui("current.emptyInProgress"));
    renderTaskList("up-next-list", upNext, "next", ui("current.emptyUpNext"));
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
            const changed = Number(area.filesChanged || 0);
            return `
              <span class="area-chip">
                <span>${escapeHtml(label)}</span>
                ${changed > 0 ? `<span class="area-chip-count">+${changed}</span>` : ""}
              </span>
            `;
          })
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
    const systems = Array.isArray(data.systems) ? data.systems : [];
    const counts = {
      all: systems.length,
      done: systems.filter((s) => s.status === "done").length,
      in_progress: systems.filter((s) => s.status === "in_progress").length,
      planned: systems.filter((s) => s.status === "planned").length,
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
    if (!grid) return;

    if (!filtered.length) {
      grid.innerHTML = `<p class="task-empty">${escapeHtml(ui("systems.emptyFilter"))}</p>`;
      return;
    }

    grid.innerHTML = filtered
      .map((sys) => {
        const id = String(sys.id || tText(sys.title));
        const status = ["done", "in_progress", "planned"].includes(sys.status) ? sys.status : "planned";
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
  }

  function renderReleases(data) {
    const timeline = document.getElementById("releases-timeline");
    if (!timeline) return;

    const releases = Array.isArray(data.releases) ? data.releases : [];
    if (!releases.length) {
      timeline.innerHTML = "";
      return;
    }

    timeline.innerHTML = releases
      .map((rel) => {
        const isWip = rel.status === "in_progress";
        const badgeText = isWip ? ui("releases.inProgressBadge") : ui("releases.releasedBadge");
        const badgeClass = isWip ? "status-badge-in_progress" : "status-badge-done";
        const versionStr = rel.version ? `v${String(rel.version).replace(/^v/i, "")}` : "";
        const dateStr = rel.date ? formatDateOnly(rel.date) : "";
        const highlights = Array.isArray(rel.highlights) ? rel.highlights.map((h) => tText(h)).filter(Boolean) : [];

        return `
          <li class="timeline-item ${isWip ? "is-wip" : ""}">
            <div class="timeline-head">
              <span class="release-version">${escapeHtml(versionStr)}</span>
              <span class="status-badge ${badgeClass}">${escapeHtml(badgeText)}</span>
              ${dateStr ? `<span class="release-date">${escapeHtml(dateStr)}</span>` : ""}
            </div>
            ${tText(rel.title) ? `<h3 class="release-title">${escapeHtml(tText(rel.title))}</h3>` : ""}
            ${
              highlights.length
                ? `<ul class="release-highlights">${highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join("")}</ul>`
                : ""
            }
          </li>
        `;
      })
      .join("");
  }

  function buildObsQuery(extra = {}) {
    const params = new URLSearchParams();
    Object.entries(extra).forEach(([k, v]) => params.set(k, v));
    params.set("layout", state.obs.layout);
    params.set("lang", state.obs.lang);
    params.set("bg", state.obs.bg);
    params.set("rotate", state.obs.rotate);
    return params.toString();
  }

  function getObsBaseUrl() {
    if (state.isLocalLiveServer && state.obs.host === "local") {
      return new URL("./", window.location.href).href;
    }
    if (state.obs.host === "public" && isLoopbackHost) {
      return state.data?.project?.statusUrl || PUBLIC_STATUS_BASE;
    }
    if (window.location.protocol.startsWith("http")) {
      return new URL("./", window.location.href).href;
    }
    return state.data?.project?.statusUrl || PUBLIC_STATUS_BASE;
  }

  function renderObsWidgetControls(forceReloadIframe = false) {
    const syncActive = (selector, attr, value) => {
      document.querySelectorAll(selector).forEach((btn) => {
        btn.classList.toggle("is-active", btn.getAttribute(attr) === value);
      });
    };

    syncActive("[data-obs-layout]", "data-obs-layout", state.obs.layout);
    syncActive("[data-obs-lang]", "data-obs-lang", state.obs.lang);
    syncActive("[data-obs-bg]", "data-obs-bg", state.obs.bg);
    syncActive("[data-obs-rotate]", "data-obs-rotate", state.obs.rotate);
    syncActive("[data-obs-host]", "data-obs-host", state.obs.host);

    const hostWrap = document.getElementById("obs-host-toggle-wrap");
    if (hostWrap) hostWrap.hidden = !state.isLocalLiveServer;

    const query = buildObsQuery();
    const baseUrl = getObsBaseUrl().replace(/\/?$/, "/");
    const fullObsUrl = `${baseUrl}obs.html?${query}`;
    const shorthandUrl = `${baseUrl}?${buildObsQuery({ mode: "obs" })}`;
    const relativePreviewSrc = `./obs.html?${query}`;

    const urlInput = document.getElementById("obs-url-output");
    if (urlInput) urlInput.value = fullObsUrl;

    const openLink = document.getElementById("obs-open-link");
    if (openLink) openLink.href = relativePreviewSrc;

    const preset = OBS_PRESETS[state.obs.layout] || OBS_PRESETS.card;
    const dimHint = document.getElementById("obs-dimensions-hint");
    if (dimHint) {
      dimHint.textContent = ui("obs.dimensionsHint", { w: preset.width, h: preset.height });
    }

    const stageLabel = document.getElementById("obs-stage-label");
    if (stageLabel) {
      stageLabel.textContent = `${preset.width} × ${preset.height} px`;
    }

    const shorthandEl = document.getElementById("obs-shorthand-hint");
    if (shorthandEl) {
      shorthandEl.innerHTML = ui("obs.shorthandHtml", { url: escapeHtml(shorthandUrl) });
    }

    const iframe = document.getElementById("obs-preview-iframe");
    if (iframe && (forceReloadIframe || state.lastIframeSrc !== relativePreviewSrc)) {
      state.lastIframeSrc = relativePreviewSrc;
      iframe.src = relativePreviewSrc;
    }

    scaleObsPreview();
  }

  function scaleObsPreview() {
    const stage = document.getElementById("obs-stage");
    const wrap = document.getElementById("obs-preview-frame-wrap");
    const iframe = document.getElementById("obs-preview-iframe");
    if (!stage || !wrap || !iframe) return;

    const preset = OBS_PRESETS[state.obs.layout] || OBS_PRESETS.card;
    const style = window.getComputedStyle(stage);
    const padX = (parseFloat(style.paddingLeft) || 0) + (parseFloat(style.paddingRight) || 0);
    const availableW = Math.max(220, stage.clientWidth - padX);
    const maxPreviewH = state.obs.layout === "sidebar" ? 560 : 420;
    const scale = Math.min(1, availableW / preset.width, maxPreviewH / preset.height);

    iframe.style.width = `${preset.width}px`;
    iframe.style.height = `${preset.height}px`;
    iframe.style.transform = `scale(${scale})`;

    wrap.style.width = `${Math.ceil(preset.width * scale)}px`;
    wrap.style.height = `${Math.ceil(preset.height * scale)}px`;
  }

  function renderAll() {
    applyStaticUiStrings();
    if (state.data) {
      renderHero(state.data);
      renderCurrentWork(state.data);
      renderSystems(state.data);
      renderReleases(state.data);
    }
    renderObsWidgetControls(false);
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
      if (isLocal && !state.obsHostUserSelected) {
        state.obs.host = "local";
      } else if (!isLocal) {
        state.obs.host = "public";
      }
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
    state.obs.lang = nextLang;
    saveLang(nextLang);
    hideToast();
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("lang", nextLang);
      window.history.replaceState({}, "", `${url.pathname}${url.search}${url.hash}`);
    } catch {}
    renderAll();
  }

  async function copyObsUrl() {
    const input = document.getElementById("obs-url-output");
    if (!input) return;
    const text = input.value;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        input.focus();
        input.select();
        document.execCommand("copy");
      }
      showToast(ui("obs.copied"));
    } catch {
      input.focus();
      input.select();
      showToast(ui("obs.copyFailed"));
    }
  }

  function bindEvents() {
    document.querySelectorAll(".lang-btn[data-lang]").forEach((btn) => {
      btn.addEventListener("click", () => setLanguage(btn.getAttribute("data-lang")));
    });

    const filters = document.getElementById("systems-filters");
    filters?.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-filter]");
      if (!btn) return;
      state.filter = btn.getAttribute("data-filter") || "all";
      if (state.data) renderSystems(state.data);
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

    const obsBuilder = document.querySelector(".obs-controls-panel");
    obsBuilder?.addEventListener("click", (event) => {
      const layoutBtn = event.target.closest("[data-obs-layout]");
      if (layoutBtn) {
        state.obs.layout = layoutBtn.getAttribute("data-obs-layout") || "card";
        renderObsWidgetControls(false);
        return;
      }
      const langBtn = event.target.closest("[data-obs-lang]");
      if (langBtn) {
        state.obs.lang = langBtn.getAttribute("data-obs-lang") || "ru";
        renderObsWidgetControls(false);
        return;
      }
      const bgBtn = event.target.closest("[data-obs-bg]");
      if (bgBtn) {
        state.obs.bg = bgBtn.getAttribute("data-obs-bg") || "glass";
        renderObsWidgetControls(false);
        return;
      }
      const rotBtn = event.target.closest("[data-obs-rotate]");
      if (rotBtn) {
        state.obs.rotate = rotBtn.getAttribute("data-obs-rotate") || "10";
        renderObsWidgetControls(false);
        return;
      }
      const hostBtn = event.target.closest("[data-obs-host]");
      if (hostBtn) {
        state.obsHostUserSelected = true;
        state.obs.host = hostBtn.getAttribute("data-obs-host") || "public";
        renderObsWidgetControls(false);
      }
    });

    document.getElementById("obs-copy-btn")?.addEventListener("click", () => {
      void copyObsUrl();
    });

    document.getElementById("retry-btn")?.addEventListener("click", () => {
      void fetchStatusData({ silent: false }).then((res) => {
        if (res.ok) connectLiveTransport(res.isLocal);
      });
    });

    const stage = document.getElementById("obs-stage");
    if (stage && typeof window.ResizeObserver === "function") {
      new window.ResizeObserver(() => scaleObsPreview()).observe(stage);
    } else {
      window.addEventListener("resize", scaleObsPreview);
    }

    window.addEventListener("beforeunload", () => {
      if (eventSource) eventSource.close();
      if (staticPollTimer) window.clearInterval(staticPollTimer);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    applyStaticUiStrings();
    bindEvents();
    renderObsWidgetControls(true);
    void fetchStatusData({ silent: false }).then((res) => {
      connectLiveTransport(res.ok && res.isLocal);
    });
  });
})();
