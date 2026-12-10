import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Calendar, Clock, ExternalLink, Eye, Tag as TagIcon } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ARTICLE_CARD_SELECT } from "@/lib/public-data";
import { getServerLang } from "@/lib/i18n-server";
import { formatLocalizedDate, getDict, translateCategoryName } from "@/lib/i18n";
import { translateArticleFields, translateAuthorProfile } from "@/lib/i18n-content";
import { sanitizeArticleHtml } from "@/lib/security/sanitize";
import { PublicShell } from "@/components/PublicShell";
import { ArticleTypeBadge } from "@/components/ArticleTypeBadge";
import { ArticleCard } from "@/components/ArticleCard";
import { ShareButtons } from "@/components/ShareButtons";
import { CommentsSection } from "@/components/CommentsSection";
import { AdSenseSlot } from "@/components/AdSenseSlot";
import { parseAdSenseFromFeaturedJson } from "@/lib/adsense";

export const dynamic = "force-dynamic";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

function toAbsoluteUrl(urlOrPath: string): string {
  if (/^https?:\/\//i.test(urlOrPath)) return urlOrPath;
  return `${siteUrl}${urlOrPath.startsWith("/") ? urlOrPath : `/${urlOrPath}`}`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await prisma.article.findFirst({
    where: { slug, status: "PUBLISHED", deletedAt: null },
    include: { author: true, category: true },
  });

  if (!article) {
    return { title: "Maqola topilmadi" };
  }

  const title = article.seoTitle || article.title;
  const description = article.seoDescription || article.excerpt;
  const ogImg = article.ogImageUrl || article.coverImageUrl || "/brand/turan-logo.svg";
  const canonical = article.canonicalUrl || `${siteUrl}/maqola/${article.slug}`;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      type: "article",
      title,
      description,
      url: canonical,
      publishedTime: article.publishedAt?.toISOString(),
      modifiedTime: article.updatedAt.toISOString(),
      authors: [article.author.name],
      section: article.category.name,
      images: [{ url: ogImg, alt: article.coverImageAlt || title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImg],
    },
  };
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const lang = await getServerLang();
  const t = getDict(lang);

  const article = await prisma.article.findFirst({
    where: { slug, status: "PUBLISHED", deletedAt: null },
    include: {
      category: true,
      author: true,
      tags: { include: { tag: true } },
      comments: {
        where: { status: "APPROVED", deletedAt: null },
        orderBy: { createdAt: "desc" },
        select: { id: true, authorName: true, body: true, createdAt: true },
      },
    },
  });

  if (!article) {
    notFound();
  }

  // Increment view count safely
  await prisma.article
    .update({
      where: { id: article.id },
      data: { viewCount: { increment: 1 } },
    })
    .catch(() => undefined);

  const settings = await prisma.siteSetting.findUnique({ where: { id: "default" } });
  const adsense = parseAdSenseFromFeaturedJson(settings?.featuredConfigJson);
  const related = await prisma.article.findMany({
    where: {
      status: "PUBLISHED",
      deletedAt: null,
      categoryId: article.categoryId,
      NOT: { id: article.id },
    },
    orderBy: { publishedAt: "desc" },
    take: 3,
    select: ARTICLE_CARD_SELECT,
  });

  let sources: { label: string; url: string }[] = [];
  try {
    sources = JSON.parse(article.sourcesJson || "[]");
  } catch {
    sources = [];
  }

  const localizedArticle = translateArticleFields(
    article.slug,
    {
      title: article.title,
      excerpt: article.excerpt,
      contentHtml: article.contentHtml,
      coverImageCaption: article.coverImageCaption,
    },
    lang
  );
  const localizedAuthor = translateAuthorProfile(article.author.slug, article.author, lang);
  const cleanBodyHtml = sanitizeArticleHtml(localizedArticle.contentHtml);
  const canonicalUrl = article.canonicalUrl || `${siteUrl}/maqola/${article.slug}`;
  const schemaType = article.articleType === "NEWS" ? "NewsArticle" : "Article";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": schemaType,
    headline: article.title,
    description: article.excerpt,
    image: article.coverImageUrl ? [toAbsoluteUrl(article.coverImageUrl)] : undefined,
    datePublished: article.publishedAt?.toISOString(),
    dateModified: article.updatedAt.toISOString(),
    author: {
      "@type": "Person",
      name: article.author.name,
      url: `${siteUrl}/muallif/${article.author.slug}`,
    },
    publisher: {
      "@type": "Organization",
      name: "TURAN MEDYA",
      logo: {
        "@type": "ImageObject",
        url: `${siteUrl}/brand/turan-logo.svg`,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonicalUrl,
    },
  };

  return (
    <PublicShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <article className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="text-xs text-[var(--text-muted)] mb-6 flex items-center gap-2">
          <Link href="/" className="hover:text-[#C5A15B]">{t.header.home}</Link>
          <span>/</span>
          <Link
            href={
              article.category.slug === "mualliflik-maqolalari"
                ? "/muallif-qalamidan"
                : `/kategoriya/${article.category.slug}`
            }
            className="text-[#A48240] dark:text-[#D8BA7D] font-semibold hover:underline"
          >
            {translateCategoryName(article.category.slug, article.category.name, lang)}
          </Link>
        </nav>

        {/* Explicit Editorial Classification Banner */}
        <div className="mb-6 p-4 border-l-4 border-[#C5A15B] bg-[var(--bg-surface)] border-y border-r border-[var(--border-subtle)]">
          <ArticleTypeBadge articleType={article.articleType} showDisclaimer />
        </div>

        {/* Title & Excerpt */}
        <header className="space-y-5 mb-8">
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-[44px] font-bold leading-[1.16] text-[var(--text-primary)]">
            {localizedArticle.title}
          </h1>
          <p className="text-lg sm:text-xl text-[var(--text-secondary)] leading-relaxed">
            {localizedArticle.excerpt}
          </p>

          {/* Meta Bar */}
          <div className="py-4 border-y border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <Link href={`/muallif/${article.author.slug}`} className="flex items-center gap-3.5 group">
              {article.author.avatarUrl && (
                <img
                  src={article.author.avatarUrl}
                  alt={article.author.name}
                  className="w-12 h-12 object-cover border border-[#C5A15B]"
                />
              )}
              <div>
                <span className="font-semibold text-sm text-[var(--text-primary)] group-hover:text-[#C5A15B] block">
                  {article.author.name}
                </span>
                <span className="text-xs text-[var(--text-muted)]">{localizedAuthor.title}</span>
              </div>
            </Link>

            <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#C5A15B]" />
                {formatLocalizedDate(article.publishedAt, lang)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#C5A15B]" />
                {article.readingTimeMinutes} {t.article.minutes}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-[#C5A15B]" />
                {(article.viewCount + 1).toLocaleString("en-US")}
              </span>
            </div>
          </div>

          <ShareButtons title={article.title} url={canonicalUrl} />
        </header>

        {/* Cover Media */}
        {article.coverImageUrl && (
          <figure className="mb-8">
            <div className="border border-[var(--border-subtle)] overflow-hidden bg-[#101C2C]">
              <img
                src={article.coverImageUrl}
                alt={article.coverImageAlt || article.title}
                className="w-full h-auto max-h-[540px] object-cover"
              />
            </div>
            {localizedArticle.coverImageCaption && (
              <figcaption className="mt-2 text-xs text-[var(--text-muted)] italic">
                {localizedArticle.coverImageCaption}
              </figcaption>
            )}
          </figure>
        )}

        {/* Sanitized Main Content */}
        <div
          className="editorial-prose"
          dangerouslySetInnerHTML={{ __html: cleanBodyHtml }}
        />

        <AdSenseSlot
          enabled={adsense.enabled}
          publisherId={adsense.publisherId}
          slotId={adsense.articleInlineSlot}
          format="auto"
        />

        {/* Sources & References */}
        {sources.length > 0 && (
          <section className="mt-10 p-5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-2.5">
            <h3 className="text-xs uppercase tracking-[0.18em] font-bold text-[#A48240] dark:text-[#D8BA7D]">
              {t.article.sourcesTitle}
            </h3>
            <ul className="space-y-1.5 text-sm">
              {sources.map((src, i) => (
                <li key={i}>
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="inline-flex items-center gap-1.5 hover:underline text-[var(--text-primary)]"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-[#C5A15B]" />
                    <span>{src.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Tags */}
        {article.tags.length > 0 && (
          <div className="mt-8 flex flex-wrap items-center gap-2">
            <TagIcon className="w-4 h-4 text-[#C5A15B]" />
            {article.tags.map(({ tag }) => (
              <Link
                key={tag.id}
                href={`/qidiruv?tag=${encodeURIComponent(tag.slug)}`}
                className="px-3 py-1 text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[#C5A15B]"
              >
                #{tag.name}
              </Link>
            ))}
          </div>
        )}

        {/* Author Bio Box */}
        <section className="mt-10 p-6 bg-[#101C2C] text-[#F5F2EA] border border-[#C5A15B]/40 flex flex-col sm:flex-row gap-5 items-start">
          {article.author.avatarUrl && (
            <img
              src={article.author.avatarUrl}
              alt={article.author.name}
              className="w-20 h-20 object-cover border border-[#C5A15B] shrink-0"
            />
          )}
          <div className="space-y-2">
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#C5A15B] font-semibold">
              {t.article.aboutAuthor}
            </span>
            <Link href={`/muallif/${article.author.slug}`} className="block font-serif text-xl font-bold hover:text-[#D8BA7D]">
              {article.author.name}
            </Link>
            <p className="text-xs text-[#C5A15B]">{localizedAuthor.title}</p>
            <p className="text-sm text-[#D4D0C5] leading-relaxed">{localizedAuthor.bio}</p>
            <Link href={`/muallif/${article.author.slug}`} className="inline-block text-xs text-[#D8BA7D] hover:underline pt-1">
              {t.article.allAuthorArticles}
            </Link>
          </div>
        </section>

        {/* Comments */}
        <CommentsSection
          articleId={article.id}
          commentsEnabled={settings?.commentsEnabled ?? true}
          initialComments={article.comments.map((c) => ({
            ...c,
            createdAt: c.createdAt.toISOString(),
          }))}
        />

        <AdSenseSlot
          enabled={adsense.enabled}
          publisherId={adsense.publisherId}
          slotId={adsense.articleFooterSlot}
          format="horizontal"
        />

        {/* Related Articles */}
        {related.length > 0 && (
          <section className="mt-14 pt-10 border-t border-[var(--border-subtle)]">
            <h2 className="font-serif text-2xl font-bold mb-6">{t.article.relatedTitle}</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map((rel) => (
                <ArticleCard key={rel.id} article={rel} />
              ))}
            </div>
          </section>
        )}
      </article>
    </PublicShell>
  );
}
