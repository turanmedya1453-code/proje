import type { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";

export function getClientIp(request: NextRequest | Request): string {
  const headers = request.headers;
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim().slice(0, 64);
  }
  const realIp = headers.get("x-real-ip");
  if (realIp) {
    return realIp.trim().slice(0, 64);
  }
  return "127.0.0.1";
}

export function getUserAgent(request: NextRequest | Request): string {
  return (request.headers.get("user-agent") || "unknown").slice(0, 300);
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: Date;
}

export async function checkRateLimit(
  bucketKey: string,
  maxRequests: number,
  windowSeconds: number
): Promise<RateLimitResult> {
  const now = new Date();
  const expiresAt = new Date(now.getTime() + windowSeconds * 1000);

  // Opportunistic cleanup of stale entries
  await prisma.rateLimitEntry
    .deleteMany({ where: { expiresAt: { lt: now } } })
    .catch(() => undefined);

  const existing = await prisma.rateLimitEntry.findUnique({
    where: { key: bucketKey },
  });

  if (!existing || existing.expiresAt <= now) {
    await prisma.rateLimitEntry.upsert({
      where: { key: bucketKey },
      create: {
        key: bucketKey,
        count: 1,
        windowStart: now,
        expiresAt,
      },
      update: {
        count: 1,
        windowStart: now,
        expiresAt,
      },
    });
    return {
      allowed: true,
      remaining: Math.max(0, maxRequests - 1),
      resetAt: expiresAt,
    };
  }

  if (existing.count >= maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      resetAt: existing.expiresAt,
    };
  }

  const updated = await prisma.rateLimitEntry.update({
    where: { key: bucketKey },
    data: { count: { increment: 1 } },
  });

  return {
    allowed: updated.count <= maxRequests,
    remaining: Math.max(0, maxRequests - updated.count),
    resetAt: existing.expiresAt,
  };
}
