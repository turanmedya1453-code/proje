import { cookies } from "next/headers";
import { normalizeLang, type Lang } from "./i18n";

export async function getServerLang(): Promise<Lang> {
  try {
    const cookieStore = await cookies();
    return normalizeLang(cookieStore.get("turan_lang")?.value);
  } catch {
    return "tr";
  }
}
