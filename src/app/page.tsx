import React from "react";
import Link from "next/link";
import { ArrowRight, Feather, Shield, Cpu, Globe2, TrendingUp, Landmark } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ARTICLE_CARD_SELECT } from "@/lib/public-data";
import { getServerLang } from "@/lib/i18n-server";
import { formatLocalizedDate, getDict, translateCategoryName } from "@/lib/i18n";
import { translateArticleFields, translateAuthorProfile } from "@/lib/i18n-content";
import { PublicShell } from "@/components/PublicShell";
import { ArticleCard, type ArticleCardData } from "@/components/ArticleCard";
import { ArticleTypeBadge } from "@/components/ArticleTypeBadge";
import { NewsletterBox } from "@/components/NewsletterBox";
import { AdSenseSlot } from "@/components/AdSenseSlot";
import { parseAdSenseFromFeaturedJson } from "@/lib/adsense";

export const dynamic = "force-dynamic";

function SectionHeading({
  title,
  href,
  icon,
  accentLabel,
  allLabel,
}: {
  title: string;
  href?: string;
  icon?: React.ReactNode;
  accentLabel?: string;
  allLabel: string;
}) {
  return (
    <div className="flex items-end justify-between border-b-2 border-[#101C2C] dark:border-[#C5A15B]/60 pb-2.5 mb-6">
      <div className="space-y-1">
        {accentLabel && (
          <span className="block text-[10px] uppercase tracking-[0.22em] font-semibold text-[#C5A15B]">
            {accentLabel}
          </span>
        )}
        <h2 className="font-serif text-2xl sm:text-3xl font-bold flex items-center gap-2.5 text-[var(--text-primary)]">
          {icon}
          <span>{title}</span>
        </h2>
      </div>
      {href && (
        <Link
          href={href}
          className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider font-semibold text-[#A48240] dark:text-[#D8BA7D] hover:underline shrink-0"
        >
          <span>{allLabel}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      )}
    </div>
  );
}

export default async function HomePage() {
  const lang = await getServerLang();
  const t = getDict(lang);
  const publishedWhere = { status: "PUBLISHED", deletedAt: null };

  const dedicatedSlugs = [
    "siyosat",
    "diplomatiya",
    "iqtisodiyot",
    "texnologiya",
    "kiberxavfsizlik",
    "tahlil",
    "mualliflik-maqolalari",
  ];

  const [
    featuredList,
    latestArticles,
    politicsArticles,
    diplomacyArticles,
    economyArticles,
    techArticles,
    cyberArticles,
    analysisArticles,
    editorsPicks,
    mostReadArticles,
    authorColumns,
    chiefAuthor,
    extraCategorySections,
    siteSettingRow,
  ] = await Promise.all([
    prisma.article.findMany({
      where: { ...publishedWhere, isFeatured: true },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      take: 1,
      select: ARTICLE_CARD_SELECT,
    }),
    prisma.article.findMany({
      where: publishedWhere,
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      take: 8,
      select: ARTICLE_CARD_SELECT,
    }),
    prisma.article.findMany({
      where: { ...publishedWhere, category: { slug: "siyosat" } },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      take: 3,
      select: ARTICLE_CARD_SELECT,
    }),
    prisma.article.findMany({
      where: { ...publishedWhere, category: { slug: "diplomatiya" } },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      take: 3,
      select: ARTICLE_CARD_SELECT,
    }),
    prisma.article.findMany({
      where: { ...publishedWhere, category: { slug: "iqtisodiyot" } },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      take: 3,
      select: ARTICLE_CARD_SELECT,
    }),
    prisma.article.findMany({
      where: { ...publishedWhere, category: { slug: "texnologiya" } },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      take: 3,
      select: ARTICLE_CARD_SELECT,
    }),
    prisma.article.findMany({
      where: { ...publishedWhere, category: { slug: "kiberxavfsizlik" } },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      take: 3,
      select: ARTICLE_CARD_SELECT,
    }),
    prisma.article.findMany({
      where: {
        ...publishedWhere,
        OR: [{ articleType: "ANALYSIS" }, { articleType: "OPINION" }, { category: { slug: "tahlil" } }],
      },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      take: 4,
      select: ARTICLE_CARD_SELECT,
    }),
    prisma.article.findMany({
      where: { ...publishedWhere, isEditorsPick: true },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      take: 4,
      select: ARTICLE_CARD_SELECT,
    }),
    prisma.article.findMany({
      where: publishedWhere,
      orderBy: { viewCount: "desc" },
      take: 5,
      select: ARTICLE_CARD_SELECT,
    }),
    prisma.article.findMany({
      where: {
        ...publishedWhere,
        OR: [{ isAuthorColumn: true }, { articleType: "OPINION" }],
      },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      take: 3,
      select: ARTICLE_CARD_SELECT,
    }),
    prisma.author.findFirst({
      where: { isChiefAuthor: true, deletedAt: null, isActive: true },
    }),
    prisma.category.findMany({
      where: {
        deletedAt: null,
        isActive: true,
        slug: { notIn: dedicatedSlugs },
      },
      orderBy: { sortOrder: "asc" },
      select: {
        id: true,
        name: true,
        slug: true,
        articles: {
          where: publishedWhere,
          orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
          take: 3,
          select: ARTICLE_CARD_SELECT,
        },
      },
    }),
    prisma.siteSetting
      .findUnique({
        where: { id: "default" },
        select: { featuredConfigJson: true },
      })
      .catch(() => null),
  ]);

  const adsense = parseAdSenseFromFeaturedJson(siteSettingRow?.featuredConfigJson);

  const featured: ArticleCardData | undefined = featuredList[0] ?? latestArticles[0];
  const featuredLoc = featured ? translateArticleFields(featured.slug, featured, lang) : null;
  const featuredAuthorLoc = featured
    ? translateAuthorProfile(featured.author.slug, featured.author, lang)
    : null;
  const latestSidebar = latestArticles.filter((a) => a.id !== featured?.id).slice(0, 4);

  return (
    <PublicShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-14">
        {/* FEATURED STORY + LATEST NEWS */}
        {!featured ? (
          <section className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-10 text-center">
            <p className="text-[var(--text-secondary)]">{t.category.empty}</p>
          </section>
        ) : (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className={latestSidebar.length > 0 || mostReadArticles.length > 0 ? "lg:col-span-8" : "lg:col-span-12"}>
              <article className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] overflow-hidden">
                {featured.coverImageUrl && (
                  <Link href={`/maqola/${featured.slug}`} className="block aspect-[16/9] overflow-hidden bg-[#101C2C]">
                    <img
                      src={featured.coverImageUrl}
                      alt={featured.coverImageAlt || featured.title}
                      className="w-full h-full object-cover hover:scale-[1.01] transition-transform duration-300"
                    />
                  </Link>
                )}
                <div className="p-6 sm:p-8 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span className="px-2.5 py-0.5 text-[10px] uppercase tracking-[0.2em] font-bold bg-[#C5A15B] text-[#101C2C]">
                        {t.home.featuredBadge}
                      </span>
                      <Link
                        href={`/kategoriya/${featured.category.slug}`}
                        className="text-xs uppercase tracking-widest font-semibold text-[#A48240] dark:text-[#D8BA7D]"
                      >
                        {translateCategoryName(featured.category.slug, featured.category.name, lang)}
                      </Link>
                    </div>
                    <ArticleTypeBadge articleType={featured.articleType} />
                  </div>

                  <Link href={`/maqola/${featured.slug}`} className="block group">
                    <h1 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-bold leading-[1.16] group-hover:text-[#A48240] dark:group-hover:text-[#D8BA7D] transition-colors">
                      {featuredLoc?.title ?? featured.title}
                    </h1>
                  </Link>

                  <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
                    {featuredLoc?.excerpt ?? featured.excerpt}
                  </p>

                  <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--text-muted)]">
                    <div className="flex items-center gap-3">
                      {featured.author.avatarUrl && (
                        <img
                          src={featured.author.avatarUrl}
                          alt={featured.author.name}
                          className="w-9 h-9 object-cover border border-[#C5A15B]"
                        />
                      )}
                      <div>
                        <Link
                          href={`/muallif/${featured.author.slug}`}
                          className="font-semibold text-[var(--text-primary)] hover:underline block"
                        >
                          {featured.author.name}
                        </Link>
                        <span>{featuredAuthorLoc?.title ?? featured.author.title}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span>{formatLocalizedDate(featured.publishedAt, lang)}</span>
                      <span>•</span>
                      <span>
                        {featured.readingTimeMinutes} {t.home.readMinutes}
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            </div>

            {(latestSidebar.length > 0 || mostReadArticles.length > 0) && (
              <aside className="lg:col-span-4 space-y-8">
                {latestSidebar.length > 0 && (
                  <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6">
                    <div className="flex items-center justify-between border-b-2 border-[#C5A15B] pb-2 mb-3">
                      <h2 className="font-serif text-xl font-bold">{t.home.latestNews}</h2>
                      <Link href="/qidiruv" className="text-xs text-[#A48240] dark:text-[#D8BA7D] hover:underline">
                        {t.home.all} →
                      </Link>
                    </div>
                    <div>
                      {latestSidebar.map((article) => (
                        <ArticleCard key={article.id} article={article} variant="compact" />
                      ))}
                    </div>
                  </div>
                )}

                {mostReadArticles.length > 0 && (
                  <div className="bg-[#101C2C] text-[#F5F2EA] border border-[#C5A15B]/40 p-6">
                    <div className="border-b border-[#C5A15B]/40 pb-2.5 mb-4">
                      <span className="text-[10px] uppercase tracking-[0.2em] text-[#C5A15B] font-semibold">
                        {t.home.rating}
                      </span>
                      <h2 className="font-serif text-xl font-bold mt-0.5">{t.home.mostRead}</h2>
                    </div>
                    <ol className="space-y-4">
                      {mostReadArticles.map((art, i) => {
                        const artLoc = translateArticleFields(art.slug, art, lang);
                        return (
                          <li key={art.id} className="flex gap-3.5 items-start">
                            <span className="font-serif text-2xl font-bold text-[#C5A15B] leading-none w-6 shrink-0">
                              {i + 1}
                            </span>
                            <div className="space-y-1">
                              <Link
                                href={`/maqola/${art.slug}`}
                                className="font-serif text-sm font-semibold leading-snug hover:text-[#D8BA7D] transition-colors block"
                              >
                                {artLoc.title}
                              </Link>
                              <span className="text-[11px] text-[#9299A3]">
                                {translateCategoryName(art.category.slug, art.category.name, lang)} •{" "}
                                {art.viewCount.toLocaleString("en-US")} {t.home.viewsSuffix}
                              </span>
                            </div>
                          </li>
                        );
                      })}
                    </ol>
                  </div>
                )}
              </aside>
            )}
          </section>
        )}

        <AdSenseSlot
          enabled={adsense.enabled}
          publisherId={adsense.publisherId}
          slotId={adsense.homeBannerSlot}
          format="horizontal"
          className="my-2"
        />

        {/* AUTHOR COLUMN BANNER */}
        {authorColumns.length > 0 && (
          <section className="bg-[#101C2C] text-[#F5F2EA] border border-[#C5A15B]/50 p-6 sm:p-10">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-[#C5A15B]/30 pb-6 mb-8">
              <div className="space-y-2 max-w-2xl">
                <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-[#C5A15B] font-semibold">
                  <Feather className="w-4 h-4" />
                  <span>{t.home.authorBannerLabel}</span>
                </div>
                <h2 className="font-serif text-2xl sm:text-4xl font-bold">{t.home.authorBannerTitle}</h2>
                <p className="text-sm text-[#D4D0C5]">{t.home.authorBannerDesc}</p>
              </div>

              {chiefAuthor && (
                <Link
                  href={`/muallif/${chiefAuthor.slug}`}
                  className="flex items-center gap-4 bg-[#171B22] border border-[#C5A15B]/40 p-4 hover:border-[#C5A15B] transition-colors shrink-0"
                >
                  {chiefAuthor.avatarUrl && (
                    <img
                      src={chiefAuthor.avatarUrl}
                      alt={chiefAuthor.name}
                      className="w-14 h-14 object-cover border border-[#C5A15B]"
                    />
                  )}
                  <div>
                    <span className="text-[10px] uppercase tracking-widest text-[#C5A15B] block">
                      {t.home.chiefAuthor}
                    </span>
                    <span className="font-serif text-lg font-bold block">{chiefAuthor.name}</span>
                    <span className="text-xs text-[#9299A3]">{t.home.authorProfileLink}</span>
                  </div>
                </Link>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {authorColumns.map((col) => {
                const colLoc = translateArticleFields(col.slug, col, lang);
                return (
                  <article
                    key={col.id}
                    className="bg-[#171B22] border border-[#243A57] p-6 flex flex-col justify-between gap-4 hover:border-[#C5A15B] transition-colors"
                  >
                    <div className="space-y-3">
                      <span className="inline-block px-2 py-0.5 text-[10px] uppercase tracking-widest font-bold bg-[#C5A15B] text-[#101C2C]">
                        {t.home.personalOpinionBadge}
                      </span>
                      <Link href={`/maqola/${col.slug}`} className="block group">
                        <h3 className="font-serif text-xl font-bold leading-snug text-[#F5F2EA] group-hover:text-[#D8BA7D] transition-colors">
                          {colLoc.title}
                        </h3>
                      </Link>
                      <p className="text-sm text-[#D4D0C5] line-clamp-3">{colLoc.excerpt}</p>
                    </div>
                    <div className="pt-3 border-t border-[#243A57] flex items-center justify-between text-xs text-[#9299A3]">
                      <span>{col.author.name}</span>
                      <span>
                        {col.readingTimeMinutes} {t.home.minuteShort}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="mt-6 text-right">
              <Link
                href="/muallif-qalamidan"
                className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-semibold text-[#C5A15B] hover:underline"
              >
                <span>{t.home.readAllColumns}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </section>
        )}

        {/* EDITORS PICKS */}
        {editorsPicks.length > 0 && (
          <section>
            <SectionHeading
              title={t.home.editorsPick}
              accentLabel={t.home.editorsPickAccent}
              href="/qidiruv"
              allLabel={t.home.all}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {editorsPicks.map((item) => (
                <ArticleCard key={item.id} article={item} />
              ))}
            </div>
          </section>
        )}

        {/* POLITICS & DIPLOMACY */}
        {(politicsArticles.length > 0 || diplomacyArticles.length > 0) && (
          <section
            className={`grid grid-cols-1 ${
              politicsArticles.length > 0 && diplomacyArticles.length > 0 ? "lg:grid-cols-2" : ""
            } gap-10`}
          >
            {politicsArticles.length > 0 && (
              <div>
                <SectionHeading
                  title={t.home.worldPolitics}
                  href="/kategoriya/siyosat"
                  icon={<Landmark className="w-5 h-5 text-[#C5A15B]" />}
                  allLabel={t.home.all}
                />
                <div className="space-y-6">
                  {politicsArticles.map((art) => (
                    <ArticleCard key={art.id} article={art} />
                  ))}
                </div>
              </div>
            )}

            {diplomacyArticles.length > 0 && (
              <div>
                <SectionHeading
                  title={t.home.diplomacyTitle}
                  href="/kategoriya/diplomatiya"
                  icon={<Globe2 className="w-5 h-5 text-[#C5A15B]" />}
                  allLabel={t.home.all}
                />
                <div className="space-y-6">
                  {diplomacyArticles.map((art) => (
                    <ArticleCard key={art.id} article={art} />
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* ECONOMY */}
        {economyArticles.length > 0 && (
          <section>
            <SectionHeading
              title={t.home.economyTitle}
              href="/kategoriya/iqtisodiyot"
              icon={<TrendingUp className="w-5 h-5 text-[#C5A15B]" />}
              allLabel={t.home.all}
            />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {economyArticles.map((art) => (
                <ArticleCard key={art.id} article={art} />
              ))}
            </div>
          </section>
        )}

        {/* TECH & CYBERSECURITY */}
        {(techArticles.length > 0 || cyberArticles.length > 0) && (
          <section
            className={`grid grid-cols-1 ${
              techArticles.length > 0 && cyberArticles.length > 0 ? "lg:grid-cols-2" : ""
            } gap-10`}
          >
            {techArticles.length > 0 && (
              <div>
                <SectionHeading
                  title={t.home.techTitle}
                  href="/kategoriya/texnologiya"
                  icon={<Cpu className="w-5 h-5 text-[#C5A15B]" />}
                  allLabel={t.home.all}
                />
                <div className="space-y-6">
                  {techArticles.map((art) => (
                    <ArticleCard key={art.id} article={art} />
                  ))}
                </div>
              </div>
            )}

            {cyberArticles.length > 0 && (
              <div>
                <SectionHeading
                  title={t.home.cyberTitle}
                  href="/kategoriya/kiberxavfsizlik"
                  icon={<Shield className="w-5 h-5 text-[#C5A15B]" />}
                  allLabel={t.home.all}
                />
                <div className="space-y-6">
                  {cyberArticles.map((art) => (
                    <ArticleCard key={art.id} article={art} />
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* ANALYSIS & OPINION */}
        {analysisArticles.length > 0 && (
          <section>
            <SectionHeading
              title={t.home.analysisTitle}
              accentLabel={t.home.analysisAccent}
              href="/kategoriya/tahlil"
              allLabel={t.home.all}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {analysisArticles.map((art) => (
                <ArticleCard key={art.id} article={art} variant="opinion" />
              ))}
            </div>
          </section>
        )}

        {/* ADDITIONAL & ADMIN-CREATED CATEGORIES (e.g. Dunyo, Tarix, Custom) */}
        {extraCategorySections
          .filter((cat) => cat.articles.length > 0)
          .map((cat) => (
            <section key={cat.id}>
              <SectionHeading
                title={translateCategoryName(cat.slug, cat.name, lang)}
                href={`/kategoriya/${cat.slug}`}
                allLabel={t.home.all}
              />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {cat.articles.map((art) => (
                  <ArticleCard key={art.id} article={art} />
                ))}
              </div>
            </section>
          ))}

        <NewsletterBox />
      </div>
    </PublicShell>
  );
}
