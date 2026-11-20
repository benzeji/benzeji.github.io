import { supabaseUrl, supabasePublishableKey } from "./analytics-config.js";

export const analyticsConfigured = Boolean(supabaseUrl && supabasePublishableKey);

export async function analyticsRequest(path, body, accessToken, options = {}) {
  const headers = { apikey: supabasePublishableKey, "Content-Type": "application/json" };
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;

  const response = await fetch(`${supabaseUrl}${path}`, {
    ...options,
    method: "POST",
    headers,
    credentials: "omit",
    cache: "no-store",
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    throw Object.assign(new Error("Analytics request failed"), { status: response.status });
  }
  return response.status === 204 ? null : response.json();
}
