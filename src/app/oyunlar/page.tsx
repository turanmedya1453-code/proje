import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Crown, Gamepad2, Shield, Sparkles } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Oyunlar — 1453 Fetih Yolunda",
  description:
    "TURAN MEDYA İnteraktif Tarih Oyunları: 1453 – Fetih Yolunda ile Fatih Sultan Mehmet döneminde stratejik kararlar alın.",
};

export default function GamesHubPage() {
  return (
    <PublicShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
        <header className="bg-[#0B0E14] text-[#F5EFE2] border border-[#C5A15B]/50 p-6 sm:p-10 space-y-3">
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.24em] text-[#C5A15B] font-semibold">
            <Gamepad2 className="w-4 h-4" />
            <span>TURAN MEDYA • İNTERAKTİF TARİH OYUNLARI</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#F8F1E3]">
            Tarihî Strateji ve Kültür Oyunları
          </h1>
          <p className="text-sm sm:text-base text-[#D7CEBC] max-w-3xl leading-relaxed">
            Tarihin dönüm noktalarını bizzat yönetin. Turan Medya bünyesinde geliştirilen interaktif tarayıcı oyunlarını ekstra indirme gerektirmeden, doğrudan site içerisinden oynayın.
          </p>
        </header>

        {/* Featured Playable Demo: 1453 – Fetih Yolunda */}
        <article className="bg-[#090B0E] text-[#F5EFE2] border-2 border-[#C5A15B] overflow-hidden shadow-2xl">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-6 relative min-h-[280px] sm:min-h-[360px] bg-[#120A0E]">
              <img
                src="/images/games/sultan-mehmed-camp.jpg"
                alt="1453 – Fetih Yolunda"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#090B0E] via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-[#090B0E]" />
              <span className="absolute top-4 left-4 px-3 py-1 bg-[#6B1324] border border-[#C5A15B] text-[11px] uppercase tracking-[0.2em] text-[#F7E7C4] font-bold">
                OYNANABİLİR DEMO • BÖLÜM 1
              </span>
            </div>

            <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#C5A15B] font-semibold">
                  <Crown className="w-4 h-4" />
                  <span>Osmanlı Tarih Stratejisi</span>
                </div>
                <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#F8F1E3]">
                  1453 – Fetih Yolunda
                </h2>
                <p className="text-sm sm:text-base text-[#DDD4C1] leading-relaxed">
                  Fatih Sultan Mehmet rolünde 1453 kuşatmasının hazırlık dönemini yönetin. İstanbul’un stratejik öneminden Rumeli Hisarı’na, Şahi toplarından Haliç’e indirilen donanmaya kadar 5 kritik tarihî görevi tamamlayın.
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs pt-2">
                  <div className="p-3 bg-[#121015] border border-[#C5A15B]/30">
                    <span className="block text-[#B6A98F]">Bölüm</span>
                    <strong className="text-[#E7C679]">1. Fetih Hazırlığı</strong>
                  </div>
                  <div className="p-3 bg-[#121015] border border-[#C5A15B]/30">
                    <span className="block text-[#B6A98F]">Görevler</span>
                    <strong className="text-[#E7C679]">5 Stratejik Karar</strong>
                  </div>
                  <div className="p-3 bg-[#121015] border border-[#C5A15B]/30 col-span-2 sm:col-span-1">
                    <span className="block text-[#B6A98F]">Platform</span>
                    <strong className="text-[#E7C679]">PC / Tablet / Mobil</strong>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <Link
                  href="/oyunlar/1453-fetih-yolunda"
                  className="inline-flex items-center gap-2 px-7 py-3.5 text-xs uppercase tracking-[0.18em] font-bold bg-gradient-to-r from-[#C5A15B] via-[#E5C67E] to-[#C5A15B] text-[#090B0E] hover:brightness-110 transition-all"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Hemen Oyna</span>
                  <ChevronRight className="w-4 h-4" />
                </Link>
                <span className="inline-flex items-center gap-1.5 text-xs text-[#B6A98F]">
                  <Shield className="w-4 h-4 text-[#C5A15B]" />
                  <span>Ücretsiz • Tarayıcıda Anında Çalışır</span>
                </span>
              </div>
            </div>
          </div>
        </article>
      </div>
    </PublicShell>
  );
}
