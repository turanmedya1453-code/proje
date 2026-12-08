import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/LegalPageLayout";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Foydalanish shartlari" };

export default function TermsPage() {
  return <LegalPageLayout slug="terms" />;
}
