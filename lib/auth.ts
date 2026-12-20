import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";

import { db, mongoClient } from "@/lib/mongodb";

/**
 * Better Auth server instance.
 * - Users are stored in MongoDB.
 * - Public sign-up always creates a CUSTOMER (`role` has input:false, so a
 *   client can never choose or change it).
 * - The jwt() plugin issues the Bearer token the Express API verifies.
 *
 * Required env variables (you create them in your own .env file):
 *   BETTER_AUTH_SECRET, BETTER_AUTH_URL, MONGODB_URI, MONGODB_DB (optional),
 *   GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET
 */
export const auth = betterAuth({
  database: mongodbAdapter(db, { client: mongoClient }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
    },
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "customer",
        input: false, // users can never set or change their own role
      },
      phone: { type: "string", required: false },
      isActive: {
        type: "boolean",
        required: false,
        defaultValue: true,
        input: false,
      },
    },
  },
  plugins: [
    jwt({
      jwt: {
        expirationTime: "15m",
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          name: user.name,
          role: (user as { role?: string }).role ?? "customer",
        }),
      },
    }),
    nextCookies(),
  ],
});
