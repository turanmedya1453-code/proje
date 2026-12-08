import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Feather, ShieldAlert } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ARTICLE_CARD_SELECT } from "@/lib/public-data";
import { getServerLang } from "@/lib/i18n-server";
import { getDict } from "@/lib/i18n";
import { translateAuthorProfile } from "@/lib/i18n-content";
import { PublicShell } from "@/components/PublicShell";
import { ArticleCard } from "@/components/ArticleCard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "TURAN MEDYA | MUALLIF QALAMIDAN",
  description:
    "Platforma asoschisi va mualliflarning shaxsiy fikrlari, strategik qarashlari, siyosiy tahlillari va original tadqiqotlari.",
};

export default async function AuthorColumnPage() {
  const lang = await getServerLang();
  const t = getDict(lang);

  const [chiefAuthor, columns] = await Promise.all([
    prisma.author.findFirst({ where: { isChiefAuthor: true, deletedAt: null, isActive: true } }),
    prisma.article.findMany({
      where: {
        status: "PUBLISHED",
        deletedAt: null,
        OR: [{ isAuthorColumn: true }, { articleType: "OPINION" }],
      },
      orderBy: { publishedAt: "desc" },
      select: ARTICLE_CARD_SELECT,
    }),
  ]);

  return (
    <PublicShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
        <section className="bg-[#101C2C] text-[#F5F2EA] border border-[#C5A15B]/50 p-8 sm:p-12 space-y-6">
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-[#C5A15B] font-semibold">
            <Feather className="w-4 h-4" />
            <span>{t.author.columnEyebrow}</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold max-w-4xl leading-tight">
            {t.author.columnTitle}
          </h1>
          <div className="flex items-start gap-3 p-4 bg-[#171B22] border-l-2 border-[#C5A15B] text-xs sm:text-sm text-[#D4D0C5] max-w-3xl">
            <ShieldAlert className="w-5 h-5 text-[#C5A15B] shrink-0 mt-0.5" />
            <p>
              <strong>{t.author.columnDisclaimerLead}</strong> {t.author.columnDisclaimerBody}
            </p>
          </div>

          {chiefAuthor && (
            <div className="pt-4 border-t border-[#243A57] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                {chiefAuthor.avatarUrl && (
                  <img
                    src={chiefAuthor.avatarUrl}
                    alt={chiefAuthor.name}
                    className="w-16 h-16 object-cover border border-[#C5A15B]"
                  />
                )}
                <div>
                  <span className="font-serif text-xl font-bold block">{chiefAuthor.name}</span>
                  <span className="text-xs text-[#C5A15B]">
                    {translateAuthorProfile(chiefAuthor.slug, chiefAuthor, lang).title}
                  </span>
                </div>
              </div>
              <Link
                href={`/muallif/${chiefAuthor.slug}`}
                className="px-5 py-2.5 text-xs uppercase tracking-widest font-semibold bg-[#C5A15B] text-[#101C2C] hover:bg-[#D8BA7D] self-start sm:self-center"
              >
                {t.author.goToProfile}
              </Link>
            </div>
          )}
        </section>

        {columns.length === 0 ? (
          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-10 text-center text-sm text-[var(--text-muted)]">
            {t.author.columnEmpty}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {columns.map((col) => (
              <ArticleCard key={col.id} article={col} variant="opinion" />
            ))}
          </div>
        )}
      </div>
    </PublicShell>
  );
}
