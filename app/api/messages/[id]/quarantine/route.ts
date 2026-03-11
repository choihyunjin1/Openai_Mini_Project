import { NextResponse } from "next/server";
import { quarantineMessage } from "@/lib/repositories";
import { requireUserEmail, unauthorizedJson } from "@/lib/session";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const ownerEmail = await requireUserEmail();
    const { id } = await params;
    const message = await quarantineMessage(id, ownerEmail);

    if (!message) {
      return NextResponse.json({ error: "Message not found" }, { status: 404 });
    }

    return NextResponse.json({ message, status: "Message quarantined" });
  } catch (error) {
    return error instanceof Error && error.message === "UNAUTHORIZED"
      ? unauthorizedJson()
      : NextResponse.json({ error: "Failed to quarantine message" }, { status: 500 });
  }
}
