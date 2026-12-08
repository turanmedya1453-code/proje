import React from "react";
import { redirect } from "next/navigation";
import { getAuthContext } from "@/lib/security/rbac";
import { getAdminBasePath } from "@/lib/admin-path";
import { AdminPathProvider } from "@/components/admin/AdminPathContext";

export const dynamic = "force-dynamic";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const basePath = getAdminBasePath();
  const ctx = await getAuthContext();
  if (!ctx) {
    redirect(`${basePath}/login`);
  }

  return <AdminPathProvider basePath={basePath}>{children}</AdminPathProvider>;
}
