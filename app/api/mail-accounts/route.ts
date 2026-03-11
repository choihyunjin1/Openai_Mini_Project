import { NextResponse } from "next/server";
import { z } from "zod";
import { applyProviderPreset } from "@/lib/providers";
import { createAccount, listAccounts } from "@/lib/repositories";
import { requireUserEmail, unauthorizedJson } from "@/lib/session";

const schema = z.object({
  label: z.string().min(2),
  provider: z.enum(["GMAIL", "YAHOO", "NAVER", "CUSTOM"]),
  protocol: z.enum(["IMAP", "POP3"]),
  email: z.string().email(),
  username: z.string().min(2),
  password: z.string().min(4),
  host: z.string().min(3),
  port: z.number().int().positive(),
  useTls: z.boolean()
});

export async function GET() {
  try {
    const ownerEmail = await requireUserEmail();
    const accounts = await listAccounts(ownerEmail);
    return NextResponse.json({ accounts });
  } catch (error) {
    return error instanceof Error && error.message === "UNAUTHORIZED"
      ? unauthorizedJson()
      : NextResponse.json({ error: "Failed to load accounts" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const ownerEmail = await requireUserEmail();
    const payload = schema.parse(await request.json());
    const account = await createAccount(ownerEmail, applyProviderPreset(payload));
    return NextResponse.json({ account }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return unauthorizedJson();
    }

    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues[0]?.message ?? "Invalid account payload" }, { status: 400 });
    }

    return NextResponse.json({ error: "Failed to create mail account" }, { status: 500 });
  }
}
