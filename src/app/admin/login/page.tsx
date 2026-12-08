import React from "react";
import { redirect } from "next/navigation";
import { getAdminBasePath } from "@/lib/admin-path";
import { getAuthContext } from "@/lib/security/rbac";
import { AdminLoginClient } from "@/components/admin/AdminLoginClient";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const adminBasePath = getAdminBasePath();
  const ctx = await getAuthContext();
  if (ctx) {
    redirect(adminBasePath);
  }

  return <AdminLoginClient adminBasePath={adminBasePath} />;
}
