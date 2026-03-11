import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { isDemoMode } from "@/lib/env";

export const { handlers, signIn, signOut, auth } = NextAuth({
  trustHost: true,
  session: {
    strategy: "jwt"
  },
  providers: isDemoMode
    ? []
    : [
        Google({
          clientId: process.env.GOOGLE_CLIENT_ID ?? "",
          clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? ""
        })
      ],
  pages: {
    signIn: "/login"
  },
  callbacks: {
    async authorized({ auth: session, request }) {
      if (isDemoMode) {
        return true;
      }

      const { pathname } = request.nextUrl;

      if (pathname.startsWith("/login") || pathname.startsWith("/api/auth")) {
        return true;
      }

      return Boolean(session?.user?.email);
    }
  }
});
