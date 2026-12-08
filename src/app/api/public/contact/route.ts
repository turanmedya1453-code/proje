import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashIp } from "@/lib/security/crypto";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { verifyRequestOrigin } from "@/lib/security/csrf";
import { sanitizePlainText } from "@/lib/security/sanitize";
import { contactFormSchema } from "@/lib/validation/schemas";

export async function POST(request: NextRequest) {
  if (!verifyRequestOrigin(request)) {
    return NextResponse.json({ error: "Origin tasdiqlanmadi." }, { status: 403 });
  }

  const ip = getClientIp(request);
  const ipDigest = hashIp(ip);
  const limit = await checkRateLimit(`contact:${ipDigest}`, 5, 15 * 60);
  if (!limit.allowed) {
    return NextResponse.json({ error: "Juda ko‘p xabar yuborildi. Keyinroq urinib ko‘ring." }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const parsed = contactFormSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Barcha maydonlarni to‘g‘ri to‘ldiring." }, { status: 400 });
  }

  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    return NextResponse.json({ ok: true });
  }

  await prisma.contactMessage.create({
    data: {
      name: sanitizePlainText(parsed.data.name, 120),
      email: parsed.data.email.toLowerCase(),
      subject: sanitizePlainText(parsed.data.subject, 200),
      message: sanitizePlainText(parsed.data.message, 4000),
      ipHash: ipDigest,
    },
  });

  return NextResponse.json({
    ok: true,
    message: "Murojaatingiz tahririyatga yetkazildi. Tez orada javob beramiz.",
  });
}
