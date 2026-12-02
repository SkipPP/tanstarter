/* oxlint-disable typescript/no-deprecated -- shim across QueryClient typings that may lack `.query` */
import type {
  DefaultError,
  EnsureQueryDataOptions,
  QueryClient,
  QueryKey,
} from "@tanstack/react-query";

/**
 * Imperative "get from cache or fetch" used in route `beforeLoad` / loaders.
 *
 * Prefer this over calling `queryClient.query` / `ensureQueryData` directly so
 * call sites stay stable across TanStack Query minors (`.query` is new;
 * `ensureQueryData` is deprecated but still the widely-typed API).
 */
export function ensureQueryData<
  TQueryFnData,
  TError = DefaultError,
  TData = TQueryFnData,
  TQueryKey extends QueryKey = QueryKey,
>(
  queryClient: QueryClient,
  options: EnsureQueryDataOptions<TQueryFnData, TError, TData, TQueryKey>,
): Promise<TData> {
  // `QueryClient#query({ ..., staleTime: "static" })` is the long-term API, but
  // some tooling still resolves older QueryClient typings without `.query`.
  const client = queryClient as QueryClient & {
    query?: (
      opts: EnsureQueryDataOptions<TQueryFnData, TError, TData, TQueryKey> & {
        staleTime: "static";
      },
    ) => Promise<TData>;
  };

  if (typeof client.query === "function") {
    return client.query({ ...options, staleTime: "static" });
  }

  return queryClient.ensureQueryData(options);
}
