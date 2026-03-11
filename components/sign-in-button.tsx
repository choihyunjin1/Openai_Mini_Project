"use client";

import { signIn } from "next-auth/react";

export function SignInButton() {
  return (
    <button className="button button-primary button-large" onClick={() => signIn("google")}>
      Google 계정으로 로그인
    </button>
  );
}
