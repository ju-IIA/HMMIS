import NextAuth from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import type { NextAuthOptions } from 'next-auth';

const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;
const nextAuthSecret = process.env.NEXTAUTH_SECRET;

if (!googleClientId || !googleClientSecret) {
  console.warn(
    '[auth] Missing GOOGLE_CLIENT_ID or GOOGLE_CLIENT_SECRET. Google sign-in will be disabled until they are provided.'
  );
}

if (!nextAuthSecret) {
  console.warn('[auth] Missing NEXTAUTH_SECRET. Sessions will not be secure without it.');
}

const authOptions: NextAuthOptions = {
  secret: nextAuthSecret,
  session: {
    strategy: 'jwt'
  },
  providers: [
    GoogleProvider({
      clientId: googleClientId ?? 'missing-client-id',
      clientSecret: googleClientSecret ?? 'missing-client-secret'
    })
  ],
  callbacks: {
    async jwt({ token, account, profile }) {
      if (account && profile) {
        token.sub = profile.sub ?? token.sub;
        const picture = (profile as { picture?: string }).picture;
        if (picture) {
          (token as Record<string, unknown>).picture = picture;
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        const user = session.user as typeof session.user & {
          id?: string;
          image?: string | null;
        };
        user.id = (token.sub ?? (token as Record<string, unknown>).id) as string | undefined;
        const picture = (token as Record<string, unknown>).picture as string | undefined;
        if (picture) {
          user.image = picture;
        }
      }
      return session;
    }
  },
  pages: {
    signIn: '/' // reuse landing/login page
  }
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
