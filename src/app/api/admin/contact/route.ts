import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { PERMISSIONS, requireApiAuth } from "@/lib/security/rbac";

export async function GET(request: NextRequest) {
  const auth = await requireApiAuth(request, PERMISSIONS.COMMENTS_MODERATE);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const messages = await prisma.contactMessage.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return NextResponse.json({ messages });
}

export async function PATCH(request: NextRequest) {
  const auth = await requireApiAuth(request, PERMISSIONS.COMMENTS_MODERATE);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json().catch(() => null);
  const parsed = z.object({ id: z.string().min(1), isRead: z.boolean() }).safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Noto‘g‘ri so‘rov." }, { status: 400 });
  }

  await prisma.contactMessage.update({
    where: { id: parsed.data.id },
    data: { isRead: parsed.data.isRead },
  });

  return NextResponse.json({ ok: true });
}
