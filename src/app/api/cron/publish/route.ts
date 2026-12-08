import { NextRequest, NextResponse } from "next/server";
import { processDueScheduledPublications } from "@/lib/scheduler";
import { constantTimeEqual } from "@/lib/security/crypto";
import { getAuthContext, PERMISSIONS } from "@/lib/security/rbac";
import { revalidatePublicSite } from "@/lib/revalidate-site";

async function handleCron(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  const expectedSecret = process.env.CRON_SECRET;

  let authorized = false;
  if (expectedSecret && authHeader?.startsWith("Bearer ")) {
    const provided = authHeader.slice(7).trim();
    if (constantTimeEqual(provided, expectedSecret)) {
      authorized = true;
    }
  }

  if (!authorized) {
    const ctx = await getAuthContext();
    if (ctx && ctx.permissions.has(PERMISSIONS.ARTICLES_PUBLISH)) {
      authorized = true;
    }
  }

  if (!authorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = await processDueScheduledPublications();
  if (result.publishedArticleIds.length > 0) {
    revalidatePublicSite();
  }
  return NextResponse.json({ ok: true, ...result });
}

export async function GET(request: NextRequest) {
  return handleCron(request);
}

export async function POST(request: NextRequest) {
  return handleCron(request);
}
