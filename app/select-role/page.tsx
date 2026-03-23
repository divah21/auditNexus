"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Authenticated, Unauthenticated, AuthLoading } from "convex/react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Scale,
  Building2,
  Search,
  ArrowRight,
  CheckCircle,
  Shield,
} from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";

function RoleSelector() {
  const { user: clerkUser } = useUser();
  const currentUser = useQuery(api.users.getCurrentUser);
  const ensureUser = useMutation(api.users.ensureUser);
  const router = useRouter();
  const [selecting, setSelecting] = useState(false);

  // If user already has a role, redirect them to their dashboard
  useEffect(() => {
    if (currentUser === undefined) return;
    if (currentUser === null) return; // new user, show selector

    if (currentUser.role === "audit_firm") {
      router.replace("/firm");
    } else if (currentUser.role === "admin") {
      router.replace("/admin");
    } else {
      router.replace("/dashboard");
    }
  }, [currentUser, router]);

  // Still loading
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

  // Existing user — redirecting
  if (currentUser !== null) {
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

  const handleSelectRole = async (role: "customer" | "audit_firm") => {
    setSelecting(true);
    try {
      await ensureUser({ role });
      if (role === "audit_firm") {
        router.replace("/firm");
      } else {
        router.replace("/dashboard");
      }
    } catch (err) {
      console.error("Failed to create user:", err);
      setSelecting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-10">
          <Link href="/" className="inline-flex items-center gap-2.5 mb-8">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent shadow-lg shadow-accent/25">
              <Scale className="h-5 w-5 text-accent-foreground" />
            </div>
            <span className="text-2xl font-bold tracking-tight text-foreground">AuditNexus</span>
          </Link>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Welcome to AuditNexus
          </h1>
          <p className="mt-2 text-muted-foreground max-w-md mx-auto">
            How would you like to use the platform? You can always access other features later.
          </p>
        </div>

        {/* Role cards */}
        <div className="grid gap-4 sm:grid-cols-2">
          {/* Customer / Client */}
          <button
            disabled={selecting}
            onClick={() => handleSelectRole("customer")}
            className="group relative rounded-2xl border-2 border-border bg-card p-8 text-left transition-all duration-300 hover:border-accent hover:shadow-lg hover:shadow-accent/5 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-500/10 mb-5 group-hover:bg-blue-500/15 transition-colors">
              <Search className="h-7 w-7 text-blue-500" />
            </div>
            <h2 className="text-xl font-bold text-foreground mb-2">
              I need an audit
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed mb-5">
              Browse PAAB-approved audit firms, request quotes, and manage your audit engagements.
            </p>
            <div className="space-y-2">
              {["Browse audit services", "Request proposals", "Track engagements", "Chat with firms"].map((feat) => (
                <div key={feat} className="flex items-center gap-2 text-sm text-muted-foreground">
                  <CheckCircle className="h-3.5 w-3.5 text-accent shrink-0" />
                  {feat}
                </div>
              ))}
            </div>
            <div className="mt-6 flex items-center gap-2 text-sm font-semibold text-accent opacity-0 group-hover:opacity-100 transition-opacity">
              Continue as Client <ArrowRight className="h-4 w-4" />
            </div>
          </button>

          {/* Audit Firm */}
          <button
            disabled={selecting}
            onClick={() => handleSelectRole("audit_firm")}
            className="group relative rounded-2xl border-2 border-border bg-card p-8 text-left transition-all duration-300 hover:border-accent hover:shadow-lg hover:shadow-accent/5 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 mb-5 group-hover:bg-emerald-500/15 transition-colors">
              <Building2 className="h-7 w-7 text-emerald-500" />
            </div>
            <h2 className="text-xl font-bold text-foreground mb-2">
              I&apos;m an audit firm
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed mb-5">
              Register your firm, list your services, and receive client requests through the marketplace.
            </p>
            <div className="space-y-2">
              {["Create firm profile", "List audit services", "Receive client requests", "Manage engagements"].map((feat) => (
                <div key={feat} className="flex items-center gap-2 text-sm text-muted-foreground">
                  <CheckCircle className="h-3.5 w-3.5 text-accent shrink-0" />
                  {feat}
                </div>
              ))}
            </div>
            <div className="mt-6 flex items-center gap-2 text-sm font-semibold text-accent opacity-0 group-hover:opacity-100 transition-opacity">
              Continue as Firm <ArrowRight className="h-4 w-4" />
            </div>
          </button>
        </div>

        {/* Trust bar */}
        <div className="mt-8 flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <Shield className="h-3.5 w-3.5" />
          PAAB-regulated marketplace. Your data is secure.
        </div>
      </div>
    </div>
  );
}

export default function SelectRolePage() {
  return (
    <>
      <AuthLoading>
        <div className="flex min-h-screen items-center justify-center bg-background">
          <div className="flex flex-col items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/10">
              <Scale className="h-6 w-6 text-accent animate-pulse" />
            </div>
            <Skeleton className="h-5 w-40 rounded-lg" />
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
              Sign in first
            </h1>
            <p className="max-w-sm text-muted-foreground">
              You need to sign in before selecting your role.
            </p>
            <Link href="/sign-in">
              <Button
                size="lg"
                className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-xl h-11 px-6"
              >
                Sign in
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </Unauthenticated>

      <Authenticated>
        <RoleSelector />
      </Authenticated>
    </>
  );
}
