import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/LegalPageLayout";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Tahririyat tamoyillari" };

export default function EditorialPrinciplesPage() {
  return <LegalPageLayout slug="editorial-principles" />;
}
