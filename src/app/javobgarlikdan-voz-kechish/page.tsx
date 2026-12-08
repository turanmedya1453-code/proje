import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/LegalPageLayout";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Javobgarlikdan voz kechish bayonoti" };

export default function DisclaimerPage() {
  return <LegalPageLayout slug="disclaimer" />;
}
