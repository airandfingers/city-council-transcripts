import { NextResponse } from "next/server";
import prisma from "@/app/lib/prisma";
import { cancelScheduledAlert } from "@/app/lib/alerts";
import { isAuthorized } from "@/app/lib/publish";

/**
 * POST /api/admin/alerts/[id]/cancel
 *
 * Auth: Authorization: Bearer <PUBLISH_API_KEY>
 *
 * Holds a DRAFTED or SENT_TO_ADMINS alert so the scheduled send skips it.
 * Called by the operator dashboard, next to the publish route.
 */
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Invalid alert id" }, { status: 400 });
  }

  const alert = await prisma.alert.findUnique({ where: { id }, select: { status: true } });
  if (!alert) return NextResponse.json({ error: `Alert ${id} not found` }, { status: 404 });
  if (alert.status !== "DRAFTED" && alert.status !== "SENT_TO_ADMINS") {
    return NextResponse.json({ error: `Alert ${id} is already ${alert.status}` }, { status: 409 });
  }

  await cancelScheduledAlert(id, "api:cancel");
  return NextResponse.json({ ok: true, alertId: id });
}
