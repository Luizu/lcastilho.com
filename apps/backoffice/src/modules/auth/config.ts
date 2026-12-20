import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";
import { isAllowedAccount } from "./policy";

export function authConfigured(): boolean {
  const {
    AUTH_SECRET,
    AUTH_GITHUB_ID,
    AUTH_GITHUB_SECRET,
    BACKOFFICE_ORIGIN,
    BACKOFFICE_ADMIN_GITHUB_ACCOUNT_ID,
  } = process.env;
  return Boolean(
    AUTH_SECRET &&
      AUTH_SECRET.length >= 32 &&
      AUTH_GITHUB_ID &&
      AUTH_GITHUB_SECRET &&
      BACKOFFICE_ADMIN_GITHUB_ACCOUNT_ID &&
      /^[0-9]+$/.test(BACKOFFICE_ADMIN_GITHUB_ACCOUNT_ID) &&
      BACKOFFICE_ORIGIN?.startsWith("https://"),
  );
}

export const { auth, handlers, signIn, signOut } = NextAuth({
  providers: [GitHub({ authorization: { params: { scope: "read:user" } } })],
  session: { strategy: "jwt", maxAge: 60 * 60 * 8 },
  trustHost: true,
  pages: { signIn: "/login", error: "/login" },
  callbacks: {
    signIn({ account }) {
      return isAllowedAccount(
        account?.provider,
        account?.providerAccountId,
        process.env.BACKOFFICE_ADMIN_GITHUB_ACCOUNT_ID,
      );
    },
    jwt({ token, account }) {
      if (
        account &&
        isAllowedAccount(
          account.provider,
          account.providerAccountId,
          process.env.BACKOFFICE_ADMIN_GITHUB_ACCOUNT_ID,
        )
      ) {
        token.ownerAccount = account.providerAccountId;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user && typeof token.ownerAccount === "string") {
        session.user.id = token.ownerAccount;
      }
      return session;
    },
  },
});
