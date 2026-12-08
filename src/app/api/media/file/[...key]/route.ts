import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { readStoredMedia } from "@/lib/security/upload";

const SAFE_MIME_SET = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "video/mp4",
  "video/webm",
]);

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ key: string[] }> }
) {
  const { key } = await context.params;
  if (!key || key.length !== 2) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const storageKey = `${key[0]}/${key[1]}`;
  const media = await prisma.media.findUnique({
    where: { storageKey },
    select: { storageKey: true, storageDriver: true, mimeType: true, deletedAt: true },
  });

  if (!media || media.deletedAt || !SAFE_MIME_SET.has(media.mimeType)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const buf = await readStoredMedia(media.storageKey, media.storageDriver);
  if (!buf) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return new NextResponse(new Uint8Array(buf), {
    status: 200,
    headers: {
      "Content-Type": media.mimeType,
      "Content-Disposition": "inline",
      "X-Content-Type-Options": "nosniff",
      "Access-Control-Allow-Origin": "*",
      "Cross-Origin-Resource-Policy": "cross-origin",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
