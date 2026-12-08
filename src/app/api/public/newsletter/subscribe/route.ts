import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateSecureToken } from "@/lib/security/crypto";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { verifyRequestOrigin } from "@/lib/security/csrf";
import { sanitizePlainText } from "@/lib/security/sanitize";
import { newsletterSubscribeSchema } from "@/lib/validation/schemas";

export async function POST(request: NextRequest) {
  if (!verifyRequestOrigin(request)) {
    return NextResponse.json({ error: "Origin tasdiqlanmadi." }, { status: 403 });
  }

  const ip = getClientIp(request);
  const limit = await checkRateLimit(`newsletter:${ip}`, 8, 10 * 60);
  if (!limit.allowed) {
    return NextResponse.json({ error: "Juda ko‘p so‘rov yuborildi." }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const parsed = newsletterSubscribeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Yaroqli email manzilini kiriting." }, { status: 400 });
  }

  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    return NextResponse.json({ ok: true });
  }

  const email = parsed.data.email.toLowerCase();
  const name = sanitizePlainText(parsed.data.name || "", 100);

  await prisma.newsletterSubscriber.upsert({
    where: { email },
    create: {
      email,
      name,
      status: "ACTIVE",
      unsubscribeToken: generateSecureToken(16),
      source: "website",
    },
    update: {
      status: "ACTIVE",
      name: name || undefined,
      unsubscribedAt: null,
    },
  });

  return NextResponse.json({
    ok: true,
    message: "TURAN MEDYA haftalik tahliliy xabarnomasiga muvaffaqiyatli obuna bo‘ldingiz.",
  });
}
