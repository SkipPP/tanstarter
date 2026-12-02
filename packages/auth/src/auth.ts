import "@tanstack/react-start/server-only";
import { drizzleAdapter } from "@better-auth/drizzle-adapter/relations-v2";
import { db } from "@repo/db";
import * as schema from "@repo/db/schema";
import { sendEmail } from "@repo/mail/resend";
import { resetPasswordEmailHtml, verificationEmailHtml } from "@repo/mail/templates";
import { betterAuth } from "better-auth/minimal";
import { tanstackStartCookies } from "better-auth/tanstack-start";

import { getOAuthProviders, requireEnv, requireHttpUrl } from "./env";

const env = requireEnv(["VITE_BASE_URL", "SERVER_AUTH_SECRET", "SERVER_MAIL_FROM"]);
const baseURL = requireHttpUrl("VITE_BASE_URL", env.VITE_BASE_URL);
const socialProviders = getOAuthProviders();

/**
 * Rate-limit storage:
 * - `memory` (default here): fine for single-node / local / SSRless-dev.
 * - For multi-instance production, switch to `database` (add Better Auth's
 *   `rateLimit` table via `pnpm auth:generate`) or `secondary-storage` (Redis).
 * @see https://www.better-auth.com/docs/concepts/rate-limit
 */
const rateLimitStorage =
  process.env.SERVER_AUTH_RATE_LIMIT_STORAGE === "database" ||
  process.env.SERVER_AUTH_RATE_LIMIT_STORAGE === "secondary-storage"
    ? process.env.SERVER_AUTH_RATE_LIMIT_STORAGE
    : "memory";

export const auth = betterAuth({
  baseURL,
  secret: env.SERVER_AUTH_SECRET,
  trustedOrigins: [baseURL],
  rateLimit: {
    enabled: true,
    storage: rateLimitStorage,
    window: 60,
    max: 100,
    customRules: {
      "/sign-in/email": { window: 60, max: 10 },
      "/sign-up/email": { window: 60, max: 5 },
      "/forget-password": { window: 60, max: 3 },
      "/request-password-reset": { window: 60, max: 3 },
      "/reset-password": { window: 60, max: 5 },
      "/send-verification-email": { window: 60, max: 3 },
      "/verify-email": { window: 60, max: 10 },
    },
  },
  telemetry: {
    enabled: false,
  },
  database: drizzleAdapter(db, {
    provider: "pg",
    schema,
  }),

  // https://www.better-auth.com/docs/integrations/tanstack#usage-tips
  plugins: [tanstackStartCookies()],

  // https://www.better-auth.com/docs/concepts/session-management#session-caching
  session: {
    cookieCache: {
      enabled: true,
      maxAge: 5 * 60, // 5 minutes
    },
  },

  socialProviders,

  // https://www.better-auth.com/docs/authentication/email-password
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    resetPasswordTokenExpiresIn: 3600, // 1 hour
    sendResetPassword: async ({ user, url }) => {
      await sendEmail({
        from: env.SERVER_MAIL_FROM,
        to: user.email,
        subject: "TANSTARTER - Reset your password",
        html: resetPasswordEmailHtml(url),
      });
    },
  },
  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
    expiresIn: 3600, // 1 hour
    sendVerificationEmail: async ({ user, url }) => {
      await sendEmail({
        from: env.SERVER_MAIL_FROM,
        to: user.email,
        subject: "TANSTARTER - Verify your email",
        html: verificationEmailHtml(url),
      });
    },
  },

  // https://www.better-auth.com/docs/adapters/drizzle#joins
  advanced: {
    database: {
      joins: true,
    },
  },
});
