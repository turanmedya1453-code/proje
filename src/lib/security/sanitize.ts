import sanitizeHtml from "sanitize-html";

const ALLOWED_VIDEO_EMBED_HOSTS = new Set([
  "www.youtube.com",
  "youtube.com",
  "www.youtube-nocookie.com",
  "player.vimeo.com",
]);

function isSafeEmbedSrc(src: string): boolean {
  try {
    const parsed = new URL(src);
    return parsed.protocol === "https:" && ALLOWED_VIDEO_EMBED_HOSTS.has(parsed.hostname.toLowerCase());
  } catch {
    return false;
  }
}

export function isSafeHttpOrRelativeUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  // Block protocol-relative URLs like //evil.com
  if (trimmed.startsWith("//")) return false;
  if (trimmed.startsWith("/")) {
    // Disallow backslash confusion
    return !trimmed.includes("\\");
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:" || parsed.protocol === "mailto:";
  } catch {
    return false;
  }
}

export function isSafeRedirectPath(path: string | null | undefined, fallback = "/admin"): string {
  if (!path) return fallback;
  const trimmed = path.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.includes("\\")) {
    return fallback;
  }
  return trimmed;
}

export function isPrivateOrMetadataHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (
    lower === "localhost" ||
    lower === "127.0.0.1" ||
    lower === "::1" ||
    lower === "0.0.0.0" ||
    lower === "169.254.169.254" ||
    lower.endsWith(".local") ||
    lower.endsWith(".internal")
  ) {
    return true;
  }
  // Basic IPv4 RFC1918 & link-local checks
  if (/^10\./.test(lower)) return true;
  if (/^192\.168\./.test(lower)) return true;
  if (/^172\.(1[6-9]|2\d|3[0-1])\./.test(lower)) return true;
  if (/^169\.254\./.test(lower)) return true;
  return false;
}

export function validateExternalHttpsUrl(raw: string): URL | null {
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol !== "https:") return null;
    if (isPrivateOrMetadataHost(parsed.hostname)) return null;
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Strict allowlist sanitizer for Rich Text article HTML.
 * Eliminates script tags, event handlers (onload, onerror...), javascript:/data: URLs,
 * SVG payloads, style injection, and unauthorized iframes.
 */
export function sanitizeArticleHtml(dirtyHtml: string): string {
  if (!dirtyHtml) return "";

  const cleaned = sanitizeHtml(dirtyHtml, {
    allowedTags: [
      "h1",
      "h2",
      "h3",
      "h4",
      "h5",
      "h6",
      "p",
      "br",
      "hr",
      "strong",
      "b",
      "em",
      "i",
      "u",
      "s",
      "blockquote",
      "ul",
      "ol",
      "li",
      "a",
      "img",
      "figure",
      "figcaption",
      "table",
      "thead",
      "tbody",
      "tr",
      "th",
      "td",
      "code",
      "pre",
      "iframe",
      "div",
      "span",
    ],
    allowedAttributes: {
      a: ["href", "target", "rel", "title"],
      img: ["src", "alt", "title", "width", "height", "loading"],
      iframe: ["src", "title", "width", "height", "allowfullscreen", "frameborder"],
      th: ["colspan", "rowspan", "scope"],
      td: ["colspan", "rowspan"],
      p: ["style"],
      h1: ["style", "id"],
      h2: ["style", "id"],
      h3: ["style", "id"],
      h4: ["style", "id"],
      div: ["data-youtube-video"],
    },
    allowedStyles: {
      p: {
        "text-align": [/^(left|right|center|justify)$/],
      },
      h1: {
        "text-align": [/^(left|right|center|justify)$/],
      },
      h2: {
        "text-align": [/^(left|right|center|justify)$/],
      },
      h3: {
        "text-align": [/^(left|right|center|justify)$/],
      },
      h4: {
        "text-align": [/^(left|right|center|justify)$/],
      },
    },
    allowedSchemes: ["http", "https", "mailto"],
    allowedSchemesByTag: {
      img: ["http", "https"],
      iframe: ["https"],
    },
    allowProtocolRelative: false,
    disallowedTagsMode: "discard",
    transformTags: {
      a: (tagName, attribs) => {
        const href = attribs.href && isSafeHttpOrRelativeUrl(attribs.href) ? attribs.href.trim() : "#";
        const isExternal = href.startsWith("http://") || href.startsWith("https://");
        return {
          tagName,
          attribs: {
            ...attribs,
            href,
            ...(isExternal ? { target: "_blank", rel: "noopener noreferrer nofollow" } : {}),
          },
        };
      },
      img: (tagName, attribs) => {
        const src = attribs.src && isSafeHttpOrRelativeUrl(attribs.src) ? attribs.src.trim() : "";
        if (!src) {
          return { tagName: "span", attribs: {} };
        }
        return {
          tagName,
          attribs: {
            src,
            alt: (attribs.alt || "").slice(0, 300),
            ...(attribs.title ? { title: attribs.title.slice(0, 200) } : {}),
            loading: "lazy",
          },
        };
      },
      iframe: (_tagName, attribs) => {
        if (!attribs.src || !isSafeEmbedSrc(attribs.src)) {
          return { tagName: "span", attribs: {} as Record<string, string> };
        }
        return {
          tagName: "iframe",
          attribs: {
            src: attribs.src,
            title: (attribs.title || "Embedded video").slice(0, 150),
            width: "100%",
            height: "420",
            allowfullscreen: "true",
            frameborder: "0",
          } as Record<string, string>,
        };
      },
    },
  });

  return cleaned.trim();
}

/**
 * Strips all HTML tags and control characters for plain-text fields
 * (titles, excerpts, comments, names, categories, SEO metadata).
 */
export function sanitizePlainText(input: string, maxLength = 5000): string {
  if (!input) return "";
  const stripped = sanitizeHtml(input, { allowedTags: [], allowedAttributes: {} });
  return stripped
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, maxLength);
}

export function slugify(input: string): string {
  const map: Record<string, string> = {
    "o‘": "o",
    "o'": "o",
    "g‘": "g",
    "g'": "g",
    "sh": "sh",
    "ch": "ch",
    "ğ": "g",
    "ü": "u",
    "ş": "s",
    "ı": "i",
    "ö": "o",
    "ç": "c",
    "ə": "e",
  };
  let s = input.toLowerCase().trim();
  for (const [k, v] of Object.entries(map)) {
    s = s.replaceAll(k, v);
  }
  return s
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 110);
}

export function estimateReadingTimeMinutes(htmlOrText: string): number {
  const plain = sanitizePlainText(htmlOrText, 200000);
  const words = plain.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}
