import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/LegalPageLayout";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Cookie siyosati" };

export default function CookiePolicyPage() {
  return <LegalPageLayout slug="cookie-policy" />;
}
