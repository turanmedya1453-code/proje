"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getDict, normalizeLang, type Dictionary, type Lang } from "@/lib/i18n";

interface LanguageContextValue {
  lang: Lang;
  setLang: (next: Lang) => void;
  t: Dictionary;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: "tr",
  setLang: () => undefined,
  t: getDict("tr"),
});

export function LanguageProvider({
  initialLang = "tr",
  children,
}: {
  initialLang?: Lang;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [lang, setLangState] = useState<Lang>(normalizeLang(initialLang));

  useEffect(() => {
    setLangState(normalizeLang(initialLang));
    document.documentElement.lang = normalizeLang(initialLang);
  }, [initialLang]);

  const setLang = (next: Lang) => {
    const normalized = normalizeLang(next);
    setLangState(normalized);
    document.cookie = `turan_lang=${normalized}; path=/; max-age=31536000; SameSite=Lax`;
    try {
      window.localStorage.setItem("turan_lang", normalized);
    } catch {
      // ignore storage errors
    }
    document.documentElement.lang = normalized;
    router.refresh();
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t: getDict(lang) }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
