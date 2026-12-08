import fs from "node:fs/promises";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { PERMISSIONS, requireApiAuth } from "@/lib/security/rbac";
import { sanitizeArticleHtml, sanitizePlainText } from "@/lib/security/sanitize";
import { recordAuditLog } from "@/lib/security/audit";
import { getClientIp, getUserAgent } from "@/lib/security/rate-limit";

function escapeCsvCell(val: string): string {
  // Mitigate CSV formula injection (=, +, -, @)
  let safe = val.replace(/"/g, '""');
  if (/^[=+\-@\t\r]/.test(safe)) {
    safe = `'${safe}`;
  }
  return `"${safe}"`;
}

export async function GET(request: NextRequest) {
  const auth = await requireApiAuth(request, PERMISSIONS.NEWSLETTER_MANAGE);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const exportType = request.nextUrl.searchParams.get("export");
  const subscribers = await prisma.newsletterSubscriber.findMany({
    orderBy: { subscribedAt: "desc" },
  });

  if (exportType === "csv") {
    const header = ["Email", "Ism", "Holat", "Manba", "Sana"].join(",");
    const rows = subscribers.map((s) =>
      [
        escapeCsvCell(s.email),
        escapeCsvCell(s.name),
        escapeCsvCell(s.status),
        escapeCsvCell(s.source),
        escapeCsvCell(s.subscribedAt.toISOString()),
      ].join(",")
    );
    const csv = [header, ...rows].join("\r\n");

    await recordAuditLog({
      userId: auth.ctx.user.id,
      action: "NEWSLETTER_EXPORT_CSV",
      resourceType: "newsletter",
      details: { count: subscribers.length },
      ipAddress: getClientIp(request),
      userAgent: getUserAgent(request),
    });

    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="turan-medya-subscribers.csv"',
      },
    });
  }

  const campaigns = await prisma.newsletterCampaign.findMany({
    orderBy: { sentAt: "desc" },
    take: 20,
  });

  return NextResponse.json({ subscribers, campaigns });
}

export async function POST(request: NextRequest) {
  const auth = await requireApiAuth(request, PERMISSIONS.NEWSLETTER_MANAGE);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json().catch(() => null);
  const parsed = z
    .object({
      subject: z.string().trim().min(3).max(200),
      bodyHtml: z.string().trim().min(10).max(50000),
    })
    .safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Xabarnoma mavzusi va matnini kiriting." }, { status: 400 });
  }

  const activeSubs = await prisma.newsletterSubscriber.findMany({
    where: { status: "ACTIVE" },
    select: { email: true, unsubscribeToken: true },
  });

  const cleanSubject = sanitizePlainText(parsed.data.subject, 200);
  const cleanBody = sanitizeArticleHtml(parsed.data.bodyHtml);
  const smtpConfigured = Boolean(process.env.SMTP_HOST && process.env.SMTP_USER);

  // Write campaign dispatch record to outbox for verifiable delivery trace
  const outboxDir = path.resolve(process.cwd(), "storage", "outbox");
  await fs.mkdir(outboxDir, { recursive: true });
  await fs.writeFile(
    path.join(outboxDir, `newsletter-${Date.now()}.json`),
    JSON.stringify(
      {
        subject: cleanSubject,
        recipientCount: activeSubs.length,
        smtpConfigured,
        recipients: activeSubs.map((s) => s.email),
        sentAt: new Date().toISOString(),
      },
      null,
      2
    )
  );

  const campaign = await prisma.newsletterCampaign.create({
    data: {
      subject: cleanSubject,
      bodyHtml: cleanBody,
      recipientCount: activeSubs.length,
      deliveryMode: smtpConfigured ? "SMTP" : "LOG_OUTBOX",
      sentByUserId: auth.ctx.user.id,
    },
  });

  await recordAuditLog({
    userId: auth.ctx.user.id,
    action: "NEWSLETTER_CAMPAIGN_SEND",
    resourceType: "newsletter",
    resourceId: campaign.id,
    details: { subject: cleanSubject, recipientCount: activeSubs.length },
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
  });

  return NextResponse.json({ campaign });
}

export async function PATCH(request: NextRequest) {
  const auth = await requireApiAuth(request, PERMISSIONS.NEWSLETTER_MANAGE);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json().catch(() => null);
  const parsed = z
    .object({
      id: z.string().min(1),
      status: z.enum(["ACTIVE", "UNSUBSCRIBED"]),
    })
    .safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Noto‘g‘ri ma’lumot." }, { status: 400 });
  }

  const updated = await prisma.newsletterSubscriber.update({
    where: { id: parsed.data.id },
    data: {
      status: parsed.data.status,
      unsubscribedAt: parsed.data.status === "UNSUBSCRIBED" ? new Date() : null,
    },
  });

  return NextResponse.json({ subscriber: updated });
}
