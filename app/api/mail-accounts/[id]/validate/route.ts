import { NextResponse } from "next/server";
import { getAccountById, getEncryptedSecret, updateAccountValidation } from "@/lib/repositories";
import { requireUserEmail, unauthorizedJson } from "@/lib/session";
import { validateImapConnection } from "@/lib/mail/imap";
import { isDemoMode } from "@/lib/env";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const ownerEmail = await requireUserEmail();
    const { id } = await params;
    const account = await getAccountById(id, ownerEmail);

    if (!account) {
      return NextResponse.json({ error: "Account not found" }, { status: 404 });
    }

    if (account.protocol !== "IMAP") {
      await updateAccountValidation(id, {
        status: "INVALID",
        error: "POP3 validation is not enabled in the MVP build."
      });
      return NextResponse.json({ status: "POP3 validation is not enabled in the MVP build." }, { status: 200 });
    }

    if (isDemoMode) {
      await updateAccountValidation(id, { status: "VALID", error: null });
      return NextResponse.json({ status: "Demo validation succeeded" });
    }

    const encryptedSecret = await getEncryptedSecret(id);

    if (!encryptedSecret) {
      return NextResponse.json({ error: "Account secret not available" }, { status: 400 });
    }

    await validateImapConnection(account, encryptedSecret);
    await updateAccountValidation(id, { status: "VALID", error: null });

    return NextResponse.json({ status: "IMAP validation succeeded" });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return unauthorizedJson();
    }

    const { id } = await params;
    const message = error instanceof Error ? error.message : "Validation failed";
    await updateAccountValidation(id, { status: "ERROR", error: message }).catch(() => undefined);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
