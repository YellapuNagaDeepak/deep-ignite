// In production the backend serves this site, so the API is on the same origin
export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ??
  (process.env.NODE_ENV === "development" ? "http://localhost:8000" : "");

const TOKEN_KEY = "iron_log_token";

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token: string) =>
  localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

export interface UserProfile {
  username: string;
  email: string;
  weight_kg: number | null;
  height_cm: number | null;
  fitness_goals: string | null;
  dietary_preferences: string | null;
}

export const errorMessage = (err: unknown) =>
  err instanceof Error ? err.message : "Something went wrong.";

// FastAPI sends `detail` as a string, or as a list for validation errors
function readDetail(data: unknown): string | null {
  const detail = (data as { detail?: unknown } | null)?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    return detail
      .map((d: { loc?: (string | number)[]; msg?: string }) => {
        const field = String(d.loc?.at(-1) ?? "").replace(/_/g, " ");
        return `${field}: ${d.msg ?? "invalid value"}`;
      })
      .join(". ");
  }
  return null;
}

interface ApiOptions {
  method?: string;
  json?: unknown;
  form?: Record<string, string>;
}

/**
 * Calls the backend with the saved token. Throws an Error with a readable
 * message on failure. An expired session goes back to the login page.
 */
export async function api<T>(
  path: string,
  { method = "GET", json, form }: ApiOptions = {}
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (json !== undefined) headers["Content-Type"] = "application/json";

  let response: Response;
  try {
    response = await fetch(`${API_URL}/api${path}`, {
      method,
      headers,
      body: form
        ? new URLSearchParams(form)
        : json !== undefined
          ? JSON.stringify(json)
          : undefined,
    });
  } catch {
    throw new Error("Can't reach the server. Make sure the backend is running.");
  }

  if (response.status === 401 && token) {
    clearToken();
    window.location.assign("/login");
    throw new Error("Your session has expired. Please log in again.");
  }

  const data =
    response.status === 204 ? null : await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      readDetail(data) ?? `Request failed (${response.status}).`
    );
  }
  return data as T;
}
