import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token")?.trim();
  if (!token) {
    return NextResponse.json({ error: "Obunani bekor qilish tokeni topilmadi." }, { status: 400 });
  }

  const sub = await prisma.newsletterSubscriber.findUnique({
    where: { unsubscribeToken: token },
  });

  if (!sub) {
    return NextResponse.json({ error: "Obuna yozuvi topilmadi." }, { status: 404 });
  }

  await prisma.newsletterSubscriber.update({
    where: { id: sub.id },
    data: { status: "UNSUBSCRIBED", unsubscribedAt: new Date() },
  });

  return new NextResponse(
    `<!DOCTYPE html><html lang="uz"><head><meta charset="utf-8"><title>Obuna bekor qilindi — TURAN MEDYA</title><style>body{font-family:system-ui,sans-serif;background:#F5F2EA;color:#101C2C;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0}main{background:#fff;padding:2.5rem;border:1px solid #ddd;max-width:480px;text-align:center}h1{font-family:Georgia,serif;margin-top:0}a{color:#101C2C;font-weight:600}</style></head><body><main><h1>TURAN MEDYA</h1><p>Sizning xabarnoma obunangiz muvaffaqiyatli bekor qilindi.</p><p><a href="/">Bosh sahifaga qaytish</a></p></main></body></html>`,
    { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } }
  );
}
