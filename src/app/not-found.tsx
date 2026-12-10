import React from "react";
import Link from "next/link";
import { getServerLang } from "@/lib/i18n-server";
import { getDict } from "@/lib/i18n";
import { PublicShell } from "@/components/PublicShell";

export const dynamic = "force-dynamic";

export default async function NotFound() {
  const lang = await getServerLang();
  const t = getDict(lang);

  return (
    <PublicShell>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center space-y-5">
        <span className="text-xs uppercase tracking-[0.25em] text-[#C5A15B] font-semibold block">
          {t.notFound.eyebrow}
        </span>
        <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[var(--text-primary)]">
          {t.notFound.title}
        </h1>
        <p className="text-sm sm:text-base text-[var(--text-secondary)] max-w-xl mx-auto">
          {t.notFound.description}
        </p>
        <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="px-6 py-3 text-xs uppercase tracking-widest font-bold bg-[#101C2C] text-[#F5F2EA] dark:bg-[#C5A15B] dark:text-[#101C2C]"
          >
            {t.notFound.backHome}
          </Link>
          <Link
            href="/qidiruv"
            className="px-6 py-3 text-xs uppercase tracking-widest font-semibold border border-[var(--border-subtle)] hover:border-[#C5A15B]"
          >
            {t.notFound.searchLink}
          </Link>
        </div>
      </div>
    </PublicShell>
  );
}
