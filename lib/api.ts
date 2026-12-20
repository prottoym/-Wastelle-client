import { authClient } from "@/lib/auth-client";

/**
 * Base URL of your Express backend, e.g. http://localhost:5000/api
 * Set NEXT_PUBLIC_API_URL in your own .env file.
 */
export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api";

export class ApiError extends Error {
  status: number;
  details?: unknown;
  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

let cachedToken: { value: string; exp: number } | null = null;

/** Gets a short-lived JWT from Better Auth (cached until shortly before expiry). */
export async function getToken(force = false): Promise<string | null> {
  const now = Date.now();
  if (!force && cachedToken && cachedToken.exp > now + 30_000) return cachedToken.value;
  try {
    const res = await authClient.token();
    const token = res.data?.token;
    if (!token) return null;
    let exp = now + 10 * 60_000;
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      if (payload.exp) exp = payload.exp * 1000;
    } catch {
      /* keep default expiry */
    }
    cachedToken = { value: token, exp };
    return token;
  } catch {
    return null;
  }
}

export function clearToken() {
  cachedToken = null;
}

type Query = Record<string, string | number | boolean | undefined | null>;

interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  query?: Query;
  /** Set false for public endpoints (no Authorization header). */
  auth?: boolean;
  signal?: AbortSignal;
}

function buildUrl(path: string, query?: Query) {
  const url = new URL(`${API_URL.replace(/\/$/, "")}${path}`);
  if (query) {
    for (const [k, v] of Object.entries(query)) {
      if (v !== undefined && v !== null && v !== "" && v !== "all") {
        url.searchParams.set(k, String(v));
      }
    }
  }
  return url.toString();
}

/**
 * Calls the Express API. Expected response shape: `{ success, message?, data }`.
 * Returns `data` (or the raw JSON if there is no `data` key).
 */
export async function api<T = unknown>(path: string, opts: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, query, auth = true, signal } = opts;
  const headers: Record<string, string> = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";

  if (auth) {
    const token = await getToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }

  let res: Response;
  try {
    res = await fetch(buildUrl(path, query), {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch {
    throw new ApiError("Cannot reach the server. Please check your connection.", 0);
  }

  // Token may have expired: retry once with a fresh one.
  if (res.status === 401 && auth) {
    const fresh = await getToken(true);
    if (fresh) {
      headers["Authorization"] = `Bearer ${fresh}`;
      res = await fetch(buildUrl(path, query), {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
        signal,
      });
    }
  }

  let json: unknown = null;
  try {
    json = await res.json();
  } catch {
    /* empty body */
  }

  if (!res.ok) {
    const j = json as { message?: string; errors?: unknown } | null;
    throw new ApiError(j?.message ?? `Request failed (${res.status})`, res.status, j?.errors);
  }

  const j = json as { data?: T } | null;
  return (j && typeof j === "object" && "data" in j ? j.data : json) as T;
}

/** Uploads an image to the Express backend, which stores it on Cloudinary. */
export async function uploadImage(file: File): Promise<string> {
  const token = await getToken();
  const form = new FormData();
  form.append("image", file);
  const res = await fetch(buildUrl("/uploads/image"), {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    body: form,
  });
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(json?.message ?? "Image upload failed", res.status);
  return (json?.data?.url ?? json?.url) as string;
}
