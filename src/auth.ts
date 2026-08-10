import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

/**
 * Central Auth.js configuration.
 *
 * This is the ONLY place OAuth provider credentials are read. It runs
 * exclusively on the server: `handlers` is consumed by the Route Handler,
 * `auth()` is used in Server Components/Route Handlers/`proxy.ts` to read
 * the session, and `signIn`/`signOut` are called from Server Actions.
 */
export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [Google],
  pages: {
    // Send users to our own login screen instead of the Auth.js default.
    signIn: "/",
    error: "/error",
  },
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async session({ session }) {
      return session;
    },
  },
});
