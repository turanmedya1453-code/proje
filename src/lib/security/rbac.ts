import { cookies } from "next/headers";
import type { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateSecureToken, hashToken } from "./crypto";
import { getClientIp, getUserAgent } from "./rate-limit";
import { buildCsrfToken, verifyCsrfToken, verifyRequestOrigin } from "./csrf";

export const SESSION_COOKIE_NAME = "turan_session";
const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const SESSION_IDLE_MS = 2 * 60 * 60 * 1000; // 2 hours

export const PERMISSIONS = {
  ARTICLES_READ: "articles.read",
  ARTICLES_CREATE: "articles.create",
  ARTICLES_EDIT_OWN: "articles.edit_own",
  ARTICLES_EDIT_ANY: "articles.edit_any",
  ARTICLES_PUBLISH: "articles.publish",
  ARTICLES_DELETE: "articles.delete",
  MEDIA_READ: "media.read",
  MEDIA_UPLOAD: "media.upload",
  MEDIA_DELETE: "media.delete",
  CATEGORIES_MANAGE: "categories.manage",
  AUTHORS_MANAGE: "authors.manage",
  COMMENTS_MODERATE: "comments.moderate",
  NEWSLETTER_MANAGE: "newsletter.manage",
  SETTINGS_MANAGE: "settings.manage",
  USERS_MANAGE: "users.manage",
  AUDIT_READ: "audit.read",
  ANALYTICS_READ: "analytics.read",
} as const;

export type PermissionKey = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export interface AuthenticatedContext {
  user: {
    id: string;
    email: string;
    username: string;
    fullName: string;
    roleName: string;
    roleDisplayName: string;
    mfaEnabled: boolean;
    authorProfileId: string | null;
  };
  session: {
    id: string;
    csrfSecret: string;
    csrfToken: string;
    mfaVerified: boolean;
  };
  permissions: Set<string>;
}

export function getSessionCookieOptions(expiresAt: Date) {
  const allowInsecureLocal = process.env.ALLOW_INSECURE_LOCAL_COOKIES === "true";
  const secure = allowInsecureLocal ? false : process.env.NODE_ENV === "production";
  return {
    name: SESSION_COOKIE_NAME,
    httpOnly: true,
    sameSite: "lax" as const,
    secure,
    path: "/",
    expires: expiresAt,
  };
}

export async function createUserSession(
  userId: string,
  mfaVerified: boolean,
  request: NextRequest | Request
) {
  const rawToken = generateSecureToken(32);
  const tokenHash = hashToken(rawToken);
  const csrfSecret = generateSecureToken(24);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  const session = await prisma.session.create({
    data: {
      tokenHash,
      userId,
      csrfSecret,
      mfaVerified,
      ipAddress: getClientIp(request),
      userAgent: getUserAgent(request),
      expiresAt,
      lastActivityAt: new Date(),
    },
  });

  return {
    rawToken,
    session,
    csrfToken: buildCsrfToken(session.id, csrfSecret),
  };
}

export async function rotateUserSession(
  oldSessionId: string,
  userId: string,
  mfaVerified: boolean,
  request: NextRequest | Request
) {
  await prisma.session
    .update({
      where: { id: oldSessionId },
      data: { revokedAt: new Date() },
    })
    .catch(() => undefined);
  return createUserSession(userId, mfaVerified, request);
}

export async function revokeSessionByToken(rawToken: string | undefined): Promise<void> {
  if (!rawToken) return;
  const tokenHash = hashToken(rawToken);
  await prisma.session
    .updateMany({
      where: { tokenHash, revokedAt: null },
      data: { revokedAt: new Date() },
    })
    .catch(() => undefined);
}

export function setSessionCookie(response: NextResponse, rawToken: string, expiresAt: Date): void {
  const opts = getSessionCookieOptions(expiresAt);
  response.cookies.set(opts.name, rawToken, {
    httpOnly: opts.httpOnly,
    sameSite: opts.sameSite,
    secure: opts.secure,
    path: opts.path,
    expires: opts.expires,
  });
}

export function clearSessionCookie(response: NextResponse): void {
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function getAuthContext(options?: {
  allowPendingMfa?: boolean;
  rawTokenOverride?: string;
}): Promise<AuthenticatedContext | null> {
  let rawToken = options?.rawTokenOverride;
  if (!rawToken) {
    const cookieStore = await cookies();
    rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  }
  if (!rawToken) return null;

  const tokenHash = hashToken(rawToken);
  const now = new Date();

  const session = await prisma.session.findUnique({
    where: { tokenHash },
    include: {
      user: {
        include: {
          authorProfile: { select: { id: true } },
          role: {
            include: {
              permissions: {
                include: {
                  permission: { select: { key: true } },
                },
              },
            },
          },
        },
      },
    },
  });

  if (!session || session.revokedAt || session.expiresAt <= now) {
    return null;
  }

  if (now.getTime() - session.lastActivityAt.getTime() > SESSION_IDLE_MS) {
    await prisma.session
      .update({ where: { id: session.id }, data: { revokedAt: now } })
      .catch(() => undefined);
    return null;
  }

  const user = session.user;
  if (!user || !user.isActive || user.deletedAt) {
    return null;
  }

  if (user.mfaEnabled && !session.mfaVerified && !options?.allowPendingMfa) {
    return null;
  }

  // Update lastActivityAt asynchronously (best-effort)
  if (now.getTime() - session.lastActivityAt.getTime() > 60_000) {
    prisma.session
      .update({ where: { id: session.id }, data: { lastActivityAt: now } })
      .catch(() => undefined);
  }

  const permSet = new Set<string>(user.role.permissions.map((rp) => rp.permission.key));

  return {
    user: {
      id: user.id,
      email: user.email,
      username: user.username,
      fullName: user.fullName,
      roleName: user.role.name,
      roleDisplayName: user.role.displayName,
      mfaEnabled: user.mfaEnabled,
      authorProfileId: user.authorProfile?.id ?? null,
    },
    session: {
      id: session.id,
      csrfSecret: session.csrfSecret,
      csrfToken: buildCsrfToken(session.id, session.csrfSecret),
      mfaVerified: session.mfaVerified,
    },
    permissions: permSet,
  };
}

export async function requireApiAuth(
  request: NextRequest,
  requiredPermission?: PermissionKey | PermissionKey[],
  options?: { skipCsrf?: boolean; allowPendingMfa?: boolean }
): Promise<{ ok: true; ctx: AuthenticatedContext } | { ok: false; status: number; error: string }> {
  const ctx = await getAuthContext({ allowPendingMfa: options?.allowPendingMfa });
  if (!ctx) {
    return { ok: false, status: 401, error: "Autentifikatsiya talab qilinadi." };
  }

  const method = request.method.toUpperCase();
  const isMutating = method === "POST" || method === "PUT" || method === "PATCH" || method === "DELETE";

  if (isMutating && !options?.skipCsrf) {
    if (!verifyRequestOrigin(request)) {
      return { ok: false, status: 403, error: "So‘rov manbasi (Origin) tasdiqlanmadi." };
    }
    const csrfHeader = request.headers.get("x-csrf-token");
    if (!verifyCsrfToken(csrfHeader, ctx.session.id, ctx.session.csrfSecret)) {
      return { ok: false, status: 403, error: "CSRF xavfsizlik tokeni yaroqsiz." };
    }
  }

  if (requiredPermission) {
    const required = Array.isArray(requiredPermission) ? requiredPermission : [requiredPermission];
    const hasAny = required.some((perm) => ctx.permissions.has(perm));
    if (!hasAny) {
      return { ok: false, status: 403, error: "Bu amal uchun sizda yetarli ruxsat yo‘q." };
    }
  }

  return { ok: true, ctx };
}
