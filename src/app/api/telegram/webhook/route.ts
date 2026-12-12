import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { constantTimeEqual } from "@/lib/security/crypto";
import { recordAuditLog } from "@/lib/security/audit";
import { checkRateLimit, getClientIp, getUserAgent } from "@/lib/security/rate-limit";
import {
  estimateReadingTimeMinutes,
  sanitizePlainText,
  slugify,
} from "@/lib/security/sanitize";
import {
  detectFileSignature,
  getMaxUploadBytes,
  parseImageDimensions,
  scanBufferForThreats,
  storeValidatedMedia,
} from "@/lib/security/upload";
import { revalidatePublicSite } from "@/lib/revalidate-site";
import { getAdminBasePath } from "@/lib/admin-path";
import {
  isAuthorizedTelegramUser,
  parseTelegramNewsText,
} from "@/lib/telegram/parser";

interface TelegramPhotoSize {
  file_id: string;
  file_size?: number;
  width?: number;
  height?: number;
}

interface TelegramMessage {
  message_id: number;
  from?: {
    id: number;
    is_bot?: boolean;
    first_name?: string;
    username?: string;
  };
  chat: {
    id: number;
    type: string;
  };
  text?: string;
  caption?: string;
  photo?: TelegramPhotoSize[];
  document?: {
    file_id: string;
    file_name?: string;
    mime_type?: string;
    file_size?: number;
  };
}

interface TelegramUpdate {
  update_id: number;
  message?: TelegramMessage;
}

async function sendTelegramReply(
  botToken: string,
  chatId: number,
  text: string,
  replyToMessageId?: number
) {
  try {
    await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: "HTML",
        disable_web_page_preview: true,
        ...(replyToMessageId ? { reply_to_message_id: replyToMessageId } : {}),
      }),
      signal: AbortSignal.timeout(8000),
    });
  } catch {
    // Non-fatal if reply delivery times out
  }
}

function escapeTelegramHtml(raw: string): string {
  return raw.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

async function downloadAndStoreTelegramImage(params: {
  botToken: string;
  fileId: string;
  altText: string;
  uploaderUserId: string;
}): Promise<string | null> {
  const { botToken, fileId, altText, uploaderUserId } = params;
  const maxBytes = getMaxUploadBytes();

  const metaRes = await fetch(
    `https://api.telegram.org/bot${botToken}/getFile?file_id=${encodeURIComponent(fileId)}`,
    { signal: AbortSignal.timeout(8000) }
  );
  if (!metaRes.ok) return null;
  const metaJson = (await metaRes.json()) as {
    ok?: boolean;
    result?: { file_path?: string; file_size?: number };
  };
  const filePath = metaJson.result?.file_path;
  if (!metaJson.ok || !filePath) return null;
  if (metaJson.result?.file_size && metaJson.result.file_size > maxBytes) {
    return null;
  }

  const fileRes = await fetch(
    `https://api.telegram.org/file/bot${botToken}/${filePath}`,
    { signal: AbortSignal.timeout(15000) }
  );
  if (!fileRes.ok) return null;
  const buffer = Buffer.from(await fileRes.arrayBuffer());
  if (buffer.length <= 0 || buffer.length > maxBytes) return null;

  const spec = detectFileSignature(buffer);
  if (!spec || spec.mediaKind !== "IMAGE") return null;

  const scan = scanBufferForThreats(buffer);
  if (!scan.clean) return null;

  const sha256 = crypto.createHash("sha256").update(buffer).digest("hex");
  const duplicate = await prisma.media.findFirst({
    where: { sha256, deletedAt: null },
    select: { publicUrl: true },
  });
  if (duplicate) {
    return duplicate.publicUrl;
  }

  const stored = await storeValidatedMedia({ buffer, folder: "covers", spec });
  const dims = parseImageDimensions(buffer, spec.mimeType);

  const createdMedia = await prisma.media.create({
    data: {
      originalName: sanitizePlainText(filePath.split("/").pop() || `telegram${spec.extension}`, 200),
      storageKey: stored.storageKey,
      storageDriver: stored.storageDriver,
      publicUrl: stored.publicUrl,
      mimeType: spec.mimeType,
      mediaKind: spec.mediaKind,
      sizeBytes: buffer.length,
      width: dims.width ?? null,
      height: dims.height ?? null,
      sha256: stored.sha256,
      folder: "covers",
      altText: sanitizePlainText(altText, 300),
      caption: "",
      uploadedById: uploaderUserId,
    },
    select: { publicUrl: true },
  });

  return createdMedia.publicUrl;
}

function buildHelpMessage(): string {
  return [
    "<b>TURAN MEDYA — Özel Haber Botu</b>",
    "",
    "Telefondan anında haber eklemek için <b>fotoğraf + metin</b> (veya sadece metin) gönderin:",
    "• <b>1. satır:</b> Haber Başlığı",
    "• <b>Devamı:</b> Haber Metni (ilk paragraf otomatik özet olur)",
    "",
    "<b>İsteğe Bağlı Etiketler:</b>",
    "• Kategoriler: <code>#dunya</code>, <code>#siyaset</code>, <code>#diplomasi</code>, <code>#ekonomi</code>, <code>#teknoloji</code>, <code>#siber</code>, <code>#tahlil</code>, <code>#kose</code>",
    "• Durum: <code>#taslak</code> (Taslak kaydeder) · <code>#yayin</code> (Anında yayımlar)",
    "• Vitrin: <code>#manset</code> · <code>#sondakika</code> · <code>#analiz</code>",
    "• Kaynak: Son satıra <code>Kaynak: https://...</code> yazabilirsiniz.",
    "",
    "Komutlar: /kategoriler · /son · /id · /yardim",
  ].join("\n");
}

export async function POST(request: NextRequest) {
  const botToken = (process.env.TELEGRAM_BOT_TOKEN || "").trim();
  const webhookSecret = (process.env.TELEGRAM_WEBHOOK_SECRET || "").trim();
  if (!botToken || !webhookSecret) {
    return NextResponse.json({ error: "Telegram bot is not configured." }, { status: 503 });
  }

  const secretHeader = request.headers.get("x-telegram-bot-api-secret-token") || "";
  if (!constantTimeEqual(secretHeader.trim(), webhookSecret)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const update = (await request.json().catch(() => null)) as TelegramUpdate | null;
  if (!update || typeof update.update_id !== "number") {
    return NextResponse.json({ ok: true, ignored: "invalid_update" });
  }

  const msg = update.message;
  if (!msg || !msg.from || msg.from.is_bot || msg.chat.type !== "private") {
    return NextResponse.json({ ok: true, ignored: "non_private_or_bot" });
  }

  // Allow initial pairing via /id or /start only when TELEGRAM_ALLOWED_USER_IDS is still empty
  const allowedConfigured = Boolean((process.env.TELEGRAM_ALLOWED_USER_IDS || "").trim());
  const rawBodyText = (msg.text || msg.caption || "").trim();

  if (!allowedConfigured) {
    if (rawBodyText.startsWith("/start") || rawBodyText.startsWith("/id")) {
      await sendTelegramReply(
        botToken,
        msg.chat.id,
        `🔐 <b>Kurulum Adımı:</b> Sizin Telegram Kullanıcı ID'niz:\n<code>${msg.from.id}</code>\n\nBu ID'yi yalnızca sizin yetkiniz olarak kilitlemek için paylaşın.`,
        msg.message_id
      );
    }
    return NextResponse.json({ ok: true, ignored: "allowlist_not_configured" });
  }

  if (!isAuthorizedTelegramUser(msg.from.id)) {
    await recordAuditLog({
      action: "TELEGRAM_UNAUTHORIZED_ATTEMPT",
      resourceType: "auth",
      details: { telegramUserId: msg.from.id, username: msg.from.username || null },
      ipAddress: getClientIp(request),
      userAgent: getUserAgent(request),
    }).catch(() => undefined);
    return NextResponse.json({ ok: true, ignored: "unauthorized_user" });
  }

  // Idempotency guard against Telegram webhook retries
  const dedupCheck = await checkRateLimit(`tg_upd:${update.update_id}`, 1, 24 * 60 * 60);
  if (!dedupCheck.allowed) {
    return NextResponse.json({ ok: true, duplicate: true });
  }

  const userRate = await checkRateLimit(`tg_user:${msg.from.id}`, 30, 10 * 60);
  if (!userRate.allowed) {
    await sendTelegramReply(
      botToken,
      msg.chat.id,
      "⏳ Çok hızlı mesaj gönderildi. Lütfen biraz bekleyip tekrar deneyin.",
      msg.message_id
    );
    return NextResponse.json({ ok: true, rateLimited: true });
  }

  const defaultStatus =
    process.env.TELEGRAM_DEFAULT_STATUS === "DRAFT" ? "DRAFT" : "PUBLISHED";
  const parsed = parseTelegramNewsText(rawBodyText, defaultStatus);

  if (parsed.isCommand) {
    if (parsed.command === "id") {
      await sendTelegramReply(
        botToken,
        msg.chat.id,
        `Telegram Kullanıcı ID'niz: <code>${msg.from.id}</code>`,
        msg.message_id
      );
      return NextResponse.json({ ok: true });
    }
    if (parsed.command === "categories") {
      const cats = await prisma.category.findMany({
        where: { deletedAt: null, isActive: true },
        orderBy: { sortOrder: "asc" },
        select: { name: true, slug: true },
      });
      const lines = cats.map((c) => `• ${escapeTelegramHtml(c.name)} (<code>#${c.slug}</code>)`);
      await sendTelegramReply(
        botToken,
        msg.chat.id,
        `<b>Aktif Kategoriler:</b>\n${lines.join("\n")}`,
        msg.message_id
      );
      return NextResponse.json({ ok: true });
    }
    if (parsed.command === "recent") {
      const recent = await prisma.article.findMany({
        where: { deletedAt: null },
        orderBy: { createdAt: "desc" },
        take: 5,
        select: { title: true, slug: true, status: true },
      });
      const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://turanmedya.uz").replace(/\/$/, "");
      const lines = recent.map(
        (a) =>
          `• [${a.status}] ${escapeTelegramHtml(a.title)} — ${siteUrl}/maqola/${a.slug}`
      );
      await sendTelegramReply(
        botToken,
        msg.chat.id,
        `<b>Son 5 Kayıt:</b>\n${lines.join("\n") || "Henüz kayıt yok."}`,
        msg.message_id
      );
      return NextResponse.json({ ok: true });
    }
    await sendTelegramReply(botToken, msg.chat.id, buildHelpMessage(), msg.message_id);
    return NextResponse.json({ ok: true });
  }

  if (parsed.errorReason || !parsed.title || !parsed.contentHtml) {
    await sendTelegramReply(
      botToken,
      msg.chat.id,
      "ℹ️ Lütfen başlık ve haber metni ekleyin (fotoğraf gönderiyorsanız açıklama/caption kısmına haberi yazın).\n\nYardım için /yardim yazın.",
      msg.message_id
    );
    return NextResponse.json({ ok: true, skipped: parsed.errorReason || "invalid" });
  }

  // Locate sole SUPER_ADMIN owner + Chief Author + Category
  const [adminUser, chiefAuthor, targetCategory, fallbackCategory] = await Promise.all([
    prisma.user.findFirst({
      where: { isActive: true, deletedAt: null, role: { name: "SUPER_ADMIN" } },
      select: { id: true },
    }),
    prisma.author.findFirst({
      where: { isActive: true, deletedAt: null },
      orderBy: [{ isChiefAuthor: "desc" }, { createdAt: "asc" }],
      select: { id: true, name: true },
    }),
    prisma.category.findFirst({
      where: { slug: parsed.categorySlug, deletedAt: null, isActive: true },
      select: { id: true, name: true, slug: true },
    }),
    prisma.category.findFirst({
      where: { deletedAt: null, isActive: true },
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true, slug: true },
    }),
  ]);

  const resolvedCategory = targetCategory || fallbackCategory;
  if (!adminUser || !chiefAuthor || !resolvedCategory) {
    await sendTelegramReply(
      botToken,
      msg.chat.id,
      "⚠️ Sistem yazarı veya kategori bulunamadı.",
      msg.message_id
    );
    return NextResponse.json({ error: "Author or category missing" }, { status: 500 });
  }

  // Download attached photo if present
  let coverImageUrl: string | null = null;
  const bestPhoto = msg.photo && msg.photo.length > 0 ? msg.photo[msg.photo.length - 1] : null;
  const imageDoc =
    msg.document && msg.document.mime_type?.startsWith("image/") ? msg.document : null;
  const fileIdToFetch = bestPhoto?.file_id || imageDoc?.file_id;

  if (fileIdToFetch) {
    coverImageUrl = await downloadAndStoreTelegramImage({
      botToken,
      fileId: fileIdToFetch,
      altText: parsed.title,
      uploaderUserId: adminUser.id,
    });
  }

  let baseSlug = slugify(parsed.title);
  if (!baseSlug) baseSlug = `haber-${Date.now()}`;
  let finalSlug = baseSlug;
  let suffix = 1;
  while (await prisma.article.findUnique({ where: { slug: finalSlug }, select: { id: true } })) {
    finalSlug = `${baseSlug}-${suffix++}`;
  }

  const now = new Date();
  const publishedAt = parsed.status === "PUBLISHED" ? now : null;

  const created = await prisma.$transaction(async (tx) => {
    const article = await tx.article.create({
      data: {
        title: parsed.title,
        slug: finalSlug,
        excerpt: parsed.excerpt,
        contentHtml: parsed.contentHtml,
        coverImageUrl,
        coverImageAlt: coverImageUrl ? parsed.title.slice(0, 200) : "",
        coverImageCaption: "",
        articleType: parsed.articleType,
        status: parsed.status,
        isFeatured: parsed.isFeatured,
        isBreaking: parsed.isBreaking,
        isEditorsPick: false,
        isAuthorColumn: parsed.isAuthorColumn,
        readingTimeMinutes: estimateReadingTimeMinutes(parsed.contentHtml),
        seoTitle: parsed.title.slice(0, 180),
        seoDescription: parsed.excerpt.slice(0, 320),
        sourcesJson: JSON.stringify(parsed.sources),
        relatedSlugsJson: "[]",
        categoryId: resolvedCategory.id,
        authorId: chiefAuthor.id,
        createdByUserId: adminUser.id,
        publishedAt,
      },
    });

    const seenTagSlugs = new Set<string>();
    for (const rawTag of parsed.tags) {
      const cleanTagName = sanitizePlainText(rawTag, 60);
      const tagSlug = slugify(cleanTagName);
      if (!cleanTagName || !tagSlug || seenTagSlugs.has(tagSlug)) continue;
      seenTagSlugs.add(tagSlug);
      const tag = await tx.tag.upsert({
        where: { slug: tagSlug },
        create: { name: cleanTagName, slug: tagSlug },
        update: {},
      });
      await tx.articleTag.create({
        data: { articleId: article.id, tagId: tag.id },
      });
    }

    await tx.articleRevision.create({
      data: {
        articleId: article.id,
        revisionNumber: 1,
        title: article.title,
        excerpt: article.excerpt,
        contentHtml: article.contentHtml,
        changeSummary: "Telegram Haber Botu üzerinden oluşturuldu",
        editedByUserId: adminUser.id,
      },
    });

    return article;
  });

  await recordAuditLog({
    userId: adminUser.id,
    action: "TELEGRAM_ARTICLE_CREATE",
    resourceType: "article",
    resourceId: created.id,
    details: {
      title: created.title,
      status: created.status,
      telegramUserId: msg.from.id,
      hasCover: Boolean(coverImageUrl),
    },
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
  });

  revalidatePublicSite();

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://turanmedya.uz").replace(/\/$/, "");
  const adminBase = getAdminBasePath();
  const statusLine =
    created.status === "PUBLISHED" ? "✅ <b>Canlıda Yayımlandı</b>" : "📝 <b>Taslak Olarak Kaydedildi</b>";

  const replyLines = [
    statusLine,
    `<b>Başlık:</b> ${escapeTelegramHtml(created.title)}`,
    `<b>Kategori:</b> ${escapeTelegramHtml(resolvedCategory.name)}`,
    `<b>Kapak Görseli:</b> ${coverImageUrl ? "Eklendi ✓" : "Yok"}`,
    "",
    created.status === "PUBLISHED"
      ? `🌐 <b>Haber Linki:</b> ${siteUrl}/maqola/${created.slug}`
      : `✏️ <b>Taslağı Düzenle:</b> ${siteUrl}${adminBase}/articles/${created.id}`,
    `🛠 <b>Düzenle:</b> ${siteUrl}${adminBase}/articles/${created.id}`,
  ];

  await sendTelegramReply(botToken, msg.chat.id, replyLines.join("\n"), msg.message_id);

  return NextResponse.json({ ok: true, articleId: created.id, slug: created.slug });
}
