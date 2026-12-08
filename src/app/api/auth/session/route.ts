import { NextResponse } from "next/server";
import { getAuthContext } from "@/lib/security/rbac";

export async function GET() {
  const ctx = await getAuthContext({ allowPendingMfa: true });
  if (!ctx) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  if (ctx.user.mfaEnabled && !ctx.session.mfaVerified) {
    return NextResponse.json({
      authenticated: false,
      mfaPending: true,
      csrfToken: ctx.session.csrfToken,
      user: {
        id: ctx.user.id,
        email: ctx.user.email,
        fullName: ctx.user.fullName,
      },
    });
  }

  return NextResponse.json({
    authenticated: true,
    csrfToken: ctx.session.csrfToken,
    user: ctx.user,
    permissions: Array.from(ctx.permissions),
  });
}
