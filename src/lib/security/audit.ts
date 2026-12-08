import { prisma } from "@/lib/prisma";

export interface AuditLogInput {
  userId?: string | null;
  action: string;
  resourceType: string;
  resourceId?: string | null;
  details?: Record<string, unknown>;
  ipAddress?: string | null;
  userAgent?: string | null;
}

export async function recordAuditLog(input: AuditLogInput): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        userId: input.userId ?? null,
        action: input.action.slice(0, 100),
        resourceType: input.resourceType.slice(0, 50),
        resourceId: input.resourceId ? input.resourceId.slice(0, 100) : null,
        detailsJson: JSON.stringify(input.details ?? {}).slice(0, 4000),
        ipAddress: input.ipAddress ? input.ipAddress.slice(0, 100) : null,
        userAgent: input.userAgent ? input.userAgent.slice(0, 300) : null,
      },
    });
  } catch (err) {
    console.error("[AUDIT_LOG_ERROR]", err);
  }
}
