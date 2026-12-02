import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { getCookie, getRequest, setCookie } from "@tanstack/react-start/server";
import { z } from "zod";

const storageKey = "theme";

const themePreferenceSchema = z.enum(["light", "dark", "system"]);
export type ThemePreference = z.infer<typeof themePreferenceSchema>;
export type ResolvedTheme = "light" | "dark";

export type ThemeState = {
  preference: ThemePreference;
  resolved: ResolvedTheme;
};

/** @deprecated Prefer ThemePreference; kept for existing imports. */
export type Theme = ThemePreference;

export function parseThemePreference(value: string | undefined): ThemePreference {
  const parsed = themePreferenceSchema.safeParse(value ?? "dark");
  return parsed.success ? parsed.data : "dark";
}

export function resolveThemePreference(
  preference: ThemePreference,
  preferredScheme?: string | null,
): ResolvedTheme {
  if (preference === "light" || preference === "dark") {
    return preference;
  }

  return preferredScheme === "light" ? "light" : "dark";
}

export const getThemeServerFn = createServerFn().handler((): ThemeState => {
  const preference = parseThemePreference(getCookie(storageKey));
  const preferredScheme = getRequest().headers.get("sec-ch-prefers-color-scheme");

  return {
    preference,
    resolved: resolveThemePreference(preference, preferredScheme),
  };
});

export const themeQueryOptions = () =>
  queryOptions({
    queryKey: ["theme"],
    queryFn: ({ signal }) => getThemeServerFn({ signal }),
    // Cookie only changes via setThemeServerFn; invalidate manually on toggle.
    staleTime: Number.POSITIVE_INFINITY,
  });

export const setThemeServerFn = createServerFn()
  .validator(themePreferenceSchema)
  .handler(({ data }) =>
    setCookie(storageKey, data, {
      path: "/",
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 365,
    }),
  );
