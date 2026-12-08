import React from "react";
import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { getSiteConfiguration } from "@/lib/public-data";
import { getServerLang } from "@/lib/i18n-server";
import { getDict } from "@/lib/i18n";
import { PublicShell } from "@/components/PublicShell";
import { ContactForm } from "@/components/ContactForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Aloqa",
  description: "TURAN MEDYA tahririyati bilan bog‘lanish, xabar yuborish va hamkorlik murojaatlari.",
};

export default async function ContactPage() {
  const [{ settings }, lang] = await Promise.all([getSiteConfiguration(), getServerLang()]);
  const t = getDict(lang);

  return (
    <PublicShell>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-10">
        <header className="border-b-2 border-[#C5A15B] pb-6 space-y-2">
          <span className="text-xs uppercase tracking-[0.22em] text-[#C5A15B] font-semibold">
            {t.contact.eyebrow}
          </span>
          <h1 className="font-serif text-4xl font-bold">{t.contact.title}</h1>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 space-y-2">
            <Mail className="w-5 h-5 text-[#C5A15B]" />
            <h2 className="font-serif font-bold text-lg">{t.contact.emailTitle}</h2>
            <p className="text-sm text-[var(--text-secondary)]">{settings.contactEmail}</p>
          </div>
          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 space-y-2">
            <Phone className="w-5 h-5 text-[#C5A15B]" />
            <h2 className="font-serif font-bold text-lg">{t.contact.phoneTitle}</h2>
            <p className="text-sm text-[var(--text-secondary)]">{settings.contactPhone}</p>
          </div>
          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 space-y-2">
            <MapPin className="w-5 h-5 text-[#C5A15B]" />
            <h2 className="font-serif font-bold text-lg">{t.contact.addressTitle}</h2>
            <p className="text-sm text-[var(--text-secondary)]">{settings.contactAddress}</p>
          </div>
        </div>

        <ContactForm />
      </div>
    </PublicShell>
  );
}
