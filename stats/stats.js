import { analyticsConfigured, analyticsRequest } from "/analytics-api.js";

const emailForm = document.querySelector("#stats-email");
const report = document.querySelector("#stats-report");
const status = document.querySelector("#stats-status");
const period = document.querySelector("#stats-period");
const pages = document.querySelector("#stats-pages");
const visitors = document.querySelector("#stats-visitors");
const views = document.querySelector("#stats-views");
const emailInput = document.querySelector("#email");
const number = new Intl.NumberFormat("ru");
const verifierKey = "benzeji-stats-verifier";
const sessionKey = "benzeji-stats-session";
let accessToken;
let activeReport;
let sessionTimeout;

function showLogin(message = "Войди, чтобы открыть статистику.") {
  activeReport?.abort();
  clearTimeout(sessionTimeout);
  accessToken = undefined;
  sessionStorage.removeItem(sessionKey);
  visitors.textContent = "";
  views.textContent = "";
  pages.replaceChildren();
  report.hidden = true;
  emailForm.hidden = false;
  status.textContent = message;
  emailInput.focus();
}

async function loadReport() {
  activeReport?.abort();
  const request = new AbortController();
  activeReport = request;
  status.textContent = "Загрузка статистики…";
  visitors.textContent = "";
  views.textContent = "";
  pages.replaceChildren();

  try {
    const result = await analyticsRequest("/rest/v1/rpc/get_site_stats", {
      period_days: Number(period.value),
    }, accessToken, { signal: request.signal });
    if (request.signal.aborted) return;
    visitors.textContent = number.format(result.visitors);
    views.textContent = number.format(result.views);
    for (const page of result.pages) {
      const row = pages.insertRow();
      row.insertCell().textContent = page.path;
      row.insertCell().textContent = number.format(page.views);
    }
    report.hidden = false;
    status.textContent = result.pages.length ? "" : "За этот период просмотров пока нет.";
  } catch (error) {
    if (request.signal.aborted) return;
    if (error.status === 401 || error.status === 403) {
      showLogin("Отчёт доступен только владельцу сайта. Войди снова.");
    } else {
      status.textContent = "Не удалось загрузить отчёт. Попробуй ещё раз.";
      report.hidden = false;
    }
  }
}

function base64Url(bytes) {
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function sendLoginLink(event) {
  event.preventDefault();
  const button = emailForm.querySelector("button");
  if (button.disabled) return;
  button.disabled = true;
  try {
    const verifier = base64Url(crypto.getRandomValues(new Uint8Array(32)));
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
    await analyticsRequest("/auth/v1/otp", {
      email: emailInput.value.trim(),
      create_user: false,
      code_challenge: base64Url(new Uint8Array(digest)),
      code_challenge_method: "s256",
    });
    localStorage.setItem(verifierKey, verifier);
    status.textContent = "Открой ссылку из письма в этом же браузере.";
  } catch {
    status.textContent = "Не удалось отправить ссылку. Проверь адрес и попробуй позже.";
  } finally {
    button.disabled = false;
  }
}

function startSession(token, expiresAt) {
  accessToken = token;
  emailForm.hidden = true;
  sessionTimeout = setTimeout(() => showLogin("Сессия закончилась. Войди снова."), expiresAt - Date.now());
  void loadReport();
}

async function initLogin() {
  const params = new URLSearchParams(location.search);
  const code = params.get("code");
  const hash = new URLSearchParams(location.hash.slice(1));
  if (code || location.hash || params.has("error")) history.replaceState(null, "", location.pathname);

  if (code) {
    try {
      const verifier = localStorage.getItem(verifierKey);
      if (!verifier) throw new Error("Missing code verifier");
      const session = await analyticsRequest("/auth/v1/token?grant_type=pkce", {
        auth_code: code,
        code_verifier: verifier,
      });
      localStorage.removeItem(verifierKey);
      const expiresAt = Date.now() + session.expires_in * 1000;
      sessionStorage.setItem(sessionKey, JSON.stringify({ token: session.access_token, expiresAt }));
      startSession(session.access_token, expiresAt);
    } catch {
      showLogin("Ссылка недействительна или открыта в другом браузере. Запроси новую.");
    }
    return;
  }

  const stored = JSON.parse(sessionStorage.getItem(sessionKey));
  if (stored?.token && stored.expiresAt > Date.now()) {
    startSession(stored.token, stored.expiresAt);
  } else if (hash.get("type") === "invite" && hash.has("access_token")) {
    showLogin("Почта подтверждена. Запроси ссылку для входа.");
  } else {
    showLogin();
  }
}

if (!analyticsConfigured) {
  status.textContent = "Статистика ещё не подключена.";
} else {
  emailForm.addEventListener("submit", sendLoginLink);
  void initLogin().catch(() => {
    status.textContent = "Для входа в Stats разреши хранение данных сайта в браузере.";
  });
  document.querySelector("#stats-logout").addEventListener("click", () => {
    const token = accessToken;
    showLogin();
    void analyticsRequest("/auth/v1/logout?scope=local", {}, token).catch(() => {});
  });
  period.addEventListener("change", loadReport);
}
