import crypto from "node:crypto";
import { hash as argon2Hash, verify as argon2Verify } from "@node-rs/argon2";

const ARGON2_OPTIONS = {
  algorithm: 2 as const, // Algorithm.Argon2id
  memoryCost: 65536, // 64 MiB
  timeCost: 3,
  parallelism: 1,
};

function getMfaKey(): Buffer {
  const raw = process.env.MFA_ENCRYPTION_KEY || process.env.SESSION_SECRET || "";
  if (raw.length >= 64 && /^[0-9a-fA-F]+$/.test(raw.slice(0, 64))) {
    return Buffer.from(raw.slice(0, 64), "hex");
  }
  return crypto.createHash("sha256").update(raw || "dev-fallback-key-change-me").digest();
}

export async function hashPassword(password: string): Promise<string> {
  return argon2Hash(password, ARGON2_OPTIONS);
}

export async function verifyPassword(storedHash: string, candidatePassword: string): Promise<boolean> {
  try {
    return await argon2Verify(storedHash, candidatePassword);
  } catch {
    return false;
  }
}

export function generateSecureToken(byteLength = 32): string {
  return crypto.randomBytes(byteLength).toString("hex");
}

export function hashToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

export function hashIp(ip: string): string {
  const salt = process.env.SESSION_SECRET || "turan-ip-salt";
  return crypto.createHmac("sha256", salt).update(ip).digest("hex").slice(0, 32);
}

export function encryptSecret(plaintext: string): string {
  const key = getMfaKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return `${iv.toString("hex")}:${authTag.toString("hex")}:${encrypted.toString("hex")}`;
}

export function decryptSecret(payload: string): string {
  const parts = payload.split(":");
  if (parts.length !== 3) {
    throw new Error("Invalid encrypted secret format");
  }
  const [ivHex, tagHex, dataHex] = parts;
  const key = getMfaKey();
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, Buffer.from(ivHex, "hex"));
  decipher.setAuthTag(Buffer.from(tagHex, "hex"));
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(dataHex, "hex")),
    decipher.final(),
  ]);
  return decrypted.toString("utf8");
}

export function constantTimeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}
