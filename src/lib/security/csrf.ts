import crypto from "node:crypto";
import type { NextRequest } from "next/server";
import { constantTimeEqual } from "./crypto";

function getCsrfHmacSecret(): string {
  return process.env.CSRF_SECRET || process.env.SESSION_SECRET || "dev-csrf-secret-change-me";
}

/**
 * Derives a session-bound CSRF token using HMAC-SHA256.
 * Never leaks the underlying session csrfSecret.
 */
export function buildCsrfToken(sessionId: string, sessionCsrfSecret: string): string {
  const mac = crypto
    .createHmac("sha256", `${getCsrfHmacSecret()}:${sessionCsrfSecret}`)
    .update(sessionId)
    .digest("hex");
  return `${sessionId}.${mac}`;
}

export function verifyCsrfToken(
  providedToken: string | null | undefined,
  sessionId: string,
  sessionCsrfSecret: string
): boolean {
  if (!providedToken) return false;
  const expected = buildCsrfToken(sessionId, sessionCsrfSecret);
  return constantTimeEqual(providedToken.trim(), expected);
}

/**
 * Verifies Request Origin / Referer against the expected Host / NEXT_PUBLIC_SITE_URL.
 */
export function verifyRequestOrigin(request: NextRequest | Request): boolean {
  const origin = request.headers.get("origin");
  const referer = request.headers.get("referer");
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");

  const allowedOrigins = new Set<string>();
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    try {
      allowedOrigins.add(new URL(process.env.NEXT_PUBLIC_SITE_URL).origin);
    } catch {
      // ignore invalid env
    }
  }
  if (host) {
    allowedOrigins.add(`http://${host}`);
    allowedOrigins.add(`https://${host}`);
  }

  if (origin) {
    return allowedOrigins.has(origin);
  }
  if (referer) {
    try {
      return allowedOrigins.has(new URL(referer).origin);
    } catch {
      return false;
    }
  }
  // If neither Origin nor Referer is present on a browser mutating request, fail closed
  // unless running same-process server tests with explicit internal header? No: fail closed on missing origin in production,
  // or require CSRF header on authenticated requests (already enforced).
  return allowedOrigins.size > 0 && process.env.NODE_ENV !== "production";
}
