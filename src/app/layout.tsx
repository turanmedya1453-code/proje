import type { Metadata } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { LanguageProvider } from "@/components/LanguageProvider";
import { getServerLang } from "@/lib/i18n-server";

const playfair = Playfair_Display({
  subsets: ["latin", "latin-ext", "cyrillic"],
  weight: ["600", "700", "800"],
  variable: "--font-serif",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin", "latin-ext", "cyrillic-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "TURAN MEDYA — Xalqaro Jurnalistika va Geosiyosiy Tahlil Platformasi",
    template: "%s | TURAN MEDYA",
  },
  description:
    "Jahon siyosati, xalqaro munosabatlar, diplomatiya, iqtisodiyot, texnologiya, sun’iy intellekt, kiberxavfsizlik va mualliflik tahlillarini yorituvchi mustaqil xalqaro media platformasi.",
  icons: {
    icon: "/brand/favicon.svg",
  },
  openGraph: {
    type: "website",
    locale: "uz_UZ",
    siteName: "TURAN MEDYA",
    title: "TURAN MEDYA — Xalqaro Jurnalistika va Geosiyosiy Tahlil",
    description:
      "Mustaqil xalqaro jurnalistika, geosiyosiy tahlil va muallifning intellektual platformasi.",
  },
  twitter: {
    card: "summary_large_image",
    title: "TURAN MEDYA",
    description: "Mustaqil xalqaro jurnalistika va geosiyosiy tahlil.",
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
  const lang = await getServerLang();

  return (
    <html lang={lang} suppressHydrationWarning className={`${playfair.variable} ${jakarta.variable}`}>
      <head>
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
