"use client";

import React, { createContext, useContext } from "react";
import { buildAdminUrl } from "@/lib/admin-path";

const AdminPathContext = createContext<string>("");

export function AdminPathProvider({
  basePath,
  children,
}: {
  basePath: string;
  children: React.ReactNode;
}) {
  return <AdminPathContext.Provider value={basePath}>{children}</AdminPathContext.Provider>;
}

export function useAdminPath() {
  const basePath = useContext(AdminPathContext);
  return {
    basePath,
    href: (subpath = "") => buildAdminUrl(basePath, subpath),
  };
}
