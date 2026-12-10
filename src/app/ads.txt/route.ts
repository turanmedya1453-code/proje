import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { buildAdsTxtContent, parseAdSenseFromFeaturedJson } from "@/lib/adsense";

export const dynamic = "force-dynamic";

export async function GET() {
  const settings = await prisma.siteSetting
    .findUnique({ where: { id: "default" }, select: { featuredConfigJson: true } })
    .catch(() => null);

  const adsense = parseAdSenseFromFeaturedJson(settings?.featuredConfigJson);
  const content = buildAdsTxtContent(adsense.publisherId);

  return new NextResponse(content, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
