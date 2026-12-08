"use client";

export interface AdminUserSession {
  authenticated: boolean;
  mfaPending?: boolean;
  csrfToken?: string;
  user?: {
    id: string;
    email: string;
    username: string;
    fullName: string;
    roleName: string;
    roleDisplayName: string;
    mfaEnabled: boolean;
    authorProfileId: string | null;
  };
  permissions?: string[];
}

let cachedCsrfToken = "";

export function setCachedCsrfToken(token: string) {
  cachedCsrfToken = token;
}

export async function fetchSession(): Promise<AdminUserSession> {
  const res = await fetch("/api/auth/session", { cache: "no-store" });
  if (!res.ok) {
    return { authenticated: false };
  }
  const data = (await res.json()) as AdminUserSession;
  if (data.csrfToken) {
    cachedCsrfToken = data.csrfToken;
  }
  return data;
}

export async function adminFetch(url: string, init: RequestInit = {}): Promise<Response> {
  const method = (init.method || "GET").toUpperCase();
  const isMutating = method === "POST" || method === "PUT" || method === "PATCH" || method === "DELETE";

  if (isMutating && !cachedCsrfToken) {
    await fetchSession();
  }

  const send = async () => {
    const headers = new Headers(init.headers || {});
    if (isMutating && cachedCsrfToken) {
      headers.set("x-csrf-token", cachedCsrfToken);
    }
    if (!(init.body instanceof FormData) && !headers.has("Content-Type") && init.body) {
      headers.set("Content-Type", "application/json");
    }
    return fetch(url, {
      ...init,
      headers,
      cache: "no-store",
    });
  };

  let res = await send();
  if (isMutating && res.status === 403 && !(init.body instanceof FormData)) {
    // Refresh CSRF token once in case it rotated or expired across tabs
    const session = await fetchSession();
    if (session.authenticated && session.csrfToken) {
      res = await send();
    }
  }
  if (res.status === 401) {
    cachedCsrfToken = "";
  }
  return res;
}
