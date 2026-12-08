import React, { Suspense } from "react";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getServerLang } from "@/lib/i18n-server";
import { getDict } from "@/lib/i18n";
import { PublicShell } from "@/components/PublicShell";
import { SearchClient } from "@/components/SearchClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Qidiruv va Arxiv",
  description: "TURAN MEDYA maqolalari, mualliflari, kategoriyalari va teglari bo‘yicha kengaytirilgan qidiruv.",
};

export default async function SearchPage() {
  const [categories, lang] = await Promise.all([
    prisma.category.findMany({
      where: { deletedAt: null, isActive: true },
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true, slug: true },
    }),
    getServerLang(),
  ]);
  const t = getDict(lang);

  return (
    <PublicShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <header className="border-b-2 border-[#101C2C] dark:border-[#C5A15B]/60 pb-4">
          <span className="text-xs uppercase tracking-[0.22em] text-[#C5A15B] font-semibold">
            {t.search.eyebrow}
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold mt-1">{t.search.title}</h1>
        </header>

        <Suspense fallback={<div className="py-10 text-sm text-[var(--text-muted)]">{t.search.loading}</div>}>
          <SearchClient categories={categories} />
        </Suspense>
      </div>
    </PublicShell>
  );
}
