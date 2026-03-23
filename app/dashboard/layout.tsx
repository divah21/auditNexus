"use client";

import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Authenticated, Unauthenticated, AuthLoading } from "convex/react";
import { DashboardSidebar } from "@/components/dashboard-sidebar";
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Scale, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useEffect } from "react";

// Pages that any authenticated user can access (e.g. firm users browsing services)
const SHARED_PAGES = ["/dashboard/browse"];

function RoleRedirect({ children }: { children: React.ReactNode }) {
  const currentUser = useQuery(api.users.getCurrentUser);
  const router = useRouter();
  const pathname = usePathname();

  const isSharedPage = SHARED_PAGES.some((p) => pathname.startsWith(p));

  useEffect(() => {
    if (currentUser === undefined) return;
    if (isSharedPage) return;

    // New user with no Convex record — send to role selection
    if (currentUser === null) {
      router.replace("/select-role");
      return;
    }

    if (currentUser.role === "audit_firm") {
      router.replace("/firm");
    } else if (currentUser.role === "admin") {
      router.replace("/admin");
    }
  }, [currentUser, router, isSharedPage]);

  if (currentUser === undefined) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/10">
            <Scale className="h-6 w-6 text-accent animate-pulse" />
          </div>
          <Skeleton className="h-5 w-40 rounded-lg" />
        </div>
      </div>
    );
  }

  if (currentUser === null && !isSharedPage) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/10">
            <Scale className="h-6 w-6 text-accent animate-pulse" />
          </div>
          <p className="text-sm text-muted-foreground">Redirecting...</p>
        </div>
      </div>
    );
  }

  if (!isSharedPage && (currentUser?.role === "audit_firm" || currentUser?.role === "admin")) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/10">
            <Scale className="h-6 w-6 text-accent animate-pulse" />
          </div>
          <p className="text-sm text-muted-foreground">Redirecting...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <AuthLoading>
        <div className="flex min-h-screen items-center justify-center bg-background">
          <div className="flex flex-col items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/10">
              <Scale className="h-6 w-6 text-accent animate-pulse" />
            </div>
            <Skeleton className="h-5 w-40 rounded-lg" />
            <Skeleton className="h-4 w-28 rounded-lg" />
          </div>
        </div>
      </AuthLoading>

      <Unauthenticated>
        <div className="flex min-h-screen items-center justify-center bg-background">
          <div className="flex flex-col items-center gap-6 text-center px-6">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/10">
              <Scale className="h-7 w-7 text-accent" />
            </div>
            <h1 className="text-2xl font-bold text-foreground">
              Sign in to access your dashboard
            </h1>
            <p className="max-w-sm text-muted-foreground">
              You need to be signed in to browse services, manage requests, and
              access your account.
            </p>
            <div className="flex gap-3">
              <Link href="/sign-in">
                <Button
                  size="lg"
                  className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-xl h-11 px-6"
                >
                  Sign in
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/">
                <Button variant="outline" size="lg" className="rounded-xl h-11 px-6">
                  Back to Home
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </Unauthenticated>

      <Authenticated>
        <RoleRedirect>
          <SidebarProvider>
            <DashboardSidebar />
            <SidebarInset>
              <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border/40 px-4 bg-background/80 backdrop-blur-sm sticky top-0 z-10">
                <SidebarTrigger className="-ml-1 rounded-lg hover:bg-muted/60" />
                <Separator orientation="vertical" className="h-4" />
                <span className="text-sm font-medium text-foreground">
                  Dashboard
                </span>
              </header>
              <main className="flex-1 p-6 bg-muted/20">{children}</main>
            </SidebarInset>
          </SidebarProvider>
        </RoleRedirect>
      </Authenticated>
    </>
  );
}
