export function getAdminBasePath(): string {
  const raw = (process.env.ADMIN_SECRET_PATH || "/tm-yonetim-832573ca2d5b").trim();
  const normalized = raw.startsWith("/") ? raw : `/${raw}`;
  return normalized.replace(/\/+$/, "") || "/tm-yonetim-832573ca2d5b";
}

export function buildAdminUrl(basePath: string, subpath = ""): string {
  const cleanBase = basePath.replace(/\/+$/, "");
  if (!subpath || subpath === "/") return cleanBase;
  const cleanSub = subpath.startsWith("/") ? subpath : `/${subpath}`;
  return `${cleanBase}${cleanSub}`;
}
