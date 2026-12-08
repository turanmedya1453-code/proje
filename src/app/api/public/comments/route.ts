import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { hashIp } from "@/lib/security/crypto";
import { sanitizePlainText } from "@/lib/security/sanitize";
import { verifyRequestOrigin } from "@/lib/security/csrf";
import { publicCommentSchema } from "@/lib/validation/schemas";

function computeSpamScore(text: string, email: string): number {
  let score = 0;
  const lower = text.toLowerCase();
  const urlMatches = lower.match(/https?:\/\//g);
  if (urlMatches && urlMatches.length >= 2) score += 45;
  if (/(casino|viagra|crypto signal|free money|betting|loan offer)/i.test(lower)) score += 60;
  if (text.length < 12 && urlMatches) score += 30;
  if (/\.ru$|tempmail|mailinator/i.test(email)) score += 15;
  return Math.min(100, score);
}

export async function POST(request: NextRequest) {
  if (!verifyRequestOrigin(request)) {
    return NextResponse.json({ error: "Origin tasdiqlanmadi." }, { status: 403 });
  }

  const settings = await prisma.siteSetting.findUnique({ where: { id: "default" } });
  if (settings && !settings.commentsEnabled) {
    return NextResponse.json({ error: "Izohlar vaqtincha o‘chirib qo‘yilgan." }, { status: 403 });
  }

  const ip = getClientIp(request);
  const ipDigest = hashIp(ip);

  const limit = await checkRateLimit(`comment:${ipDigest}`, 6, 10 * 60);
  if (!limit.allowed) {
    return NextResponse.json({ error: "Izoh qoldirish limiti oshib ketdi. Birozdan so‘ng urinib ko‘ring." }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const parsed = publicCommentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Izoh ma’lumotlari to‘liq va to‘g‘ri emas." }, { status: 400 });
  }

  // Honeypot trap
  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    return NextResponse.json({ ok: true, status: "PENDING" });
  }

  const cleanEmail = parsed.data.authorEmail.toLowerCase();
  const blocked = await prisma.blockedCommenter.findFirst({
    where: {
      OR: [{ emailOrIp: cleanEmail }, { emailOrIp: ipDigest }],
    },
  });
  if (blocked) {
    return NextResponse.json({ error: "Ushbu hisobdan izoh qoldirish cheklangan." }, { status: 403 });
  }

  const article = await prisma.article.findFirst({
    where: { id: parsed.data.articleId, status: "PUBLISHED", deletedAt: null },
    select: { id: true },
  });
  if (!article) {
    return NextResponse.json({ error: "Maqola topilmadi." }, { status: 404 });
  }

  const cleanBody = sanitizePlainText(parsed.data.body, 2000);
  const cleanName = sanitizePlainText(parsed.data.authorName, 80);
  const spamScore = computeSpamScore(cleanBody, cleanEmail);

  const comment = await prisma.comment.create({
    data: {
      articleId: article.id,
      authorName: cleanName,
      authorEmail: cleanEmail,
      body: cleanBody,
      status: spamScore >= 50 ? "SPAM" : "PENDING",
      spamScore,
      ipHash: ipDigest,
    },
  });

  return NextResponse.json(
    {
      ok: true,
      id: comment.id,
      message: "Izohingiz qabul qilindi va tahririyat moderatsiyasidan so‘ng e’lon qilinadi.",
    },
    { status: 201 }
  );
}
