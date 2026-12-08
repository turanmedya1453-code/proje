"use client";

import React, { useState } from "react";
import { ShieldCheck, KeyRound, Lock } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { adminFetch, setCachedCsrfToken, type AdminUserSession } from "@/lib/admin-client";
import { useLanguage } from "@/components/LanguageProvider";
import { getAdminDict } from "@/lib/i18n-admin";

function SecurityContent({ session }: { session: AdminUserSession }) {
  const { lang } = useLanguage();
  const t = getAdminDict(lang).security;

  const [currentPassword, setCurrentPassword] = useState("");
  const [newUsername, setNewUsername] = useState(session.user?.username || "");
  const [newPassword, setNewPassword] = useState("");
  const [credMsg, setCredMsg] = useState("");
  const [credErr, setCredErr] = useState("");

  const [mfaEnabled, setMfaEnabled] = useState(Boolean(session.user?.mfaEnabled));
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [secretBase32, setSecretBase32] = useState("");
  const [recoveryCodes, setRecoveryCodes] = useState<string[]>([]);
  const [verifyCode, setVerifyCode] = useState("");
  const [disablePassword, setDisablePassword] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const handleUpdateCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setCredErr("");
    setCredMsg("");
    const res = await adminFetch("/api/auth/change-password", {
      method: "POST",
      body: JSON.stringify({
        currentPassword,
        newUsername: newUsername.trim(),
        newPassword: newPassword.trim(),
      }),
    });
    const d = await res.json();
    if (!res.ok) {
      setCredErr(d.error || "Error");
      return;
    }
    if (d.csrfToken) {
      setCachedCsrfToken(d.csrfToken);
    }
    setCurrentPassword("");
    setNewPassword("");
    setCredMsg(`${t.credentialsSaved} (@${d.username})`);
  };

  const startEnrollment = async () => {
    setErr("");
    setMsg("");
    const res = await adminFetch("/api/auth/mfa/setup", { method: "POST" });
    const d = await res.json();
    if (!res.ok) {
      setErr(d.error || "Error");
      return;
    }
    setQrDataUrl(d.qrDataUrl);
    setSecretBase32(d.secretBase32);
    setRecoveryCodes(d.recoveryCodes || []);
  };

  const confirmMfa = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    const res = await adminFetch("/api/auth/mfa/setup", {
      method: "PUT",
      body: JSON.stringify({ code: verifyCode }),
    });
    const d = await res.json();
    if (!res.ok) {
      setErr(d.error || "Error");
      return;
    }
    setMfaEnabled(true);
    setQrDataUrl("");
    setMsg(t.mfaEnabledMsg);
  };

  const disableMfa = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    const res = await adminFetch("/api/auth/mfa/setup", {
      method: "DELETE",
      body: JSON.stringify({ password: disablePassword }),
    });
    const d = await res.json();
    if (!res.ok) {
      setErr(d.error || "Error");
      return;
    }
    setMfaEnabled(false);
    setDisablePassword("");
    setMsg(t.mfaDisabledMsg);
  };

  const inpCls = "w-full px-3 py-2 text-xs bg-[var(--bg-elevated)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] border border-[var(--border-subtle)]";

  return (
    <div className="max-w-2xl space-y-6">
      {/* Credentials (Username + Strong Password) */}
      <form onSubmit={handleUpdateCredentials} className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <Lock className="w-5 h-5 text-[#0D8A9E] dark:text-[#1CB0C7]" />
          <h2 className="font-serif text-xl font-bold">{t.credentialsTitle}</h2>
        </div>
        <p className="text-xs text-[var(--text-muted)]">{t.credentialsDesc}</p>

        {credErr && <div className="p-3 bg-red-500/10 border border-red-500/50 text-red-500 text-xs">{credErr}</div>}
        {credMsg && <div className="p-3 bg-emerald-500/10 border border-emerald-500/50 text-emerald-600 dark:text-emerald-300 text-xs">{credMsg}</div>}

        <div>
          <label className="block text-xs font-semibold mb-1">{t.currentPasswordLabel}</label>
          <input
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="••••••••••••"
            className={inpCls}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">{t.newUsernameLabel}</label>
            <input
              type="text"
              value={newUsername}
              onChange={(e) => setNewUsername(e.target.value)}
              placeholder={t.newUsernamePlaceholder}
              className={inpCls}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">{t.newPasswordLabel}</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder={t.newPasswordPlaceholder}
              className={inpCls}
            />
          </div>
        </div>

        <button type="submit" className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold bg-[#0D8A9E] text-white hover:opacity-95">
          <Lock className="w-3.5 h-3.5" />
          <span>{t.updateCredentialsBtn}</span>
        </button>
      </form>

      {err && <div className="p-3 bg-red-500/10 border border-red-500/50 text-red-500 text-xs">{err}</div>}
      {msg && <div className="p-3 bg-emerald-500/10 border border-emerald-500/50 text-emerald-600 dark:text-emerald-300 text-xs">{msg}</div>}

      {/* MFA Card */}
      <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-[#C5A15B]" />
            <h2 className="font-serif text-xl font-bold">{t.mfaTitle}</h2>
          </div>
          <span className={`px-2.5 py-0.5 text-xs font-bold ${mfaEnabled ? "bg-emerald-700 text-white" : "bg-amber-600 text-white"}`}>
            {mfaEnabled ? t.mfaActive : t.mfaOff}
          </span>
        </div>

        <p className="text-xs text-[var(--text-muted)]">{t.mfaDesc}</p>

        {!mfaEnabled && !qrDataUrl && (
          <button type="button" onClick={startEnrollment} className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold bg-[#C5A15B] text-[#101C2C]">
            <KeyRound className="w-4 h-4" />
            <span>{t.mfaStartBtn}</span>
          </button>
        )}

        {qrDataUrl && (
          <form onSubmit={confirmMfa} className="space-y-4 pt-3 border-t border-[var(--border-subtle)]">
            <div className="flex flex-col sm:flex-row gap-5 items-center">
              <img src={qrDataUrl} alt="MFA QR Code" className="border border-[#C5A15B] p-1 bg-white" />
              <div className="space-y-2 text-xs">
                <p className="font-semibold">{t.mfaStep1}</p>
                <p>{t.mfaManual} <code className="font-mono bg-[var(--bg-elevated)] px-1.5 py-0.5">{secretBase32}</code></p>
                {recoveryCodes.length > 0 && (
                  <div className="pt-2">
                    <p className="font-semibold text-amber-500">{t.mfaRecoveryTitle}</p>
                    <div className="grid grid-cols-2 gap-1 font-mono mt-1">
                      {recoveryCodes.map((c) => <span key={c}>{c}</span>)}
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                required
                value={verifyCode}
                onChange={(e) => setVerifyCode(e.target.value)}
                placeholder={t.mfaCodePlaceholder}
                className="px-4 py-2 text-sm bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)]"
              />
              <button type="submit" className="px-5 py-2 text-xs font-bold bg-[#C5A15B] text-[#101C2C]">
                {t.mfaConfirmBtn}
              </button>
            </div>
          </form>
        )}

        {mfaEnabled && (
          <form onSubmit={disableMfa} className="pt-4 border-t border-[var(--border-subtle)] space-y-3">
            <p className="text-xs font-semibold">{t.mfaDisableLabel}</p>
            <div className="flex gap-2">
              <input
                type="password"
                required
                value={disablePassword}
                onChange={(e) => setDisablePassword(e.target.value)}
                placeholder={t.mfaCurrentPassPlaceholder}
                className="px-3 py-2 text-xs bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)]"
              />
              <button type="submit" className="px-4 py-2 text-xs bg-red-600 text-white">
                {t.mfaDisableBtn}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default function AdminSecurityPage() {
  const { lang } = useLanguage();
  const t = getAdminDict(lang).security;

  return (
    <AdminShell title={t.title} subtitle={t.subtitle}>
      {(session) => <SecurityContent session={session} />}
    </AdminShell>
  );
}
