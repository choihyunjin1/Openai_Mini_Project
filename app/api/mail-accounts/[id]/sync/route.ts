import { NextResponse } from "next/server";
import { getAccountById, queueSyncJob } from "@/lib/repositories";
import { requireUserEmail, unauthorizedJson } from "@/lib/session";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const ownerEmail = await requireUserEmail();
    const { id } = await params;
    const account = await getAccountById(id, ownerEmail);

    if (!account) {
      return NextResponse.json({ error: "Account not found" }, { status: 404 });
    }

    const job = await queueSyncJob(id, ownerEmail);
    return NextResponse.json({ job, status: "Sync job queued" }, { status: 202 });
  } catch (error) {
    return error instanceof Error && error.message === "UNAUTHORIZED"
      ? unauthorizedJson()
      : NextResponse.json({ error: "Failed to queue sync job" }, { status: 500 });
  }
}
