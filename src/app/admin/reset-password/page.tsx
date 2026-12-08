import React from "react";
import { getAdminBasePath } from "@/lib/admin-path";
import { ResetPasswordClient } from "@/components/admin/ResetPasswordClient";

export const dynamic = "force-dynamic";

export default function ResetPasswordPage() {
  return <ResetPasswordClient adminBasePath={getAdminBasePath()} />;
}
