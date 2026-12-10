import { z } from "zod";

export const loginSchema = z.object({
  identifier: z.string().trim().min(3).max(160),
  password: z.string().min(8).max(200),
});

export const mfaVerifySchema = z.object({
  code: z.string().trim().min(6).max(20),
});

export const passwordResetRequestSchema = z.object({
  email: z.string().trim().email().max(160),
});

export const passwordResetConfirmSchema = z.object({
  token: z.string().trim().min(32).max(128),
  newPassword: z
    .string()
    .min(10, "Parol kamida 10 ta belgidan iborat bo‘lishi kerak")
    .max(200)
    .regex(/[A-Z]/, "Parolda kamida bitta katta harf bo‘lishi kerak")
    .regex(/[a-z]/, "Parolda kamida bitta kichik harf bo‘lishi kerak")
    .regex(/[0-9]/, "Parolda kamida bitta raqam bo‘lishi kerak"),
});

export const articleTypeEnum = z.enum(["NEWS", "ANALYSIS", "OPINION", "SPONSORED"]);
export const articleStatusEnum = z.enum(["DRAFT", "PUBLISHED", "SCHEDULED", "UNPUBLISHED", "ARCHIVED"]);

export const articleInputSchema = z.object({
  title: z.string().trim().min(2, "Sarlavha kamida 2 ta belgidan iborat bo‘lishi kerak").max(240),
  slug: z.string().trim().max(140).optional().nullable(),
  excerpt: z.string().trim().max(600).optional().default(""),
  contentHtml: z.string().min(1, "Maqola matnini kiriting").max(300000),
  contentJson: z.string().max(400000).optional().nullable(),
  coverImageUrl: z.string().trim().max(500).optional().nullable(),
  coverImageAlt: z.string().trim().max(300).optional().default(""),
  coverImageCaption: z.string().trim().max(400).optional().default(""),
  articleType: articleTypeEnum.default("NEWS"),
  status: articleStatusEnum.default("DRAFT"),
  isFeatured: z.boolean().optional().default(false),
  isBreaking: z.boolean().optional().default(false),
  isEditorsPick: z.boolean().optional().default(false),
  isAuthorColumn: z.boolean().optional().default(false),
  categoryId: z.string().trim().min(1, "Kategoriya tanlang"),
  authorId: z.string().trim().min(1, "Muallifni tanlang"),
  tags: z.array(z.string().trim().min(1).max(60)).max(15).optional().default([]),
  seoTitle: z.string().trim().max(180).optional().default(""),
  seoDescription: z.string().trim().max(320).optional().default(""),
  ogImageUrl: z.string().trim().max(500).optional().nullable(),
  canonicalUrl: z.string().trim().max(500).optional().nullable(),
  sources: z
    .array(
      z.object({
        label: z.string().trim().max(200),
        url: z.string().trim().max(500),
      })
    )
    .max(20)
    .optional()
    .default([]),
  relatedSlugs: z.array(z.string().trim().max(140)).max(10).optional().default([]),
  scheduledFor: z.string().datetime().optional().nullable(),
  changeSummary: z.string().trim().max(240).optional().default(""),
});

export const categoryInputSchema = z.object({
  name: z.string().trim().min(2).max(100),
  slug: z.string().trim().max(120).optional(),
  description: z.string().trim().max(500).optional().default(""),
  imageUrl: z.string().trim().max(500).optional().nullable(),
  parentId: z.string().trim().optional().nullable(),
  sortOrder: z.number().int().min(0).max(999).optional().default(0),
  showInNav: z.boolean().optional().default(true),
  isActive: z.boolean().optional().default(true),
});

export const authorInputSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().max(120).optional(),
  title: z.string().trim().min(2).max(160),
  bio: z.string().trim().min(10).max(3000),
  avatarUrl: z.string().trim().max(500).optional().nullable(),
  email: z.string().trim().email().max(160).optional().or(z.literal("")),
  socialLinks: z
    .object({
      x: z.string().trim().max(300).optional(),
      telegram: z.string().trim().max(300).optional(),
      linkedin: z.string().trim().max(300).optional(),
      website: z.string().trim().max(300).optional(),
    })
    .optional()
    .default({}),
  isChiefAuthor: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(true),
  userId: z.string().trim().optional().nullable(),
});

export const publicCommentSchema = z.object({
  articleId: z.string().trim().min(1),
  authorName: z.string().trim().min(2).max(80),
  authorEmail: z.string().trim().email().max(160),
  body: z.string().trim().min(5).max(2000),
  website: z.string().max(100).optional(), // honeypot
});

export const newsletterSubscribeSchema = z.object({
  email: z.string().trim().email().max(160),
  name: z.string().trim().max(100).optional().default(""),
  website: z.string().max(100).optional(), // honeypot
});

export const contactFormSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  subject: z.string().trim().min(3).max(200),
  message: z.string().trim().min(10).max(4000),
  website: z.string().max(100).optional(), // honeypot
});

export const userCreateSchema = z.object({
  email: z.string().trim().email().max(160),
  username: z.string().trim().min(3).max(50).regex(/^[a-zA-Z0-9._-]+$/),
  fullName: z.string().trim().min(2).max(120),
  password: passwordResetConfirmSchema.shape.newPassword,
  roleName: z.enum(["SUPER_ADMIN", "ADMIN", "EDITOR", "AUTHOR"]),
  isActive: z.boolean().optional().default(true),
});

export const siteSettingsSchema = z.object({
  siteName: z.string().trim().min(2).max(120),
  siteTagline: z.string().trim().min(2).max(240),
  siteDescription: z.string().trim().min(10).max(1000),
  logoUrl: z.string().trim().max(500),
  faviconUrl: z.string().trim().max(500),
  contactEmail: z.string().trim().email().max(160),
  contactPhone: z.string().trim().max(60),
  contactAddress: z.string().trim().max(300),
  socialLinksJson: z.string().max(4000),
  breakingTickerJson: z.string().max(8000),
  featuredConfigJson: z.string().max(4000),
  footerContentJson: z.string().max(8000),
  seoDefaultTitle: z.string().trim().max(180),
  seoDefaultDesc: z.string().trim().max(320),
  analyticsId: z.string().trim().max(80),
  commentsEnabled: z.boolean(),
  maintenanceMode: z.boolean(),
  adsense: z
    .object({
      enabled: z.boolean().optional().default(false),
      publisherId: z.string().trim().max(60).optional().default(""),
      autoAdsEnabled: z.boolean().optional().default(true),
      homeBannerSlot: z.string().trim().max(30).optional().default(""),
      articleInlineSlot: z.string().trim().max(30).optional().default(""),
      articleFooterSlot: z.string().trim().max(30).optional().default(""),
    })
    .optional(),
});
