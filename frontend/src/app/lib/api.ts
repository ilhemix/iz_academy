type RequestMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

interface ApiOptions {
  method?: RequestMethod;
  token?: string | null;
  body?: unknown;
  isFormData?: boolean;
}

const configuredUrl = (import.meta.env.VITE_API_URL || "").trim();
const fallbackUrls = [
  "http://localhost:6061/api/v1",
  "http://127.0.0.1:6061/api/v1",
  "http://localhost:6060/api/v1",
  "http://127.0.0.1:6060/api/v1",
  "http://localhost:5055/api/v1",
  "http://127.0.0.1:5055/api/v1",
  "http://localhost:5001/api/v1",
  "http://127.0.0.1:5001/api/v1"
];

const API_CANDIDATES = [configuredUrl, ...fallbackUrls].filter(Boolean);
let activeApiBase = API_CANDIDATES[0] || "http://localhost:6060/api/v1";
let csrfTokenCache: string | null = null;

function isSafeMethod(method: string) {
  return method === "GET" || method === "HEAD" || method === "OPTIONS";
}

async function tryFetch(url: string, init: RequestInit) {
  try {
    const response = await fetch(url, init);
    return { ok: true as const, response };
  } catch {
    return { ok: false as const, response: null };
  }
}

async function discoverApiBase() {
  for (const base of API_CANDIDATES) {
    const probe = await tryFetch(`${base}/health`, { method: "GET", credentials: "include" });
    if (probe.ok && probe.response && probe.response.ok) {
      activeApiBase = base;
      csrfTokenCache = null;
      return base;
    }
  }

  throw new Error(
    "Backend inaccessible. Demarre backend avec `npm run dev` et verifie le port (.env)."
  );
}

async function getCsrfToken(method: string) {
  if (isSafeMethod(method)) return null;
  if (csrfTokenCache) return csrfTokenCache;

  const base = await discoverApiBase();
  const csrfRes = await tryFetch(`${base}/csrf-token`, {
    method: "GET",
    credentials: "include"
  });

  if (!csrfRes.ok || !csrfRes.response || !csrfRes.response.ok) {
    throw new Error("Impossible de recuperer le token CSRF.");
  }

  const data = await csrfRes.response.json().catch(() => ({}));
  csrfTokenCache = data?.csrfToken || null;
  return csrfTokenCache;
}

export async function apiRequest<T = unknown>(path: string, options: ApiOptions = {}) {
  const method = options.method || "GET";
  const headers: Record<string, string> = {};

  if (options.token) headers.Authorization = `Bearer ${options.token}`;
  if (!options.isFormData) headers["Content-Type"] = "application/json";

  const csrfToken = await getCsrfToken(method);
  if (csrfToken) headers["CSRF-Token"] = csrfToken;

  const base = await discoverApiBase();
  const requestBody = options.body
    ? options.isFormData
      ? (options.body as BodyInit)
      : JSON.stringify(options.body)
    : undefined;

  const result = await tryFetch(`${base}${path}`, {
    method,
    credentials: "include",
    headers,
    body: requestBody
  });

  if (!result.ok || !result.response) {
    throw new Error(
      "Impossible de contacter le serveur API. Verifie que backend et frontend tournent."
    );
  }

  const data = await result.response.json().catch(() => ({}));
  if (!result.response.ok) {
    const validationMessage =
      Array.isArray(data?.errors) && data.errors.length > 0 ? data.errors[0]?.msg : null;
    const message = validationMessage || data?.message || "Request failed";
    throw new Error(message);
  }

  return data as T;
}

