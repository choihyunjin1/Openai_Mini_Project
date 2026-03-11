import { NextResponse } from "next/server";
import { listMessages } from "@/lib/repositories";
import { requireUserEmail, unauthorizedJson } from "@/lib/session";

export async function GET(request: Request) {
  try {
    const ownerEmail = await requireUserEmail();
    const { searchParams } = new URL(request.url);
    const messages = await listMessages(ownerEmail, {
      disposition: searchParams.get("disposition") ?? undefined,
      riskLevel: searchParams.get("riskLevel") ?? undefined
    });
    return NextResponse.json({ messages });
  } catch (error) {
    return error instanceof Error && error.message === "UNAUTHORIZED"
      ? unauthorizedJson()
      : NextResponse.json({ error: "Failed to load messages" }, { status: 500 });
  }
}
