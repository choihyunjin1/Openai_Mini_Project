import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { isDemoMode } from "@/lib/env";

export const demoUserEmail = "demo@local.test";

export async function getViewerEmail() {
  if (isDemoMode) {
    return demoUserEmail;
  }

  const session = await auth();
  return session?.user?.email ?? null;
}

export async function requireUserEmail() {
  const email = await getViewerEmail();

  if (!email) {
    throw new Error("UNAUTHORIZED");
  }

  return email;
}

export function unauthorizedJson() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}
