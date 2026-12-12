import type { Metadata } from "next";
import { headers } from "next/headers";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { LanguageProvider } from "@/components/LanguageProvider";
import { getServerLang } from "@/lib/i18n-server";
import { getSiteConfiguration } from "@/lib/public-data";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "TURAN MEDYA — Uluslararası Gazetecilik ve Jeopolitik Analiz Platformu",
    template: "%s | TURAN MEDYA",
  },
  description:
    "Dünya siyaseti, uluslararası ilişkiler, diplomasi, ekonomi, teknoloji, yapay zeka, siber güvenlik ve özgün analizleri sunan bağımsız uluslararası medya platformu.",
  icons: {
    icon: "/brand/favicon.svg",
  },
  openGraph: {
    type: "website",
    locale: "tr_TR",
    siteName: "TURAN MEDYA",
    title: "TURAN MEDYA — Uluslararası Gazetecilik ve Jeopolitik Analiz",
    description:
      "Bağımsız uluslararası gazetecilik, jeopolitik analiz ve entelektüel medya platformu.",
  },
  twitter: {
    card: "summary_large_image",
    title: "TURAN MEDYA",
    description: "Bağımsız uluslararası gazetecilik ve jeopolitik analiz.",
  },
};

const themeInitScript = `
(function(){
  try {
    var t = localStorage.getItem('turan_theme');
    if (t === 'dark') {
      document.documentElement.classList.add('dark');
    } else if (t === 'light') {
      document.documentElement.classList.remove('dark');
    }
    var seen = sessionStorage.getItem('turan_intro_seen');
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (seen !== '1' && !reduced && location.pathname.indexOf('/tm-sec-') !== 0) {
      document.documentElement.classList.add('turan-intro-pending');
      setTimeout(function(){ document.documentElement.classList.remove('turan-intro-pending'); }, 5400);
    }
  } catch (e) {}
})();
`;

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [lang, siteConfig] = await Promise.all([
    getServerLang(),
    getSiteConfiguration().catch(() => null),
  ]);

  let isAdFreeScope = false;
  try {
    const headerList = await headers();
    const scope = headerList.get("x-turan-route-scope");
    isAdFreeScope = scope === "admin" || scope === "games";
  } catch {
    isAdFreeScope = false;
  }

  const adsense = siteConfig?.adsense;
  const shouldLoadAdSense = !isAdFreeScope && Boolean(adsense?.enabled && adsense.publisherId);

  return (
    <html lang={lang} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
        />
        {shouldLoadAdSense && adsense && (
          <>
            <meta name="google-adsense-account" content={adsense.publisherId} />
            <script
              async
              src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsense.publisherId}`}
              crossOrigin="anonymous"
            />
          </>
        )}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="font-sans antialiased selection:bg-[#C5A15B]/30">
        <ThemeProvider>
          <LanguageProvider initialLang={lang}>{children}</LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
