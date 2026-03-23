"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { UserButton, useClerk } from "@clerk/nextjs";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import {
  Scale,
  LayoutDashboard,
  Search,
  FileText,
  Building,
  User,
  Home,
  ShieldCheck,
  LogOut,
  ChevronRight,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const customerNavItems = [
  {
    title: "Overview",
    href: "/dashboard",
    icon: LayoutDashboard,
    color: "text-blue-500 bg-blue-500/10",
  },
  {
    title: "Browse Services",
    href: "/dashboard/browse",
    icon: Search,
    color: "text-teal-500 bg-teal-500/10",
  },
  {
    title: "My Requests",
    href: "/dashboard/my-requests",
    icon: FileText,
    color: "text-violet-500 bg-violet-500/10",
  },
  {
    title: "Company Profile",
    href: "/dashboard/company",
    icon: Building,
    color: "text-amber-500 bg-amber-500/10",
  },
  {
    title: "Account",
    href: "/dashboard/profile",
    icon: User,
    color: "text-rose-500 bg-rose-500/10",
  },
];

export function DashboardSidebar() {
  const pathname = usePathname();
  const currentUser = useQuery(api.users.getCurrentUser);
  const { signOut } = useClerk();

  return (
    <Sidebar collapsible="icon" variant="inset">
      <SidebarHeader className="pb-0">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild className="hover:bg-transparent">
              <Link href="/">
                <div className="flex aspect-square size-9 items-center justify-center rounded-xl bg-accent text-accent-foreground shadow-sm">
                  <Scale className="size-4" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-bold text-foreground">AuditNexus</span>
                  <span className="truncate text-[11px] text-muted-foreground">
                    Customer Portal
                  </span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarSeparator className="my-3" />

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60 px-3">
            Menu
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-0.5 px-1">
              {customerNavItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      tooltip={item.title}
                      className={`h-10 rounded-xl transition-all duration-200 ${
                        isActive
                          ? "bg-accent/10 text-accent font-medium"
                          : "hover:bg-muted/60"
                      }`}
                    >
                      <Link href={item.href}>
                        <div className={`flex size-7 items-center justify-center rounded-lg ${isActive ? "bg-accent/15" : item.color} transition-colors`}>
                          <item.icon className={`size-3.5 ${isActive ? "text-accent" : ""}`} />
                        </div>
                        <span className="text-[13px]">{item.title}</span>
                        {isActive && (
                          <ChevronRight className="ml-auto size-3.5 text-accent/50" />
                        )}
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator className="my-2" />

        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60 px-3">
            Quick Links
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-0.5 px-1">
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="Home" className="h-10 rounded-xl hover:bg-muted/60">
                  <Link href="/">
                    <div className="flex size-7 items-center justify-center rounded-lg bg-slate-500/10 text-slate-500">
                      <Home className="size-3.5" />
                    </div>
                    <span className="text-[13px]">Home Page</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              {currentUser?.role === "admin" && (
                <SidebarMenuItem>
                  <SidebarMenuButton asChild tooltip="Admin Panel" className="h-10 rounded-xl hover:bg-muted/60">
                    <Link href="/admin">
                      <div className="flex size-7 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-500">
                        <ShieldCheck className="size-3.5" />
                      </div>
                      <span className="text-[13px]">Admin Panel</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="pt-0">
        <SidebarSeparator className="mb-3" />
        <SidebarMenu>
          <SidebarMenuItem>
            <div className="flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-muted/50 transition-colors cursor-default">
              <UserButton
                afterSignOutUrl="/"
                appearance={{
                  elements: { avatarBox: "h-9 w-9 rounded-xl" },
                }}
              />
              <div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                {currentUser ? (
                  <>
                    <span className="truncate font-semibold text-[13px]">
                      {currentUser.name}
                    </span>
                    <span className="truncate text-[11px] text-muted-foreground">
                      {currentUser.role === "admin"
                        ? "Admin"
                        : currentUser.role === "audit_firm"
                          ? "Audit Firm"
                          : "Customer"}
                    </span>
                  </>
                ) : (
                  <>
                    <Skeleton className="h-4 w-24 rounded-md" />
                    <Skeleton className="h-3 w-16 mt-1 rounded-md" />
                  </>
                )}
              </div>
            </div>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip="Log out"
              onClick={() => signOut({ redirectUrl: "/" })}
              className="h-9 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/5 transition-all duration-200"
            >
              <LogOut className="size-4" />
              <span className="text-[13px]">Log out</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
