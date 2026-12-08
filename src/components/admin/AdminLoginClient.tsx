"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Globe, KeyRound, Lock, Moon, ShieldAlert, ShieldCheck, Sun } from "lucide-react";
import { setCachedCsrfToken } from "@/lib/admin-client";
import { useLanguage } from "@/components/LanguageProvider";
import { useTheme } from "@/components/ThemeProvider";
import { LANG_OPTIONS } from "@/lib/i18n";
import { getAdminDict } from "@/lib/i18n-admin";
import { buildAdminUrl } from "@/lib/admin-path";

export function AdminLoginClient({ adminBasePath }: { adminBasePath: string }) {
  const router = useRouter();
  const { lang, setLang } = useLanguage();
  const { theme, setTheme } = useTheme();
  const t = getAdminDict(lang).login;

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [mfaRequired, setMfaRequired] = useState(false);
  const [mfaCode, setMfaCode] = useState("");
  const [csrfToken, setCsrfToken] = useState("");
  const [resetMode, setResetMode] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setInfo("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || t.errGeneric);
        return;
      }

      if (data.csrfToken) {
        setCsrfToken(data.csrfToken);
        setCachedCsrfToken(data.csrfToken);
      }

      if (data.mfaRequired) {
        setMfaRequired(true);
      } else {
        router.replace(buildAdminUrl(adminBasePath));
      }
    } catch {
      setError(t.errServer);
    } finally {
      setLoading(false);
    }
  };

  const handleMfaVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/mfa/verify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-csrf-token": csrfToken,
        },
        body: JSON.stringify({ code: mfaCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || t.errMfa);
        return;
      }
      if (data.csrfToken) {
        setCachedCsrfToken(data.csrfToken);
      }
      router.replace(buildAdminUrl(adminBasePath));
    } catch {
      setError(t.errNetwork);
    } finally {
      setLoading(false);
    }
  };

  const handleResetRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setInfo("");
    try {
      const res = await fetch("/api/auth/password-reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: resetEmail }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || t.errGeneric);
      } else {
        setInfo(data.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)] flex flex-col">
      {/* Top Controls Bar */}
      <div className="w-full border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 sm:px-8 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
          <ShieldCheck className="w-4 h-4 text-[#0D8A9E] dark:text-[#1CB0C7]" />
          <span className="hidden sm:inline font-medium">{t.securityNote}</span>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Language Switcher */}
          <div className="inline-flex items-center border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-0.5">
            <Globe className="w-3.5 h-3.5 text-[#C5A15B] mx-1.5 hidden sm:block" />
            {LANG_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => setLang(opt.code)}
                className={`px-2 py-1 text-[11px] font-semibold transition-colors ${
                  lang === opt.code
                    ? "bg-[#C5A15B] text-[#101C2C]"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {opt.short}
              </button>
            ))}
          </div>

          {/* Theme Switcher */}
          <div className="inline-flex items-center border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-0.5">
            <button
              type="button"
              onClick={() => setTheme("light")}
              aria-label="Light mode"
              className={`p-1.5 transition-colors ${
                theme === "light" ? "bg-[#101C2C] text-[#F5F2EA]" : "text-[var(--text-secondary)]"
              }`}
            >
              <Sun className="w-3.5 h-3.5 text-[#C5A15B]" />
            </button>
            <button
              type="button"
              onClick={() => setTheme("dark")}
              aria-label="Dark mode"
              className={`p-1.5 transition-colors ${
                theme === "dark" ? "bg-[#C5A15B] text-[#101C2C]" : "text-[var(--text-secondary)]"
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Centered Login Card */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-2xl overflow-hidden">
          <div className="bg-[#0B1E33] text-[#F5F2EA] px-8 py-6 border-b-2 border-[#C5A15B] text-center space-y-3">
            <img src="/brand/turan-logo-light.svg" alt="TURAN MEDYA" className="h-12 mx-auto" />
            <p className="text-[10px] uppercase tracking-[0.22em] text-[#C5A15B] font-bold">
              {t.eyebrow}
            </p>
          </div>

          <div className="p-7 sm:p-8 space-y-6">
            <div className="space-y-1">
              <h1 className="font-serif text-2xl font-bold text-[var(--text-primary)]">
                {resetMode ? t.resetTitle : mfaRequired ? t.mfaTitle : t.title}
              </h1>
              <p className="text-xs text-[var(--text-muted)]">
                {resetMode ? t.resetDesc : mfaRequired ? t.mfaDesc : t.subtitle}
              </p>
            </div>

            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/50 text-red-600 dark:text-red-300 text-xs flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {info && (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/50 text-emerald-700 dark:text-emerald-300 text-xs">
                {info}
              </div>
            )}

            {resetMode ? (
              <form onSubmit={handleResetRequest} className="space-y-4">
                <input
                  type="email"
                  required
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder={t.resetEmailPlaceholder}
                  className="w-full px-4 py-2.5 text-sm bg-[var(--bg-elevated)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] border border-[var(--border-subtle)] focus:outline-none focus:border-[#0D8A9E]"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 text-xs uppercase tracking-widest font-bold bg-[#0D8A9E] text-white hover:opacity-95 disabled:opacity-60"
                >
                  {loading ? t.resetSending : t.resetSubmit}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setResetMode(false);
                    setError("");
                    setInfo("");
                  }}
                  className="w-full text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  {t.backToLogin}
                </button>
              </form>
            ) : mfaRequired ? (
              <form onSubmit={handleMfaVerify} className="space-y-4">
                <div className="flex items-center gap-2 text-[#0D8A9E] dark:text-[#C5A15B] text-xs font-semibold">
                  <KeyRound className="w-4 h-4" />
                  <span>TOTP / Recovery</span>
                </div>
                <input
                  type="text"
                  required
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value)}
                  placeholder="123456"
                  className="w-full px-4 py-3 text-center tracking-[0.3em] font-mono text-lg bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)] focus:outline-none focus:border-[#0D8A9E]"
                  autoFocus
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 text-xs uppercase tracking-widest font-bold bg-[#C5A15B] text-[#101C2C] hover:bg-[#D8BA7D] disabled:opacity-60"
                >
                  {loading ? t.mfaVerifying : t.mfaSubmit}
                </button>
              </form>
            ) : (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[var(--text-secondary)] font-semibold mb-1.5">
                    {t.identifierLabel}
                  </label>
                  <input
                    type="text"
                    required
                    autoComplete="username"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder={t.identifierPlaceholder}
                    className="w-full px-4 py-2.5 text-sm bg-[var(--bg-elevated)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] border border-[var(--border-subtle)] focus:outline-none focus:border-[#0D8A9E]"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-[var(--text-secondary)] font-semibold mb-1.5">
                    {t.passwordLabel}
                  </label>
                  <div className="relative">
                    <input
                      type={showPass ? "text" : "password"}
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={t.passwordPlaceholder}
                      className="w-full pl-4 pr-11 py-2.5 text-sm bg-[var(--bg-elevated)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] border border-[var(--border-subtle)] focus:outline-none focus:border-[#0D8A9E]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass(!showPass)}
                      aria-label={showPass ? t.hidePassword : t.showPassword}
                      className="absolute right-3 top-2.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    >
                      {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 text-xs uppercase tracking-widest font-bold bg-[#0D8A9E] hover:bg-[#0B7788] text-white inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
                >
                  <Lock className="w-4 h-4" />
                  <span>{loading ? t.submitting : t.submit}</span>
                </button>

                <div className="flex items-center justify-between pt-2 text-xs text-[var(--text-muted)]">
                  <button
                    type="button"
                    onClick={() => {
                      setResetMode(true);
                      setError("");
                      setInfo("");
                    }}
                    className="hover:text-[#0D8A9E] dark:hover:text-[#C5A15B]"
                  >
                    {t.forgotPassword}
                  </button>
                  <Link href="/" className="hover:text-[var(--text-primary)]">
                    {t.backToSite}
                  </Link>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
