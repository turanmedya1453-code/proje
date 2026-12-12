import { sanitizeArticleHtml, sanitizePlainText } from "../security/sanitize";

export type TelegramCommand = "start" | "help" | "id" | "categories" | "recent";

export interface ParsedTelegramNews {
  isCommand: boolean;
  command?: TelegramCommand;
  title: string;
  excerpt: string;
  contentHtml: string;
  status: "PUBLISHED" | "DRAFT";
  articleType: "NEWS" | "ANALYSIS" | "OPINION";
  categorySlug: string;
  isFeatured: boolean;
  isBreaking: boolean;
  isAuthorColumn: boolean;
  tags: string[];
  sources: { label: string; url: string }[];
  errorReason?: string;
}

const CATEGORY_HASHTAG_MAP: Record<string, string> = {
  dunya: "dunyo",
  dünya: "dunyo",
  dunyo: "dunyo",
  siyaset: "siyosat",
  siyosat: "siyosat",
  diplomasi: "diplomatiya",
  diplomatiya: "diplomatiya",
  ekonomi: "iqtisodiyot",
  iqtisodiyot: "iqtisodiyot",
  teknoloji: "texnologiya",
  texnologiya: "texnologiya",
  siber: "kiberxavfsizlik",
  kiber: "kiberxavfsizlik",
  kiberxavfsizlik: "kiberxavfsizlik",
  siberguvenlik: "kiberxavfsizlik",
  tahlil: "tahlil",
  kose: "mualliflik-maqolalari",
  köşe: "mualliflik-maqolalari",
  mualliflik: "mualliflik-maqolalari",
};

const CONTROL_HASHTAGS = new Set([
  "taslak",
  "draft",
  "yayin",
  "yayın",
  "publish",
  "manset",
  "manşet",
  "sondakika",
  "tezkor",
  "kose",
  "köşe",
  "yazar",
  "analiz",
]);

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function normalizeTagKey(tag: string): string {
  return tag
    .toLowerCase()
    .replaceAll("ı", "i")
    .replaceAll("ğ", "g")
    .replaceAll("ü", "u")
    .replaceAll("ş", "s")
    .replaceAll("ö", "o")
    .replaceAll("ç", "c");
}

export function isAuthorizedTelegramUser(userId: number | string | undefined | null): boolean {
  if (userId === undefined || userId === null) return false;
  const raw = (process.env.TELEGRAM_ALLOWED_USER_IDS || "").trim();
  if (!raw) return false;
  const allowed = new Set(
    raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
  );
  return allowed.has(String(userId));
}

export function parseTelegramNewsText(
  rawText: string,
  defaultStatus: "PUBLISHED" | "DRAFT" = "PUBLISHED"
): ParsedTelegramNews {
  const emptyResult: ParsedTelegramNews = {
    isCommand: false,
    title: "",
    excerpt: "",
    contentHtml: "",
    status: defaultStatus,
    articleType: "NEWS",
    categorySlug: "dunyo",
    isFeatured: false,
    isBreaking: false,
    isAuthorColumn: false,
    tags: [],
    sources: [],
  };

  const trimmed = (rawText || "").trim();
  if (!trimmed) {
    return { ...emptyResult, errorReason: "empty" };
  }

  // Handle slash commands
  if (trimmed.startsWith("/")) {
    const cmdWord = trimmed.split(/\s+/)[0].toLowerCase().split("@")[0];
    if (cmdWord === "/start") return { ...emptyResult, isCommand: true, command: "start" };
    if (cmdWord === "/yardim" || cmdWord === "/help") {
      return { ...emptyResult, isCommand: true, command: "help" };
    }
    if (cmdWord === "/id") return { ...emptyResult, isCommand: true, command: "id" };
    if (cmdWord === "/kategoriler") {
      return { ...emptyResult, isCommand: true, command: "categories" };
    }
    if (cmdWord === "/son") return { ...emptyResult, isCommand: true, command: "recent" };
  }

  let status: "PUBLISHED" | "DRAFT" = defaultStatus;
  let articleType: "NEWS" | "ANALYSIS" | "OPINION" = "NEWS";
  let categorySlug = "dunyo";
  let hasExplicitCategory = false;
  let isFeatured = false;
  let isBreaking = false;
  let isAuthorColumn = false;
  const tags: string[] = [];
  const sources: { label: string; url: string }[] = [];

  // Extract optional source lines ("Kaynak: https://..." or "Source: https://...")
  const cleanedLines: string[] = [];
  for (const rawLine of trimmed.split(/\r?\n/)) {
    const line = rawLine.trim();
    const srcMatch = /^(?:kaynak|source|manba)\s*:\s*(https?:\/\/\S+)(?:\s+(.*))?$/i.exec(line);
    if (srcMatch) {
      sources.push({
        label: sanitizePlainText(srcMatch[2] || new URL(srcMatch[1]).hostname, 120),
        url: srcMatch[1],
      });
      continue;
    }
    cleanedLines.push(rawLine);
  }

  // Extract hashtags without corrupting normal URLs or punctuation
  let textWithoutHashtags = cleanedLines.join("\n").replace(
    /(^|\s)#([\p{L}\p{N}_-]{2,40})/gu,
    (_full, prefix: string, tagRaw: string) => {
      const normalized = normalizeTagKey(tagRaw);

      if (normalized === "taslak" || normalized === "draft") {
        status = "DRAFT";
        return prefix;
      }
      if (normalized === "yayin" || normalized === "publish") {
        status = "PUBLISHED";
        return prefix;
      }
      if (normalized === "manset") {
        isFeatured = true;
        return prefix;
      }
      if (normalized === "sondakika" || normalized === "tezkor") {
        isBreaking = true;
        return prefix;
      }
      if (normalized === "analiz") {
        articleType = "ANALYSIS";
        if (!hasExplicitCategory) categorySlug = "tahlil";
        return prefix;
      }
      if (normalized === "kose" || normalized === "yazar") {
        articleType = "OPINION";
        isAuthorColumn = true;
        categorySlug = "mualliflik-maqolalari";
        hasExplicitCategory = true;
        return prefix;
      }

      const mappedCat = CATEGORY_HASHTAG_MAP[normalized] || CATEGORY_HASHTAG_MAP[tagRaw.toLowerCase()];
      if (mappedCat) {
        categorySlug = mappedCat;
        hasExplicitCategory = true;
        if (mappedCat === "mualliflik-maqolalari") {
          articleType = "OPINION";
          isAuthorColumn = true;
        }
        return prefix;
      }

      if (!CONTROL_HASHTAGS.has(normalized) && tags.length < 10) {
        tags.push(tagRaw);
      }
      return prefix;
    }
  );

  textWithoutHashtags = textWithoutHashtags.replace(/[ \t]+\n/g, "\n").trim();
  const paragraphs = textWithoutHashtags
    .split(/\n{1,}/)
    .map((p) => sanitizePlainText(p, 8000))
    .filter(Boolean);

  if (paragraphs.length === 0) {
    return { ...emptyResult, errorReason: "no_text" };
  }

  let title = "";
  let bodyParagraphs: string[] = [];

  if (paragraphs.length === 1) {
    const single = paragraphs[0];
    // Split on sentence boundary if single long block was pasted
    const sentenceMatch = /^(.{10,160}?[.!?])\s+(.+)$/s.exec(single);
    if (sentenceMatch) {
      title = sentenceMatch[1].trim();
      bodyParagraphs = [sentenceMatch[2].trim()];
    } else {
      title = single.length > 140 ? `${single.slice(0, 137).trim()}...` : single;
      bodyParagraphs = [single];
    }
  } else {
    title = paragraphs[0].slice(0, 240);
    bodyParagraphs = paragraphs.slice(1);
  }

  if (title.length < 2 || bodyParagraphs.length === 0) {
    return { ...emptyResult, errorReason: "too_short" };
  }

  const rawHtml = bodyParagraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("\n");
  const contentHtml = sanitizeArticleHtml(rawHtml);
  const firstBody = bodyParagraphs[0];
  const excerpt = firstBody.length > 240 ? `${firstBody.slice(0, 237).trim()}...` : firstBody;

  return {
    isCommand: false,
    title,
    excerpt,
    contentHtml,
    status,
    articleType,
    categorySlug,
    isFeatured,
    isBreaking,
    isAuthorColumn,
    tags,
    sources,
  };
}
