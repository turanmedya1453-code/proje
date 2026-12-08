import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/LegalPageLayout";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Maxfiylik siyosati" };

export default function PrivacyPolicyPage() {
  return <LegalPageLayout slug="privacy" />;
}
