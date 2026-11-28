import { eq } from "drizzle-orm";
import NextAuth, { type DefaultSession } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { adminUsers, db } from "@/lib/db";
import { DUMMY_HASH, verifyPassword } from "@/lib/password";
import { verifyTurnstile } from "@/lib/turnstile";

type Role = "admin" | "agent";
declare module "next-auth" {
  interface User { role?: Role }
  interface Session { user: { id: string; role: Role } & DefaultSession["user"] }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt", maxAge: 12 * 60 * 60 },
  pages: { signIn: "/admin/login" },
  providers: [
    Credentials({
      credentials: { email: {}, password: {}, turnstile: {} },
      // The admin_users table is the allow-list: only people in it can sign in.
      async authorize(c, req) {
        const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;
        if (!(await verifyTurnstile(c.turnstile, ip))) return null;
        const email = String(c.email ?? "").trim().toLowerCase();
        const password = String(c.password ?? "");
        if (!email || !password || password.length > 200) return null;
        const user = await db.query.adminUsers.findFirst({ where: eq(adminUsers.email, email) });
        const ok = await verifyPassword(password, user?.passwordHash ?? DUMMY_HASH);
        return user && ok ? { id: user.id, email: user.email, name: user.name, role: user.role } : null;
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) { token.uid = user.id; token.role = user.role; }
      return token;
    },
    session({ session, token }) {
      session.user.id = token.uid as string;
      session.user.role = token.role as Role;
      return session;
    },
  },
});
