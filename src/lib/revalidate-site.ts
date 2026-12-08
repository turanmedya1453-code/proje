import { revalidatePath } from "next/cache";

/**
 * Invalidates Next.js Full Route / Data Cache across public and sitemap routes
 * immediately after any admin mutation (articles, categories, authors, settings, comments).
 */
export function revalidatePublicSite(): void {
  try {
    revalidatePath("/", "layout");
    revalidatePath("/sitemap.xml");
  } catch {
    // Safe no-op outside Next.js request lifecycle (e.g. unit tests)
  }
}
