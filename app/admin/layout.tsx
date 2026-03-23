"use client";

import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Authenticated, Unauthenticated, AuthLoading } from "convex/react";
import { AdminSidebar } from "@/components/admin-sidebar";
import {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Scale, ArrowRight, ShieldAlert } from "lucide-react";
import Link from "next/link";

function AdminGuard({ children }: { children: React.ReactNode }) {
  const currentUser = useQuery(api.users.getCurrentUser);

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

  if (!currentUser || currentUser.role !== "admin") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-6 text-center px-6">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-destructive/10">
            <ShieldAlert className="h-7 w-7 text-destructive" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">Access Denied</h1>
          <p className="max-w-sm text-muted-foreground">
            You don&apos;t have permission to access the PAAB admin panel. Only
            authorized administrators can view this area.
          </p>
          <Link href="/">
            <Button
              size="lg"
              className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-xl h-11 px-6"
            >
              Go to Home
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

export default function AdminLayout({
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
              Admin Sign-in Required
            </h1>
            <p className="max-w-sm text-muted-foreground">
              You need to be signed in as a PAAB admin to access this area.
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
        <AdminGuard>
          <SidebarProvider>
            <AdminSidebar />
            <SidebarInset>
              <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border/40 px-4 bg-background/80 backdrop-blur-sm sticky top-0 z-10">
                <SidebarTrigger className="-ml-1 rounded-lg hover:bg-muted/60" />
                <Separator orientation="vertical" className="h-4" />
                <span className="text-sm font-semibold text-accent">
                  PAAB Administration
                </span>
              </header>
              <main className="flex-1 p-6 bg-muted/20">{children}</main>
            </SidebarInset>
          </SidebarProvider>
        </AdminGuard>
      </Authenticated>
    </>
  );
}
