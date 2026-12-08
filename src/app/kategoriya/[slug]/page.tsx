import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ARTICLE_CARD_SELECT } from "@/lib/public-data";
import { getServerLang } from "@/lib/i18n-server";
import { getDict, translateCategoryName } from "@/lib/i18n";
import { PublicShell } from "@/components/PublicShell";
import { ArticleCard } from "@/components/ArticleCard";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cat = await prisma.category.findFirst({
    where: { slug, deletedAt: null, isActive: true },
  });
  if (!cat) return { title: "Bo‘lim topilmadi" };
  return {
    title: cat.name,
    description: cat.description || `${cat.name} bo‘limidagi so‘nggi maqola va tahlillar — TURAN MEDYA`,
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page || 1) || 1);
  const pageSize = 9;
  const lang = await getServerLang();
  const t = getDict(lang);

  const category = await prisma.category.findFirst({
    where: { slug, deletedAt: null, isActive: true },
    include: {
      children: { where: { deletedAt: null, isActive: true } },
    },
  });

  if (!category) {
    notFound();
  }

  const categoryIds = [category.id, ...category.children.map((c) => c.id)];
  const where = {
    status: "PUBLISHED",
    deletedAt: null,
    categoryId: { in: categoryIds },
  };

  const [total, articles] = await Promise.all([
    prisma.article.count({ where }),
    prisma.article.findMany({
      where,
      orderBy: [{ publishedAt: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: ARTICLE_CARD_SELECT,
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const displayCategoryName = translateCategoryName(category.slug, category.name, lang);

  return (
    <PublicShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <header className="border-b-2 border-[#101C2C] dark:border-[#C5A15B]/60 pb-6 space-y-3">
          <span className="text-xs uppercase tracking-[0.22em] text-[#C5A15B] font-semibold">
            {t.category.archiveEyebrow}
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold">{displayCategoryName}</h1>
          {category.description && lang === "uz" && (
            <p className="text-base text-[var(--text-secondary)] max-w-3xl">{category.description}</p>
          )}
          {category.children.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2">
              {category.children.map((sub) => (
                <Link
                  key={sub.id}
                  href={`/kategoriya/${sub.slug}`}
                  className="px-3 py-1 text-xs border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[#C5A15B]"
                >
                  {translateCategoryName(sub.slug, sub.name, lang)}
                </Link>
              ))}
            </div>
          )}
        </header>

        {articles.length === 0 ? (
          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-10 text-center text-sm text-[var(--text-muted)]">
            {t.category.empty}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map((art) => (
              <ArticleCard key={art.id} article={art} />
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 pt-6">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <Link
                key={p}
                href={`/kategoriya/${slug}?page=${p}`}
                className={`px-3.5 py-1.5 text-xs border ${
                  p === page
                    ? "bg-[#101C2C] text-[#F5F2EA] border-[#101C2C] dark:bg-[#C5A15B] dark:text-[#101C2C]"
                    : "border-[var(--border-subtle)] hover:border-[#C5A15B]"
                }`}
              >
                {p}
              </Link>
            ))}
          </div>
        )}
      </div>
    </PublicShell>
  );
}
