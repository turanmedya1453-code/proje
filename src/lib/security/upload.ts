import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { PutObjectCommand, S3Client, GetObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";

export interface AllowedFileSpec {
  mimeType: string;
  extension: string;
  mediaKind: "IMAGE" | "VIDEO";
}

// Strict allowlist: SVG and all executable/HTML/script formats are explicitly forbidden.
const ALLOWED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".mp4", ".webm"]);

const DEFAULT_MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MiB

export function getMaxUploadBytes(): number {
  const envVal = Number(process.env.MAX_UPLOAD_BYTES || DEFAULT_MAX_UPLOAD_BYTES);
  return Number.isFinite(envVal) && envVal > 0 ? envVal : DEFAULT_MAX_UPLOAD_BYTES;
}

export function getLocalStorageRoot(): string {
  const configured = process.env.LOCAL_STORAGE_DIR || "./storage/uploads";
  return path.resolve(process.cwd(), configured);
}

/**
 * Inspects raw magic bytes to determine real file type.
 * Never trusts client-supplied Content-Type or filename extension alone.
 */
export function detectFileSignature(buf: Buffer): AllowedFileSpec | null {
  if (buf.length < 12) return null;

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { mimeType: "image/jpeg", extension: "jpg", mediaKind: "IMAGE" };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return { mimeType: "image/png", extension: "png", mediaKind: "IMAGE" };
  }

  // GIF87a or GIF89a
  const gifHeader = buf.subarray(0, 6).toString("ascii");
  if (gifHeader === "GIF87a" || gifHeader === "GIF89a") {
    return { mimeType: "image/gif", extension: "gif", mediaKind: "IMAGE" };
  }

  // WebP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return { mimeType: "image/webp", extension: "webp", mediaKind: "IMAGE" };
  }

  // MP4: ....ftyp
  if (buf.subarray(4, 8).toString("ascii") === "ftyp") {
    return { mimeType: "video/mp4", extension: "mp4", mediaKind: "VIDEO" };
  }

  // WebM: 1A 45 DF A3
  if (buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3) {
    return { mimeType: "video/webm", extension: "webm", mediaKind: "VIDEO" };
  }

  return null;
}

/**
 * Heuristic polyglot/malicious payload check inside uploaded media buffers.
 * Rejects embedded HTML/PHP/JS payloads, SVG tags, Windows PE (MZ), or ELF executables.
 */
export function scanBufferForThreats(buf: Buffer): { clean: boolean; reason?: string } {
  // Reject executable headers
  if (buf.length >= 2 && buf[0] === 0x4d && buf[1] === 0x5a) {
    return { clean: false, reason: "Windows PE executable header detected" };
  }
  if (buf.length >= 4 && buf[0] === 0x7f && buf[1] === 0x45 && buf[2] === 0x4c && buf[3] === 0x46) {
    return { clean: false, reason: "ELF binary header detected" };
  }

  // Inspect first 16KB + last 4KB as ASCII for script/SVG/PHP polyglots
  const head = buf.subarray(0, Math.min(buf.length, 16384)).toString("latin1").toLowerCase();
  const tail = buf.subarray(Math.max(0, buf.length - 4096)).toString("latin1").toLowerCase();
  const sample = head + "\n" + tail;

  const forbiddenPatterns = ["<script", "<?php", "<svg", "javascript:", "onerror=", "onload="];
  for (const pat of forbiddenPatterns) {
    if (sample.includes(pat)) {
      return { clean: false, reason: `Suspicious embedded signature detected (${pat})` };
    }
  }

  return { clean: true };
}

export function sanitizeFolderName(folder: string): string {
  const clean = folder
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, "")
    .slice(0, 40);
  return clean || "general";
}

export function parseImageDimensions(buf: Buffer, mimeType: string): { width?: number; height?: number } {
  try {
    if (mimeType === "image/png" && buf.length >= 24) {
      return {
        width: buf.readUInt32BE(16),
        height: buf.readUInt32BE(20),
      };
    }
    if (mimeType === "image/gif" && buf.length >= 10) {
      return {
        width: buf.readUInt16LE(6),
        height: buf.readUInt16LE(8),
      };
    }
    if (mimeType === "image/jpeg") {
      let offset = 2;
      while (offset < buf.length - 8) {
        if (buf[offset] !== 0xff) break;
        const marker = buf[offset + 1];
        if (marker >= 0xc0 && marker <= 0xc3) {
          return {
            height: buf.readUInt16BE(offset + 5),
            width: buf.readUInt16BE(offset + 7),
          };
        }
        const blockLen = buf.readUInt16BE(offset + 2);
        offset += 2 + blockLen;
      }
    }
  } catch {
    return {};
  }
  return {};
}

export function validateOriginalFilename(filename: string): boolean {
  if (!filename || filename.includes("..") || filename.includes("/") || filename.includes("\\")) {
    return false;
  }
  const ext = path.extname(filename).toLowerCase();
  return ALLOWED_EXTENSIONS.has(ext);
}

function getS3Client(): S3Client | null {
  if (process.env.STORAGE_DRIVER !== "s3") return null;
  if (!process.env.S3_BUCKET || !process.env.S3_ACCESS_KEY_ID || !process.env.S3_SECRET_ACCESS_KEY) {
    return null;
  }
  return new S3Client({
    region: process.env.S3_REGION || "us-east-1",
    endpoint: process.env.S3_ENDPOINT || undefined,
    forcePathStyle: Boolean(process.env.S3_ENDPOINT),
    credentials: {
      accessKeyId: process.env.S3_ACCESS_KEY_ID,
      secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
    },
  });
}

export async function storeValidatedMedia(params: {
  buffer: Buffer;
  folder: string;
  spec: AllowedFileSpec;
}): Promise<{ storageKey: string; storageDriver: "local" | "s3"; publicUrl: string; sha256: string }> {
  const safeFolder = sanitizeFolderName(params.folder);
  const randomName = `${crypto.randomUUID()}.${params.spec.extension}`;
  const storageKey = `${safeFolder}/${randomName}`;
  const sha256 = crypto.createHash("sha256").update(params.buffer).digest("hex");

  const s3 = getS3Client();
  if (s3 && process.env.S3_BUCKET) {
    await s3.send(
      new PutObjectCommand({
        Bucket: process.env.S3_BUCKET,
        Key: storageKey,
        Body: params.buffer,
        ContentType: params.spec.mimeType,
        ContentDisposition: "inline",
      })
    );
    const base = process.env.S3_PUBLIC_BASE_URL?.replace(/\/$/, "");
    const publicUrl = base ? `${base}/${storageKey}` : `/api/media/file/${storageKey}`;
    return { storageKey, storageDriver: "s3", publicUrl, sha256 };
  }

  // Local non-executable storage outside public/
  const root = getLocalStorageRoot();
  const targetDir = path.resolve(root, safeFolder);
  if (!targetDir.startsWith(root)) {
    throw new Error("Invalid target directory");
  }
  await fs.mkdir(targetDir, { recursive: true });
  const targetFile = path.resolve(targetDir, randomName);
  if (!targetFile.startsWith(targetDir)) {
    throw new Error("Path traversal blocked");
  }
  await fs.writeFile(targetFile, params.buffer);

  return {
    storageKey,
    storageDriver: "local",
    publicUrl: `/api/media/file/${storageKey}`,
    sha256,
  };
}

export async function readStoredMedia(storageKey: string, driver: string): Promise<Buffer | null> {
  // Strictly enforce <folder>/<uuid>.<ext> format
  if (!/^[a-z0-9-_]+\/[a-f0-9-]+\.(jpg|jpeg|png|webp|gif|mp4|webm)$/i.test(storageKey)) {
    return null;
  }

  if (driver === "s3") {
    const s3 = getS3Client();
    if (!s3 || !process.env.S3_BUCKET) return null;
    const res = await s3.send(new GetObjectCommand({ Bucket: process.env.S3_BUCKET, Key: storageKey }));
    if (!res.Body) return null;
    const chunks: Uint8Array[] = [];
    for await (const chunk of res.Body as AsyncIterable<Uint8Array>) {
      chunks.push(chunk);
    }
    return Buffer.concat(chunks);
  }

  const root = getLocalStorageRoot();
  const resolved = path.resolve(root, storageKey);
  if (!resolved.startsWith(root + path.sep)) {
    return null;
  }
  try {
    return await fs.readFile(resolved);
  } catch {
    return null;
  }
}

export async function deleteStoredMedia(storageKey: string, driver: string): Promise<void> {
  if (!/^[a-z0-9-_]+\/[a-f0-9-]+\.(jpg|jpeg|png|webp|gif|mp4|webm)$/i.test(storageKey)) {
    return;
  }
  if (driver === "s3") {
    const s3 = getS3Client();
    if (!s3 || !process.env.S3_BUCKET) return;
    await s3.send(new DeleteObjectCommand({ Bucket: process.env.S3_BUCKET, Key: storageKey })).catch(() => undefined);
    return;
  }
  const root = getLocalStorageRoot();
  const resolved = path.resolve(root, storageKey);
  if (resolved.startsWith(root + path.sep)) {
    await fs.unlink(resolved).catch(() => undefined);
  }
}
