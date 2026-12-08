import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { PERMISSIONS, requireApiAuth } from "@/lib/security/rbac";
import { checkRateLimit, getClientIp, getUserAgent } from "@/lib/security/rate-limit";
import { sanitizePlainText } from "@/lib/security/sanitize";
import {
  detectFileSignature,
  getMaxUploadBytes,
  parseImageDimensions,
  sanitizeFolderName,
  scanBufferForThreats,
  storeValidatedMedia,
  validateOriginalFilename,
} from "@/lib/security/upload";
import { recordAuditLog } from "@/lib/security/audit";

export async function GET(request: NextRequest) {
  const auth = await requireApiAuth(request, PERMISSIONS.MEDIA_READ);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { searchParams } = request.nextUrl;
  const folder = searchParams.get("folder");
  const kind = searchParams.get("kind");
  const q = sanitizePlainText(searchParams.get("q") || "", 100);

  const where: Record<string, unknown> = { deletedAt: null };
  if (folder && folder !== "all") where.folder = sanitizeFolderName(folder);
  if (kind && (kind === "IMAGE" || kind === "VIDEO")) where.mediaKind = kind;
  if (q) {
    where.OR = [{ originalName: { contains: q } }, { altText: { contains: q } }, { caption: { contains: q } }];
  }

  const items = await prisma.media.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      uploadedBy: { select: { fullName: true } },
    },
  });

  const foldersRows = await prisma.media.findMany({
    where: { deletedAt: null },
    select: { folder: true },
    distinct: ["folder"],
  });

  return NextResponse.json({
    items,
    folders: foldersRows.map((f) => f.folder),
  });
}

export async function POST(request: NextRequest) {
  const auth = await requireApiAuth(request, PERMISSIONS.MEDIA_UPLOAD);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const ip = getClientIp(request);
  const limit = await checkRateLimit(`upload:${auth.ctx.user.id}:${ip}`, 40, 10 * 60);
  if (!limit.allowed) {
    return NextResponse.json({ error: "Yuklash limiti oshib ketdi." }, { status: 429 });
  }

  const formData = await request.formData().catch(() => null);
  if (!formData) {
    return NextResponse.json({ error: "Multipart form ma’lumotlari kutilmoqda." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Fayl tanlanmagan." }, { status: 400 });
  }

  if (!validateOriginalFilename(file.name)) {
    return NextResponse.json(
      { error: "Ruxsat etilmagan fayl turi. Faqat JPG, PNG, WebP, GIF, MP4 va WebM qabul qilinadi (SVG va skriptlar taqiqlangan)." },
      { status: 400 }
    );
  }

  const maxBytes = getMaxUploadBytes();
  if (file.size <= 0 || file.size > maxBytes) {
    return NextResponse.json(
      { error: `Fayl hajmi 1 baytdan ${Math.round(maxBytes / (1024 * 1024))} MB gacha bo‘lishi kerak.` },
      { status: 400 }
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const spec = detectFileSignature(buffer);
  if (!spec) {
    await recordAuditLog({
      userId: auth.ctx.user.id,
      action: "MEDIA_UPLOAD_REJECTED_SIGNATURE",
      resourceType: "media",
      details: { originalName: file.name, claimedType: file.type },
      ipAddress: ip,
      userAgent: getUserAgent(request),
    });
    return NextResponse.json(
      { error: "Fayl imzosi (magic bytes) haqiqiy rasm yoki video formatiga mos kelmadi." },
      { status: 400 }
    );
  }

  const scan = scanBufferForThreats(buffer);
  if (!scan.clean) {
    await recordAuditLog({
      userId: auth.ctx.user.id,
      action: "MEDIA_UPLOAD_BLOCKED_THREAT",
      resourceType: "media",
      details: { originalName: file.name, reason: scan.reason },
      ipAddress: ip,
      userAgent: getUserAgent(request),
    });
    return NextResponse.json(
      { error: `Xavfsizlik tekshiruvi faylni rad etdi: ${scan.reason}` },
      { status: 400 }
    );
  }

  const sha256 = crypto.createHash("sha256").update(buffer).digest("hex");
  const duplicate = await prisma.media.findFirst({
    where: { sha256, deletedAt: null },
  });
  if (duplicate) {
    return NextResponse.json({
      duplicate: true,
      message: "Ushbu fayl media kutubxonada allaqachon mavjud (SHA-256 mos keldi).",
      media: duplicate,
    });
  }

  const folder = sanitizeFolderName(String(formData.get("folder") || "general"));
  const altText = sanitizePlainText(String(formData.get("altText") || ""), 300);
  const caption = sanitizePlainText(String(formData.get("caption") || ""), 400);

  const stored = await storeValidatedMedia({ buffer, folder, spec });
  const dims = spec.mediaKind === "IMAGE" ? parseImageDimensions(buffer, spec.mimeType) : {};

  const created = await prisma.media.create({
    data: {
      originalName: sanitizePlainText(file.name, 200),
      storageKey: stored.storageKey,
      storageDriver: stored.storageDriver,
      publicUrl: stored.publicUrl,
      mimeType: spec.mimeType,
      mediaKind: spec.mediaKind,
      sizeBytes: buffer.length,
      width: dims.width ?? null,
      height: dims.height ?? null,
      sha256: stored.sha256,
      folder,
      altText,
      caption,
      uploadedById: auth.ctx.user.id,
    },
  });

  await recordAuditLog({
    userId: auth.ctx.user.id,
    action: "MEDIA_UPLOAD_SUCCESS",
    resourceType: "media",
    resourceId: created.id,
    details: { mimeType: spec.mimeType, sizeBytes: buffer.length, folder },
    ipAddress: ip,
    userAgent: getUserAgent(request),
  });

  return NextResponse.json({ duplicate: false, media: created }, { status: 201 });
}
