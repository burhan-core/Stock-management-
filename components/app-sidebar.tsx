"use client"

import {
  Box,
  LayoutDashboard,
  ShoppingCart,
  Truck,
  Users,
  BarChart3,
  Settings,
  Package,
  Factory,
} from "lucide-react"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
} from "@/components/ui/sidebar"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import Link from "next/link"
import { usePathname } from "next/navigation"

export function AppSidebar() {
  const pathname = usePathname()

  const routes = [
    {
      name: "Dashboard",
      icon: LayoutDashboard,
      path: "/",
    },
    {
      name: "Inventory",
      icon: Box,
      path: "/inventory",
    },
    {
      name: "Sales Orders",
      icon: ShoppingCart,
      path: "/sales",
    },
    {
      name: "Purchase Orders",
      icon: Truck,
      path: "/purchases",
    },
    {
      name: "Warehouse",
      icon: Package,
      path: "/warehouse",
    },
    {
      name: "Customers",
      icon: Users,
      path: "/customers",
    },
    {
      name: "Suppliers",
      icon: Factory,
      path: "/suppliers",
    },
    {
      name: "Reports",
      icon: BarChart3,
      path: "/reports",
    },
  ]

  return (
    <Sidebar variant="floating" collapsible="icon" className="border-r-0 bg-sidebar">
      <SidebarHeader className="mb-2 mt-2">
        <div className="flex items-center gap-2 px-2">

          <div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
            <span className="truncate font-semibold text-foreground">Stock Management</span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarMenu className="gap-1 px-2">
          {routes.map((route) => (
            <SidebarMenuItem key={route.path}>
              <SidebarMenuButton
                asChild
                isActive={pathname === route.path}
                tooltip={route.name}
                className="transition-all hover:bg-sidebar-accent hover:text-sidebar-accent-foreground data-[active=true]:bg-primary/10 data-[active=true]:text-primary"
              >
                <Link href={route.path}>
                  <route.icon className="h-4 w-4" />
                  <span>{route.name}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>

      <SidebarFooter className="p-2">
        <SidebarSeparator className="mb-2 bg-sidebar-border" />
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip="Settings">
              <Link href="/settings">
                <Settings className="h-4 w-4" />
                <span>Settings</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <div className="mt-2 flex items-center gap-2 rounded-lg border border-sidebar-border bg-sidebar-accent/50 p-2 group-data-[collapsible=icon]:hidden">
            <Avatar className="h-8 w-8 rounded-lg">
              <AvatarImage src="/placeholder-user.jpg" alt="Admin" />
              <AvatarFallback className="rounded-lg bg-primary text-primary-foreground">BM</AvatarFallback>
            </Avatar>
            <div className="grid flex-1 text-left text-sm leading-tight">
              <span className="truncate font-semibold text-foreground">Burhanuddin</span>
              <span className="truncate text-xs text-muted-foreground">System Admin</span>
            </div>

          </div>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
