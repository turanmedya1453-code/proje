import { prisma } from "@/lib/prisma";
import { recordAuditLog } from "@/lib/security/audit";
import { revalidatePublicSite } from "@/lib/revalidate-site";

/**
 * Processes due scheduled publications atomically.
 * Safe to invoke from cron endpoint (/api/cron/publish) or server requests.
 */
export async function processDueScheduledPublications(): Promise<{
  processedCount: number;
  publishedArticleIds: string[];
}> {
  const now = new Date();
  const dueJobs = await prisma.scheduledPublication.findMany({
    where: {
      status: "PENDING",
      publishAt: { lte: now },
    },
    include: {
      article: {
        select: { id: true, title: true, slug: true, status: true, deletedAt: true },
      },
    },
    take: 25,
  });

  const publishedArticleIds: string[] = [];

  for (const job of dueJobs) {
    if (!job.article || job.article.deletedAt) {
      await prisma.scheduledPublication.update({
        where: { id: job.id },
        data: { status: "CANCELLED", lastError: "Article deleted or missing" },
      });
      continue;
    }

    try {
      // Optimistic lock: claim job only if still PENDING
      const claimed = await prisma.scheduledPublication.updateMany({
        where: { id: job.id, status: "PENDING" },
        data: { status: "PROCESSING", attempts: { increment: 1 } },
      });
      if (claimed.count === 0) continue;

      await prisma.$transaction([
        prisma.article.update({
          where: { id: job.articleId },
          data: {
            status: "PUBLISHED",
            publishedAt: job.publishAt,
            scheduledFor: null,
          },
        }),
        prisma.scheduledPublication.update({
          where: { id: job.id },
          data: {
            status: "PUBLISHED",
            executedAt: new Date(),
            lastError: null,
          },
        }),
      ]);

      publishedArticleIds.push(job.articleId);

      await recordAuditLog({
        action: "ARTICLE_SCHEDULED_PUBLISH",
        resourceType: "article",
        resourceId: job.articleId,
        details: { title: job.article.title, slug: job.article.slug, scheduledAt: job.publishAt.toISOString() },
      });
    } catch (err) {
      await prisma.scheduledPublication
        .update({
          where: { id: job.id },
          data: {
            status: "FAILED",
            lastError: err instanceof Error ? err.message.slice(0, 500) : "Unknown error",
          },
        })
        .catch(() => undefined);
    }
  }

  if (publishedArticleIds.length > 0) {
    revalidatePublicSite();
  }

  return { processedCount: dueJobs.length, publishedArticleIds };
}
