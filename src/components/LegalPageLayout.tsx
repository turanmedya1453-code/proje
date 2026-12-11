import React from "react";
import { PublicShell } from "@/components/PublicShell";
import { getServerLang } from "@/lib/i18n-server";
import { LEGAL_PAGES, type LegalSlug } from "@/lib/i18n-content";
import { AnalyticsOptOutControl } from "./AnalyticsOptOutControl";

export async function LegalPageLayout({
  slug,
  eyebrow,
  title,
  updatedAt,
  children,
}: {
  slug?: LegalSlug;
  eyebrow?: string;
  title?: string;
  updatedAt?: string;
  children?: React.ReactNode;
}) {
  const lang = await getServerLang();
  const dictPage = slug ? LEGAL_PAGES[slug][lang] : null;

  const finalEyebrow = dictPage?.eyebrow ?? eyebrow ?? "";
  const finalTitle = dictPage?.title ?? title ?? "";
  const finalUpdatedLabel = dictPage?.updatedAtLabel ?? "Oxirgi yangilanish:";
  const finalUpdatedDate = dictPage?.updatedDate ?? updatedAt ?? "";

  return (
    <PublicShell>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8">
        <header className="border-b-2 border-[#C5A15B] pb-6 space-y-2">
          <span className="text-xs uppercase tracking-[0.22em] text-[#C5A15B] font-semibold">
            {finalEyebrow}
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold">{finalTitle}</h1>
          <p className="text-xs text-[var(--text-muted)]">
            {finalUpdatedLabel} {finalUpdatedDate}
          </p>
        </header>
        <div className="editorial-prose">
          {dictPage ? (
            <>
              {dictPage.paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
              {dictPage.sections?.map((sec, idx) => (
                <React.Fragment key={idx}>
                  <h2>{sec.heading}</h2>
                  {sec.paragraphs?.map((p, pIdx) => (
                    <p key={pIdx}>{p}</p>
                  ))}
                  {sec.items && (
                    <ul>
                      {sec.items.map((item, iIdx) => (
                        <li key={iIdx}>{item}</li>
                      ))}
                    </ul>
                  )}
                </React.Fragment>
              ))}
            </>
          ) : (
            children
          )}
        </div>
        {(slug === "privacy" || slug === "cookie-policy") && <AnalyticsOptOutControl />}
      </div>
    </PublicShell>
  );
}
