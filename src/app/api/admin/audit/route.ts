import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { PERMISSIONS, requireApiAuth } from "@/lib/security/rbac";

export async function GET(request: NextRequest) {
  const auth = await requireApiAuth(request, PERMISSIONS.AUDIT_READ);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const resourceType = request.nextUrl.searchParams.get("resourceType");
  const where: Record<string, unknown> = {};
  if (resourceType && resourceType !== "ALL") {
    where.resourceType = resourceType;
  }

  const logs = await prisma.auditLog.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 150,
    include: {
      user: { select: { email: true, fullName: true } },
    },
  });

  return NextResponse.json({ logs });
}
