import type { AuthQueryResult } from "@repo/auth/tanstack/queries";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@repo/ui/components/sidebar";
import { IconDashboard, IconInnerShadowTop } from "@tabler/icons-react";
import { Link } from "@tanstack/react-router";
import * as React from "react";

import { NavMain } from "@/components/layout/nav-main";
import { NavUser } from "@/components/layout/nav-user";

const navMain = [
  {
    title: "Dashboard",
    url: "/app",
    icon: IconDashboard,
  },
];

interface AppSidebarProps extends React.ComponentProps<typeof Sidebar> {
  user: AuthQueryResult;
}

export function AppSidebar({ user, ...props }: AppSidebarProps) {
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild className="data-[slot=sidebar-menu-button]:p-1.5!">
              <Link to="/app">
                <IconInnerShadowTop className="size-5!" />
                <span className="text-base font-semibold">TanStarter</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <NavMain items={navMain} />
      </SidebarContent>

      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
