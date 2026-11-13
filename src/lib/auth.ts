import NextAuth, { type NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import AdminConfigModel from "@/models/AdminConfig";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        await connectDB();

        // Load admin config (passwordHash uses select:false — must be explicit)
        const adminConfig = await AdminConfigModel.findOne({
          key: "admin",
        }).select("+passwordHash");

        // TEMP DEBUG
        console.log("[auth] config found:", !!adminConfig, "| has hash:", !!adminConfig?.passwordHash);

        if (!adminConfig) return null;

        const typedEmail = credentials.email.trim().toLowerCase();

        // TEMP DEBUG
        console.log("[auth] typed:", typedEmail, "| stored:", adminConfig.email?.toLowerCase());

        // Case-insensitive email match
        if (typedEmail !== adminConfig.email.toLowerCase()) return null;

        // Timing-safe password verification
        const isValid = await bcrypt.compare(
          credentials.password as string,
          adminConfig.passwordHash
        );

        // TEMP DEBUG
        console.log("[auth] password valid:", isValid, "| hash prefix:", adminConfig.passwordHash?.slice(0, 4));

        if (!isValid) return null;

        return {
          id: "admin",
          email: adminConfig.email,
          role: "admin",
        };
      },
    }),
  ],
  session: { strategy: "jwt" },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as any).role;
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        (session.user as any).id = token.id;
        (session.user as any).role = token.role;
      }
      return session;
    },
  },
  pages: {
    signIn: "/admin/login",
  },
  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);
export { handler };

// Helper to get server-side session in API routes
export { getServerSession } from "next-auth/next";