import { authMiddleware, freshAuthMiddleware } from "@repo/auth/tanstack/middleware";
import { createServerFn } from "@tanstack/react-start";

/**
 * Example protected server function: requires an authenticated user.
 * Use `authMiddleware` for typical reads where cookie-cache staleness is OK.
 *
 * @example
 * export const myProtectedFn = createServerFn()
 *   .middleware([authMiddleware])
 *   .handler(async ({ context }) => {
 *     // context.user is typed and guaranteed by the middleware
 *     return doSomething(context.user);
 *   });
 */
export const $getGreeting = createServerFn()
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    return {
      message: `A message for ${context.user.name} from a protected server function`,
    };
  });

/**
 * Example of a sensitive/fresh-session check.
 * Prefer `freshAuthMiddleware` for destructive mutations (bypass cookie cache).
 */
export const $getFreshSessionEmail = createServerFn()
  .middleware([freshAuthMiddleware])
  .handler(async ({ context }) => {
    return {
      email: context.user.email,
      emailVerified: context.user.emailVerified,
    };
  });
