import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/LegalPageLayout";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Xatolarni tuzatish siyosati" };

export default function CorrectionsPolicyPage() {
  return <LegalPageLayout slug="corrections" />;
}
