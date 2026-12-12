"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Feather, Gamepad2, Globe, Menu, Moon, Search, Sun, X } from "lucide-react";
import { useTheme } from "./ThemeProvider";
import { useLanguage } from "./LanguageProvider";
import { LANG_OPTIONS, translateCategoryName } from "@/lib/i18n";

interface NavCategory {
  id: string;
  name: string;
  slug: string;
}

export function SiteHeader({
  siteName,
  siteTagline,
  categories,
}: {
  siteName: string;
  siteTagline: string;
  categories: NavCategory[];
}) {
  const { theme, setTheme } = useTheme();
  const { lang, setLang, t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const pathname = usePathname();
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    setSearchOpen(false);
    router.push(`/qidiruv?q=${encodeURIComponent(q)}`);
  };

  const taglineDisplay = lang === "uz" && siteTagline ? siteTagline : t.header.defaultTagline;

  return (
    <header className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] transition-colors">
      {/* Top Utility Strip */}
      <div className="bg-[#091524] text-[#F5F2EA] text-xs border-b border-[#C5A15B]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="inline-block w-2 h-2 bg-[#C5A15B] shrink-0" />
            <span className="tracking-wider uppercase text-[11px] text-[#D8BA7D] font-semibold shrink-0">
              {t.header.independentMedia}
            </span>
            <span className="hidden md:inline text-[#9299A3] shrink-0">|</span>
            <span className="hidden md:inline text-[#D4D0C5] truncate">{taglineDisplay}</span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/muallif-qalamidan"
              className="hidden sm:inline-flex items-center gap-1.5 text-[#D8BA7D] hover:text-white transition-colors font-medium"
            >
              <Feather className="w-3.5 h-3.5" />
              <span>{t.header.authorColumn}</span>
            </Link>

            {/* Language Selector Buttons */}
            <div
              role="group"
              aria-label={t.header.languageLabel}
              className="inline-flex items-center border border-[#243A57] bg-[#101C2C] p-0.5"
            >
              <Globe className="w-3.5 h-3.5 text-[#C5A15B] mx-1.5 hidden sm:block" />
              {LANG_OPTIONS.map((opt) => {
                const active = lang === opt.code;
                return (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => setLang(opt.code)}
                    title={opt.label}
                    aria-label={opt.label}
                    aria-pressed={active}
                    className={`px-2 py-0.5 text-[11px] font-semibold tracking-wider transition-colors ${
                      active
                        ? "bg-[#C5A15B] text-[#101C2C]"
                        : "text-[#D4D0C5] hover:text-white hover:bg-[#1B2F47]"
                    }`}
                  >
                    {opt.short}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Masthead */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-5 grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-4">
        <div className="justify-self-start flex items-center">
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[#C5A15B]"
            aria-label={t.header.openMenuAria}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        <Link href="/" className="justify-self-center flex items-center justify-center group shrink-0" aria-label={siteName}>
          <img
            src="/brand/turan-logo.svg"
            alt={siteName}
            className="h-11 sm:h-14 w-auto block dark:hidden"
          />
          <img
            src="/brand/turan-logo-light.svg"
            alt={siteName}
            className="h-11 sm:h-14 w-auto hidden dark:block"
          />
        </Link>

        <div className="justify-self-end flex items-center gap-2 sm:gap-3">
          {/* Light / Dark Theme Segmented Toggle Buttons */}
          <div
            role="group"
            aria-label={t.header.toggleThemeAria}
            className="inline-flex items-center border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-0.5"
          >
            <button
              type="button"
              onClick={() => setTheme("light")}
              aria-pressed={theme === "light"}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                theme === "light"
                  ? "bg-[#101C2C] text-[#F5F2EA]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              <Sun className="w-3.5 h-3.5 text-[#C5A15B]" />
              <span className="hidden sm:inline">{t.header.lightMode}</span>
            </button>
            <button
              type="button"
              onClick={() => setTheme("dark")}
              aria-pressed={theme === "dark"}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                theme === "dark"
                  ? "bg-[#C5A15B] text-[#101C2C]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.header.darkMode}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setSearchOpen(!searchOpen)}
            aria-expanded={searchOpen}
            className="inline-flex items-center gap-2 px-3 py-2 text-xs uppercase tracking-wider font-semibold text-[var(--text-primary)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[#C5A15B] transition-colors"
          >
            <Search className="w-4 h-4 text-[#C5A15B]" />
            <span className="hidden sm:inline">{t.header.search}</span>
          </button>
        </div>
      </div>

      {/* Inline Search Drawer */}
      {searchOpen && (
        <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
          <form onSubmit={handleSearch} className="max-w-4xl mx-auto px-4 py-3 flex gap-2">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.header.searchPlaceholder}
              className="flex-1 px-4 py-2 text-sm bg-[var(--bg-surface)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] border border-[var(--border-subtle)] focus:outline-none focus:border-[#C5A15B]"
              autoFocus
            />
            <button
              type="submit"
              className="px-5 py-2 text-xs uppercase tracking-wider font-semibold bg-[#C5A15B] text-[#101C2C] hover:bg-[#D8BA7D] transition-colors"
            >
              {t.header.searchSubmit}
            </button>
          </form>
        </div>
      )}

      {/* Primary Desktop Navigation (matching editorial navy bar + teal active highlight) */}
      <nav
        aria-label="Asosiy navigatsiya"
        className="hidden lg:block bg-[#0B1E33] text-[#F5F2EA] border-t border-[#C5A15B]/30"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <ul className="flex flex-wrap items-stretch text-[12px] xl:text-[13px] font-medium">
            <li>
              <Link
                href="/"
                className={`block px-3 xl:px-3.5 py-2.5 border-b-2 transition-colors whitespace-nowrap ${
                  pathname === "/"
                    ? "bg-[#0D8A9E] text-white border-[#C5A15B] font-semibold"
                    : "border-transparent text-[#F5F2EA]/90 hover:bg-[#14304E] hover:text-white"
                }`}
              >
                {t.header.home}
              </Link>
            </li>
            {categories.map((cat) => {
              const target =
                cat.slug === "mualliflik-maqolalari"
                  ? "/muallif-qalamidan"
                  : `/kategoriya/${cat.slug}`;
              const active =
                pathname === target ||
                (cat.slug === "mualliflik-maqolalari" && pathname === "/kategoriya/mualliflik-maqolalari");
              return (
                <li key={cat.id}>
                  <Link
                    href={target}
                    className={`block px-2.5 xl:px-3.5 py-2.5 border-b-2 transition-colors whitespace-nowrap ${
                      active
                        ? "bg-[#0D8A9E] text-white border-[#C5A15B] font-semibold"
                        : "border-transparent text-[#F5F2EA]/90 hover:bg-[#14304E] hover:text-white"
                    }`}
                  >
                    {translateCategoryName(cat.slug, cat.name, lang)}
                  </Link>
                </li>
              );
            })}
            <li>
              <Link
                href="/biz-haqimizda"
                className={`block px-2.5 xl:px-3.5 py-2.5 border-b-2 transition-colors whitespace-nowrap ${
                  pathname === "/biz-haqimizda"
                    ? "bg-[#0D8A9E] text-white border-[#C5A15B] font-semibold"
                    : "border-transparent text-[#F5F2EA]/90 hover:bg-[#14304E] hover:text-white"
                }`}
              >
                {t.header.about}
              </Link>
            </li>
            <li>
              <Link
                href="/aloqa"
                className={`block px-2.5 xl:px-3.5 py-2.5 border-b-2 transition-colors whitespace-nowrap ${
                  pathname === "/aloqa"
                    ? "bg-[#0D8A9E] text-white border-[#C5A15B] font-semibold"
                    : "border-transparent text-[#F5F2EA]/90 hover:bg-[#14304E] hover:text-white"
                }`}
              >
                {t.header.contact}
              </Link>
            </li>
            <li className="ml-auto flex items-center py-1 pl-2">
              <Link
                href="/oyunlar"
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[12px] font-bold uppercase tracking-wider border transition-all whitespace-nowrap ${
                  pathname === "/oyunlar" || pathname.startsWith("/oyunlar/")
                    ? "bg-[#C5A15B] text-[#090B0E] border-[#F5E6C4] shadow-md shadow-[#C5A15B]/30"
                    : "bg-gradient-to-r from-[#6B1324] via-[#8A1C32] to-[#6B1324] text-[#F8E7BF] border-[#C5A15B] hover:brightness-115 shadow-sm shadow-[#C5A15B]/20"
                }`}
              >
                <Gamepad2 className="w-3.5 h-3.5 text-[#E7C679]" />
                <span>{t.header.games}</span>
              </Link>
            </li>
          </ul>
        </div>
      </nav>

      {/* Always-Visible Mobile/Tablet Category Strip + Highlighted OYUNLAR Button */}
      <div className="lg:hidden bg-[#0B1E33] text-[#F5F2EA] border-t border-[#C5A15B]/30 flex items-center">
        <div className="flex-1 flex items-center overflow-x-auto no-scrollbar px-2 text-xs font-medium">
          <Link
            href="/"
            className={`px-2.5 py-2 whitespace-nowrap border-b-2 ${
              pathname === "/"
                ? "border-[#C5A15B] text-[#D8BA7D] font-semibold"
                : "border-transparent text-[#F5F2EA]/90"
            }`}
          >
            {t.header.home}
          </Link>
          {categories.map((cat) => {
            const target =
              cat.slug === "mualliflik-maqolalari"
                ? "/muallif-qalamidan"
                : `/kategoriya/${cat.slug}`;
            const active = pathname === target;
            return (
              <Link
                key={cat.id}
                href={target}
                className={`px-2.5 py-2 whitespace-nowrap border-b-2 ${
                  active
                    ? "border-[#C5A15B] text-[#D8BA7D] font-semibold"
                    : "border-transparent text-[#F5F2EA]/90"
                }`}
              >
                {translateCategoryName(cat.slug, cat.name, lang)}
              </Link>
            );
          })}
        </div>
        <div className="shrink-0 px-2 py-1 border-l border-[#C5A15B]/40 bg-[#091524]">
          <Link
            href="/oyunlar"
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider border whitespace-nowrap ${
              pathname === "/oyunlar" || pathname.startsWith("/oyunlar/")
                ? "bg-[#C5A15B] text-[#090B0E] border-[#F5E6C4]"
                : "bg-gradient-to-r from-[#6B1324] to-[#8A1C32] text-[#F8E7BF] border-[#C5A15B]"
            }`}
          >
            <Gamepad2 className="w-3.5 h-3.5 text-[#E7C679]" />
            <span>{t.header.games}</span>
          </Link>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-4 space-y-2">
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className={`block py-2 border-b border-[var(--border-subtle)] font-medium ${
              pathname === "/" ? "text-[#0D8A9E] dark:text-[#C5A15B] font-semibold" : ""
            }`}
          >
            {t.header.home}
          </Link>
          {categories.map((cat) => {
            const target =
              cat.slug === "mualliflik-maqolalari"
                ? "/muallif-qalamidan"
                : `/kategoriya/${cat.slug}`;
            return (
              <Link
                key={cat.id}
                href={target}
                onClick={() => setMobileOpen(false)}
                className={`block py-2 border-b border-[var(--border-subtle)] font-medium ${
                  pathname === target ? "text-[#0D8A9E] dark:text-[#C5A15B] font-semibold" : ""
                }`}
              >
                {translateCategoryName(cat.slug, cat.name, lang)}
              </Link>
            );
          })}
          <Link
            href="/biz-haqimizda"
            onClick={() => setMobileOpen(false)}
            className="block py-2 border-b border-[var(--border-subtle)] font-medium"
          >
            {t.header.about}
          </Link>
          <Link
            href="/aloqa"
            onClick={() => setMobileOpen(false)}
            className="block py-2 border-b border-[var(--border-subtle)] font-medium"
          >
            {t.header.contact}
          </Link>
          <Link
            href="/oyunlar"
            onClick={() => setMobileOpen(false)}
            className="flex items-center justify-between py-2.5 px-3 bg-gradient-to-r from-[#6B1324] to-[#8A1C32] text-[#F8E7BF] border border-[#C5A15B] font-bold uppercase tracking-wider text-xs"
          >
            <span className="inline-flex items-center gap-2">
              <Gamepad2 className="w-4 h-4 text-[#C5A15B]" />
              <span>{t.header.games} — 1453 Fetih Yolunda</span>
            </span>
          </Link>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5">
              {LANG_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => {
                    setLang(opt.code);
                    setMobileOpen(false);
                  }}
                  className={`px-2.5 py-1 text-xs font-semibold border ${
                    lang === opt.code
                      ? "bg-[#C5A15B] text-[#101C2C] border-[#C5A15B]"
                      : "border-[var(--border-subtle)] text-[var(--text-secondary)]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
