import { useEffect } from "react";

import type { ThemePreference } from "@/lib/theme";

/**
 * Keeps <html class> in sync when preference is "system" and the OS scheme changes.
 * Server-rendered class comes from sec-ch-prefers-color-scheme (or dark fallback).
 */
export function ThemeSync({ preference }: { readonly preference: ThemePreference }) {
  useEffect(() => {
    if (preference !== "system") {
      document.documentElement.classList.remove("light", "dark");
      document.documentElement.classList.add(preference);
      return;
    }

    const media = window.matchMedia("(prefers-color-scheme: dark)");

    const apply = () => {
      document.documentElement.classList.remove("light", "dark");
      document.documentElement.classList.add(media.matches ? "dark" : "light");
    };

    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [preference]);

  return null;
}
