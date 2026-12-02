import { Button } from "@repo/ui/components/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@repo/ui/components/dropdown-menu";
import { IconDeviceDesktop, IconMoon, IconSun } from "@tabler/icons-react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouteContext, useRouter } from "@tanstack/react-router";

import {
  resolveThemePreference,
  setThemeServerFn,
  themeQueryOptions,
  type ThemePreference,
  type ThemeState,
} from "@/lib/theme";

interface ThemeToggleProps {
  className?: React.ComponentProps<"button">["className"];
  variant?:
    | "secondary"
    | "ghost"
    | "link"
    | "default"
    | "outline"
    | "outlinebg"
    | "destructive"
    | null
    | undefined;
  size?:
    | "icon"
    | "icon-sm"
    | "icon-lg"
    | "icon-xs"
    | "default"
    | "sm"
    | "lg"
    | "xs"
    | null
    | undefined;
}

export function ThemeToggle({ className, variant = "secondary", size = "icon" }: ThemeToggleProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { theme } = useRouteContext({ from: "__root__" });
  const preference = theme.preference;

  async function toggleTheme(next: ThemePreference) {
    await setThemeServerFn({ data: next });

    const preferredScheme =
      typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";

    const nextState: ThemeState = {
      preference: next,
      resolved: resolveThemePreference(next, preferredScheme),
    };

    queryClient.setQueryData(themeQueryOptions().queryKey, nextState);
    await router.invalidate();
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={className} asChild>
        <Button variant={variant} size={size}>
          <IconMoon
            className={`absolute h-[1.2rem] w-[1.2rem] transition-all ${
              preference === "system"
                ? "scale-0 -rotate-90"
                : "scale-100 rotate-0 dark:scale-0 dark:-rotate-90"
            }`}
          />
          <IconSun
            className={`absolute h-[1.2rem] w-[1.2rem] transition-all ${
              preference === "system"
                ? "scale-0 rotate-90"
                : "scale-0 rotate-90 dark:scale-100 dark:rotate-0"
            }`}
          />
          <IconDeviceDesktop
            className={`absolute h-[1.2rem] w-[1.2rem] transition-all ${
              preference === "system" ? "scale-100 rotate-0" : "scale-0 -rotate-90"
            }`}
          />

          <span className="sr-only">Toggle theme</span>
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end">
        <DropdownMenuCheckboxItem
          checked={preference === "light"}
          onCheckedChange={(v) => v && toggleTheme("light")}
        >
          Light
        </DropdownMenuCheckboxItem>

        <DropdownMenuCheckboxItem
          checked={preference === "dark"}
          onCheckedChange={(v) => v && toggleTheme("dark")}
        >
          Dark
        </DropdownMenuCheckboxItem>

        <DropdownMenuCheckboxItem
          checked={preference === "system"}
          onCheckedChange={(v) => v && toggleTheme("system")}
        >
          System
        </DropdownMenuCheckboxItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
