"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  Image as ImageIcon,
  FolderTree,
  Users,
  MessageSquare,
  Mail,
  Settings,
  ShieldCheck,
  History,
  LogOut,
  ExternalLink,
  UserCog,
  Sun,
  Moon,
  Menu,
  X,
  Globe,
  Activity,
} from "lucide-react";
import { adminFetch, fetchSession, type AdminUserSession } from "@/lib/admin-client";
import { useTheme } from "@/components/ThemeProvider";
import { useLanguage } from "@/components/LanguageProvider";
import { LANG_OPTIONS } from "@/lib/i18n";
import { getAdminDict } from "@/lib/i18n-admin";
import { useAdminPath } from "./AdminPathContext";

export function AdminShell({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: (session: AdminUserSession) => React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const { lang, setLang } = useLanguage();
  const { href } = useAdminPath();
  const t = getAdminDict(lang).shell;

  const [session, setSession] = useState<AdminUserSession | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems: {
    sub: string;
    label: string;
    icon: React.ReactNode;
    permission?: string;
    superAdminOnly?: boolean;
  }[] = [
    { sub: "", label: t.nav.dashboard, icon: <LayoutDashboard className="w-4 h-4" />, permission: "articles.read" },
    { sub: "/analytics", label: t.nav.analytics, icon: <Activity className="w-4 h-4" />, permission: "analytics.read", superAdminOnly: true },
    { sub: "/articles", label: t.nav.articles, icon: <FileText className="w-4 h-4" />, permission: "articles.read" },
    { sub: "/media", label: t.nav.media, icon: <ImageIcon className="w-4 h-4" />, permission: "media.read" },
    { sub: "/categories", label: t.nav.categories, icon: <FolderTree className="w-4 h-4" />, permission: "categories.manage" },
    { sub: "/authors", label: t.nav.authors, icon: <Users className="w-4 h-4" />, permission: "authors.manage" },
    { sub: "/comments", label: t.nav.comments, icon: <MessageSquare className="w-4 h-4" />, permission: "comments.moderate" },
    { sub: "/newsletter", label: t.nav.newsletter, icon: <Mail className="w-4 h-4" />, permission: "newsletter.manage" },
    { sub: "/settings", label: t.nav.settings, icon: <Settings className="w-4 h-4" />, permission: "settings.manage" },
    { sub: "/users", label: t.nav.users, icon: <UserCog className="w-4 h-4" />, permission: "users.manage" },
    { sub: "/security", label: t.nav.security, icon: <ShieldCheck className="w-4 h-4" /> },
    { sub: "/audit", label: t.nav.audit, icon: <History className="w-4 h-4" />, permission: "audit.read" },
  ];

  useEffect(() => {
    let active = true;
    fetchSession().then((s) => {
      if (!active) return;
      if (!s.authenticated) {
        router.replace(href("/login"));
        return;
      }
      setSession(s);
    });
    return () => {
      active = false;
    };
  }, [router, href]);

  const handleLogout = async () => {
    await adminFetch("/api/auth/logout", { method: "POST" });
    router.replace(href("/login"));
  };

  if (!session || !session.authenticated || !session.user) {
    return (
      <div className="min-h-screen bg-[#0B1E33] text-[#F5F2EA] flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 border-2 border-[#C5A15B] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs uppercase tracking-[0.2em] text-[#C5A15B]">{t.loading}</p>
        </div>
      </div>
    );
  }

  const perms = new Set(session.permissions || []);
  const isSuperAdmin = session.user?.roleName === "SUPER_ADMIN";
  const visibleNav = navItems.filter(
    (item) => (!item.permission || perms.has(item.permission)) && (!item.superAdminOnly || isSuperAdmin)
  );

  return (
    <div className="min-h-screen flex bg-[var(--bg-page)] text-[var(--text-primary)]">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-72 shrink-0 bg-[#0B1E33] text-[#F5F2EA] border-r border-[#C5A15B]/30 flex flex-col transition-transform duration-200 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="p-5 border-b border-[#243A57] flex items-center justify-between">
          <div>
            <img src="/brand/turan-logo-light.svg" alt="TURAN MEDYA" className="h-10 w-auto" />
            <span className="mt-2 inline-block px-2 py-0.5 text-[10px] uppercase tracking-[0.18em] bg-[#0D8A9E]/25 text-[#1CB0C7] border border-[#1CB0C7]/40 font-semibold">
              {t.portalBadge}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1 text-[#9299A3]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {visibleNav.map((item) => {
            const target = href(item.sub);
            const active =
              item.sub === ""
                ? pathname === target || pathname === "/admin"
                : pathname === target || pathname.startsWith(target + "/") || pathname.startsWith(`/admin${item.sub}`);
            return (
              <Link
                key={item.sub || "root"}
                href={target}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 text-sm transition-colors border-l-2 ${
                  active
                    ? "bg-[#0D8A9E] text-white border-[#C5A15B] font-semibold"
                    : "border-transparent text-[#D4D0C5] hover:bg-[#14304E] hover:text-white"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#243A57] space-y-3 bg-[#081320]">
          <div className="text-xs">
            <p className="font-semibold text-[#F5F2EA]">{session.user.fullName}</p>
            <p className="text-[#C5A15B] text-[11px] uppercase tracking-wider">
              {session.user.roleDisplayName} (@{session.user.username})
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs border border-[#243A57] text-[#D4D0C5] hover:border-[#C5A15B]"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>{t.viewSite}</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs bg-red-950/70 border border-red-800/60 text-red-200 hover:bg-red-900/80"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{t.logout}</span>
            </button>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-[var(--bg-surface)] border-b border-[var(--border-subtle)] px-4 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 border border-[var(--border-subtle)]"
              aria-label={t.openMenuAria}
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="font-serif text-xl sm:text-2xl font-bold text-[var(--text-primary)]">{title}</h1>
              {subtitle && <p className="text-xs text-[var(--text-muted)]">{subtitle}</p>}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {actions}

            {/* 4-Language Switcher in Admin Header */}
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

            {/* Dark/Light Theme Segmented Buttons */}
            <div
              role="group"
              aria-label={t.switchThemeAria}
              className="inline-flex items-center border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-0.5"
            >
              <button
                type="button"
                onClick={() => setTheme("light")}
                className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold transition-colors ${
                  theme === "light" ? "bg-[#101C2C] text-[#F5F2EA]" : "text-[var(--text-secondary)]"
                }`}
              >
                <Sun className="w-3.5 h-3.5 text-[#C5A15B]" />
                <span className="hidden sm:inline">{t.light}</span>
              </button>
              <button
                type="button"
                onClick={() => setTheme("dark")}
                className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold transition-colors ${
                  theme === "dark" ? "bg-[#C5A15B] text-[#101C2C]" : "text-[var(--text-secondary)]"
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t.dark}</span>
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">{children(session)}</main>
      </div>
    </div>
  );
}
