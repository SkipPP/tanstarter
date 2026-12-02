import { authQueryOptions } from "@repo/auth/tanstack/queries";
import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

import { safeInternalRedirectPath } from "@/lib/safe-redirect";

export const Route = createFileRoute("/_auth")({
  component: Outlet,
  beforeLoad: async ({ context, location }) => {
    const user = await context.queryClient.query({
      ...authQueryOptions(),
      staleTime: "static",
    });

    if (!user) {
      const redirectPath = safeInternalRedirectPath(`${location.pathname}${location.searchStr}`);

      throw redirect({
        to: "/login",
        search: {
          redirect: redirectPath,
        },
      });
    }

    // re-return to update type as non-null for child routes
    return { user };
  },
  head: () => ({
    meta: [
      { title: "Dashboard — TanStarter" },
      { name: "robots", content: "noindex, nofollow, noarchive" },
    ],
  }),
});
