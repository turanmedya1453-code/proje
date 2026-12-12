import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { Fetih1453Game } from "@/components/games/Fetih1453Game";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "1453 – Fetih Yolunda | İnteraktif Tarih Oyunu",
  description:
    "Fatih Sultan Mehmet rolünde 1453 İstanbul Fethi hazırlıklarını yönetin. Bölüm 1: Fetih Hazırlığı — Turan Medya.",
};

export default function Fetih1453Page() {
  return (
    <PublicShell>
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-6 sm:py-8 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <Link
            href="/oyunlar"
            className="inline-flex items-center gap-1.5 text-[#A48240] dark:text-[#D8BA7D] font-semibold hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Oyunlar Merkezine Dön</span>
          </Link>
          <span className="text-[var(--text-muted)]">
            TURAN MEDYA • 1453 – Fetih Yolunda (Bölüm 1 Demo)
          </span>
        </div>

        <Fetih1453Game />
      </div>
    </PublicShell>
  );
}
