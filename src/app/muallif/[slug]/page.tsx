import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Globe, Mail } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ARTICLE_CARD_SELECT } from "@/lib/public-data";
import { getServerLang } from "@/lib/i18n-server";
import { getDict } from "@/lib/i18n";
import { translateAuthorProfile } from "@/lib/i18n-content";
import { PublicShell } from "@/components/PublicShell";
import { ArticleCard } from "@/components/ArticleCard";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const author = await prisma.author.findFirst({ where: { slug, deletedAt: null } });
  if (!author) return { title: "Muallif topilmadi" };
  return {
    title: `${author.name} — Muallif profili`,
    description: author.bio.slice(0, 160),
  };
}

export default async function AuthorProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const lang = await getServerLang();
  const t = getDict(lang);

  const author = await prisma.author.findFirst({
    where: { slug, deletedAt: null, isActive: true },
  });

  if (!author) {
    notFound();
  }

  const articles = await prisma.article.findMany({
    where: { authorId: author.id, status: "PUBLISHED", deletedAt: null },
    orderBy: { publishedAt: "desc" },
    select: ARTICLE_CARD_SELECT,
  });

  let socials: Record<string, string> = {};
  try {
    socials = JSON.parse(author.socialLinks || "{}");
  } catch {
    socials = {};
  }

  const localizedAuthor = translateAuthorProfile(author.slug, author, lang);

  return (
    <PublicShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
        <section className="bg-[#101C2C] text-[#F5F2EA] border border-[#C5A15B]/50 p-8 sm:p-10 flex flex-col md:flex-row gap-8 items-start">
          {author.avatarUrl && (
            <img
              src={author.avatarUrl}
              alt={author.name}
              className="w-32 h-32 object-cover border-2 border-[#C5A15B] shrink-0"
            />
          )}
          <div className="space-y-3 flex-1">
            {author.isChiefAuthor && (
              <span className="inline-block px-2.5 py-0.5 text-[10px] uppercase tracking-[0.2em] font-bold bg-[#C5A15B] text-[#101C2C]">
                {t.author.chiefBadge}
              </span>
            )}
            <h1 className="font-serif text-3xl sm:text-4xl font-bold">{author.name}</h1>
            <p className="text-sm text-[#C5A15B] font-medium">{localizedAuthor.title}</p>
            <p className="text-sm sm:text-base text-[#D4D0C5] leading-relaxed max-w-3xl">
              {localizedAuthor.bio}
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-4 text-xs">
              {author.email && (
                <a href={`mailto:${author.email}`} className="inline-flex items-center gap-1.5 text-[#D8BA7D] hover:underline">
                  <Mail className="w-3.5 h-3.5" />
                  <span>{author.email}</span>
                </a>
              )}
              {Object.entries(socials).map(([k, v]) =>
                v ? (
                  <a
                    key={k}
                    href={v}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1 border border-[#243A57] hover:border-[#C5A15B] uppercase tracking-wider"
                  >
                    <Globe className="w-3 h-3 text-[#C5A15B]" />
                    <span>{k}</span>
                  </a>
                ) : null
              )}
            </div>
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="font-serif text-2xl font-bold border-b-2 border-[#101C2C] dark:border-[#C5A15B]/60 pb-2">
            {t.author.publishedArticles} ({articles.length})
          </h2>
          {articles.length === 0 ? (
            <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-10 text-center text-sm text-[var(--text-muted)]">
              {t.author.empty}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {articles.map((art) => (
                <ArticleCard key={art.id} article={art} />
              ))}
            </div>
          )}
        </section>
      </div>
    </PublicShell>
  );
}
