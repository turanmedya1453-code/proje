import * as OTPAuth from "otpauth";
import QRCode from "qrcode";
import { decryptSecret, encryptSecret, generateSecureToken, hashPassword, verifyPassword } from "./crypto";

export interface MfaEnrollmentPayload {
  secretBase32: string;
  encryptedSecret: string;
  otpauthUri: string;
  qrDataUrl: string;
  recoveryCodes: string[];
  recoveryCodeHashes: string[];
}

export async function generateMfaEnrollment(email: string): Promise<MfaEnrollmentPayload> {
  const secret = new OTPAuth.Secret({ size: 20 });
  const totp = new OTPAuth.TOTP({
    issuer: "TURAN MEDYA",
    label: email,
    algorithm: "SHA1",
    digits: 6,
    period: 30,
    secret,
  });

  const otpauthUri = totp.toString();
  const qrDataUrl = await QRCode.toDataURL(otpauthUri, {
    width: 220,
    margin: 2,
    color: {
      dark: "#101C2C",
      light: "#FFFFFF",
    },
  });

  const recoveryCodes: string[] = [];
  const recoveryCodeHashes: string[] = [];
  for (let i = 0; i < 6; i++) {
    const raw = generateSecureToken(4).toUpperCase();
    const formatted = `${raw.slice(0, 4)}-${raw.slice(4, 8)}`;
    recoveryCodes.push(formatted);
    recoveryCodeHashes.push(await hashPassword(formatted));
  }

  return {
    secretBase32: secret.base32,
    encryptedSecret: encryptSecret(secret.base32),
    otpauthUri,
    qrDataUrl,
    recoveryCodes,
    recoveryCodeHashes,
  };
}

export function verifyTotpCode(encryptedSecret: string, code: string): boolean {
  try {
    const cleanCode = code.replace(/\s+/g, "").trim();
    if (!/^\d{6}$/.test(cleanCode)) return false;
    const secretBase32 = decryptSecret(encryptedSecret);
    const totp = new OTPAuth.TOTP({
      issuer: "TURAN MEDYA",
      algorithm: "SHA1",
      digits: 6,
      period: 30,
      secret: OTPAuth.Secret.fromBase32(secretBase32),
    });
    const delta = totp.validate({ token: cleanCode, window: 1 });
    return delta !== null;
  } catch {
    return false;
  }
}

export async function verifyAndConsumeRecoveryCode(
  storedHashesJson: string | null,
  candidateCode: string
): Promise<{ valid: boolean; remainingHashesJson: string | null }> {
  if (!storedHashesJson) return { valid: false, remainingHashesJson: storedHashesJson };
  try {
    const hashes = JSON.parse(storedHashesJson) as string[];
    const normalized = candidateCode.trim().toUpperCase();
    for (let i = 0; i < hashes.length; i++) {
      if (await verifyPassword(hashes[i], normalized)) {
        const remaining = hashes.filter((_, idx) => idx !== i);
        return { valid: true, remainingHashesJson: JSON.stringify(remaining) };
      }
    }
  } catch {
    return { valid: false, remainingHashesJson: storedHashesJson };
  }
  return { valid: false, remainingHashesJson: storedHashesJson };
}
