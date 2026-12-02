import { useAuthSuspense } from "@repo/auth/tanstack/hooks";
import { queryOptions } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { $getFreshSessionEmail, $getGreeting } from "@/lib/example-protected-server";

const greetingQueryOptions = () =>
  queryOptions({
    queryKey: ["greeting"],
    queryFn: ({ signal }) => $getGreeting({ signal }),
    staleTime: 60_000,
  });

const freshSessionQueryOptions = () =>
  queryOptions({
    queryKey: ["fresh-session"],
    queryFn: ({ signal }) => $getFreshSessionEmail({ signal }),
    staleTime: 0,
  });

export const Route = createFileRoute("/_auth/app/")({
  component: AppIndex,
  loader: async ({ context }) => {
    const [greeting, freshSession] = await Promise.all([
      context.queryClient.query({
        ...greetingQueryOptions(),
        staleTime: "static",
      }),
      context.queryClient.query({
        ...freshSessionQueryOptions(),
        staleTime: "static",
      }),
    ]);

    return {
      greeting,
      freshSession,
    };
  },
});

function AppIndex() {
  // Components: prefer useAuth / useAuthSuspense (same query as layout beforeLoad).
  // Loaders / beforeLoad: prefer route context `{ user }` from `_auth`.
  const { user } = useAuthSuspense();
  const { greeting, freshSession } = Route.useLoaderData();

  if (!user) {
    return null;
  }

  return (
    <div className="space-y-2 px-4 py-2">
      <h1 className="text-2xl font-bold">Welcome back, {user.name}</h1>

      <p className="text-sm text-muted-foreground">{greeting.message}</p>

      <p className="text-sm text-muted-foreground">
        Fresh session email: {freshSession.email}
        {freshSession.emailVerified ? " (verified)" : " (unverified)"}
      </p>
    </div>
  );
}
