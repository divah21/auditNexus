"use client";

import { useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { Authenticated, Unauthenticated, AuthLoading } from "convex/react";
import { useMemo } from "react";
import { ServiceCard } from "@/components/service-card";
import { HowItWorks } from "@/components/how-it-works";
import { WhyAuditNexus } from "@/components/why-auditnexus";
import { SocialProof } from "@/components/social-proof";
import { AuditCategories } from "@/components/audit-categories";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowRight,
  Building2,
  FileCheck,
  Scale,
  Star,
  BarChart3,
  ArrowUpRight,
} from "lucide-react";
import Link from "next/link";

/* ─────────────── Featured Services ─────────────── */

function FeaturedServices() {
  const services = useQuery(api.services.listPublicServices, {});

  if (services === undefined) {
    return (
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-56 w-full rounded-2xl bg-white/5" />
        ))}
      </div>
    );
  }

  if (services.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-white/15 bg-white/5 p-16 text-center">
        <Building2 className="mx-auto h-10 w-10 text-white/20 mb-4" />
        <p className="text-base font-medium text-white/60">No audit services available yet.</p>
        <p className="text-sm text-white/30 mt-1">Check back soon as firms are being onboarded.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {services.slice(0, 6).map((svc) => (
        <ServiceCard key={svc._id} service={svc} firm={svc.firm} variant="dark" />
      ))}
    </div>
  );
}

/* ─────────────── Data ─────────────── */


const trustedBy = ["Deloitte", "EY", "KPMG", "PwC", "Grant Thornton", "BDO", "RSM", "Baker Tilly", "Mazars", "Moore"];

/* ─────────────── Role-aware dashboard link ─────────────── */

function useDashboardHref() {
  const currentUser = useQuery(api.users.getCurrentUser);
  return useMemo(() => {
    if (!currentUser) return "/dashboard";
    if (currentUser.role === "audit_firm") return "/firm";
    if (currentUser.role === "admin") return "/admin";
    return "/dashboard";
  }, [currentUser]);
}

function DashboardButton({ children, className }: { children: React.ReactNode; className?: string }) {
  const href = useDashboardHref();
  return (
    <Link href={href}>
      <Button size="sm" className={className}>
        {children}
      </Button>
    </Link>
  );
}

function AuthenticatedDashboardCTA() {
  const href = useDashboardHref();
  return (
    <Link href={href}>
      <Button size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90 h-12 px-8 text-base font-semibold rounded-lg shadow-lg shadow-accent/25">
        Go to Dashboard <ArrowRight className="ml-2 h-4 w-4" />
      </Button>
    </Link>
  );
}

function AuthenticatedBottomCTA() {
  const href = useDashboardHref();
  return (
    <Link href={href}>
      <Button size="lg" className="bg-white text-teal-700 hover:bg-white/90 h-13 px-10 text-base font-semibold rounded-full shadow-xl shadow-black/15 hover:shadow-2xl hover:-translate-y-0.5 transition-all duration-300">
        Go to Dashboard <ArrowRight className="ml-2 h-4 w-4" />
      </Button>
    </Link>
  );
}

/* ─────────────── Main Component ─────────────── */

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 h-16">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent">
              <Scale className="h-4 w-4 text-accent-foreground" />
            </div>
            <span className="text-xl font-bold tracking-tight text-foreground">AuditNexus</span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            <a href="#services" className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors rounded-lg hover:bg-muted">
              Find Services
            </a>
            <a href="#how-it-works" className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors rounded-lg hover:bg-muted">
              How It Works
            </a>
            <a href="#categories" className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors rounded-lg hover:bg-muted">
              Categories
            </a>
            <Link href="/firm" className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors rounded-lg hover:bg-muted">
              For Firms
            </Link>
          </nav>

          <nav className="flex items-center gap-3">
            <AuthLoading><Skeleton className="h-9 w-20 rounded-lg" /></AuthLoading>
            <Unauthenticated>
              <Link href="/sign-in">
                <Button variant="ghost" size="sm" className="text-sm font-medium text-foreground">
                  Log In
                </Button>
              </Link>
              <Link href="/sign-up">
                <Button size="sm" className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-lg h-9 px-5 text-sm font-medium">
                  Sign Up
                </Button>
              </Link>
            </Unauthenticated>
            <Authenticated>
              <DashboardButton className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-lg h-9 px-5 text-sm font-medium">
                Dashboard <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
              </DashboardButton>
            </Authenticated>
          </nav>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden rounded-b-3xl mx-3 sm:mx-4 md:mx-6 min-h-130 md:min-h-150">
          {/* Background — image with CSS fallback gradient */}
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{
              backgroundImage: "url('/images/bg-finance.jpg'), linear-gradient(135deg, #0f2027 0%, #203a43 50%, #2c5364 100%)",
            }}
          />
          {/* Ambient glow effects */}
          <div className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-accent/20 blur-[128px]" />
          <div className="pointer-events-none absolute -bottom-20 right-10 h-72 w-72 rounded-full bg-accent/10 blur-[100px]" />
          {/* Dark overlay for text contrast */}
          <div className="absolute inset-0 bg-linear-to-r from-black/75 via-black/50 to-transparent" />

          <div className="relative mx-auto max-w-7xl px-6 sm:px-10 pt-20 pb-20 md:pt-28 md:pb-28 lg:pt-32 lg:pb-32">
            <div className="grid items-center gap-12 lg:grid-cols-2">
              {/* Left: Text content */}
              <div>
                <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[3.5rem] leading-[1.08]">
                  Find the right audit firm
                  <br />
                  for your business
                </h1>
                <p className="mt-6 max-w-lg text-base sm:text-lg text-white/70 leading-relaxed">
                  Connect with PAAB-approved audit firms, compare proposals, and manage engagements — all on one trusted platform.
                </p>

                {/* CTA Buttons */}
                <div className="mt-8 flex flex-col sm:flex-row gap-3">
                  <Unauthenticated>
                    <Link href="/sign-up">
                      <Button size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90 h-12 px-8 text-base font-semibold rounded-lg shadow-lg shadow-accent/25">
                        I need an audit <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </Link>
                    <Link href="/sign-up">
                      <Button size="lg" className="h-12 px-8 text-base font-semibold rounded-lg bg-white/10 text-white border-0 hover:bg-white/20 backdrop-blur-sm">
                        I&apos;m an audit firm
                      </Button>
                    </Link>
                  </Unauthenticated>
                  <Authenticated>
                    <AuthenticatedDashboardCTA />
                  </Authenticated>
                  <AuthLoading><Skeleton className="h-12 w-52 rounded-lg bg-white/10" /></AuthLoading>
                </div>

                {/* Quick category pills */}
                <div className="mt-8 flex flex-wrap items-center gap-2">
                  {["Financial Audit", "Tax Advisory", "Compliance", "Internal Audit"].map((cat) => (
                    <a
                      key={cat}
                      href="#services"
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-4 py-1.5 text-sm text-white/70 hover:bg-white/15 hover:text-white transition-colors backdrop-blur-sm"
                    >
                      {cat} <ArrowRight className="h-3 w-3" />
                    </a>
                  ))}
                </div>
              </div>

              {/* Right: Floating dashboard preview cards */}
              <div className="hidden lg:block relative">
                {/* Main stat card */}
                <div className="relative ml-auto w-80 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/15 p-6 shadow-2xl">
                  <div className="flex items-center gap-3 mb-5">
                    <div className="h-10 w-10 rounded-xl bg-accent/20 flex items-center justify-center">
                      <Building2 className="h-5 w-5 text-accent" />
                    </div>
                    <div>
                      <p className="text-xs text-white/50">Registered Firms</p>
                      <p className="text-2xl font-bold text-white">50+</p>
                    </div>
                  </div>
                  <div className="space-y-3">
                    {[
                      { name: "Grant Thornton BW", status: "Approved", color: "bg-emerald-400" },
                      { name: "BDO Botswana", status: "Approved", color: "bg-emerald-400" },
                      { name: "RSM Advisory", status: "Pending", color: "bg-amber-400" },
                    ].map((firm) => (
                      <div key={firm.name} className="flex items-center justify-between rounded-lg bg-white/5 px-3 py-2.5">
                        <div className="flex items-center gap-2.5">
                          <div className="h-7 w-7 rounded-md bg-white/10 flex items-center justify-center text-[10px] font-bold text-white/80">
                            {firm.name.substring(0, 2)}
                          </div>
                          <span className="text-sm text-white/80">{firm.name}</span>
                        </div>
                        <span className="flex items-center gap-1.5 text-xs text-white/60">
                          <span className={`h-1.5 w-1.5 rounded-full ${firm.color}`} />
                          {firm.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Floating notification card */}
                <div className="absolute -top-4 -left-6 w-64 rounded-xl bg-white/10 backdrop-blur-xl border border-white/15 p-4 shadow-xl animate-in fade-in slide-in-from-left-4 duration-700">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                      <FileCheck className="h-4 w-4 text-emerald-400" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-white">New Proposal Received</p>
                      <p className="text-[11px] text-white/50">From Tau & Associates</p>
                    </div>
                  </div>
                </div>

                {/* Floating rating card */}
                <div className="absolute -bottom-6 -left-10 w-56 rounded-xl bg-white/10 backdrop-blur-xl border border-white/15 p-4 shadow-xl animate-in fade-in slide-in-from-bottom-4 duration-700 delay-300">
                  <div className="flex items-center gap-2 mb-2">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    ))}
                    <span className="text-xs font-semibold text-white ml-1">5.0</span>
                  </div>
                  <p className="text-xs text-white/60">&ldquo;Outstanding audit quality and communication.&rdquo;</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Trusted By */}
        <section className="border-b border-border">
          <div className="mx-auto px-6 py-10">
            <p className="text-center text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground/50 mb-7">
              Trusted by 800+ clients
            </p>
            <div className="relative overflow-hidden">
              <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-24 bg-linear-to-r from-background to-transparent z-10" />
              <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-24 bg-linear-to-l from-background to-transparent z-10" />
              <div className="flex w-max animate-marquee">
                {[...trustedBy, ...trustedBy].map((name, i) => (
                  <span
                    key={`${name}-${i}`}
                    className="text-[15px] font-extrabold tracking-wide text-foreground/15 uppercase select-none whitespace-nowrap mx-8"
                  >
                    {name}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        <AuditCategories />

        <HowItWorks />


        <WhyAuditNexus />

        {/* Featured Services */}
        <section
          id="services"
          className="relative overflow-hidden rounded-3xl mx-3 sm:mx-4 md:mx-6 mt-6"
          style={{ background: "linear-gradient(135deg, #0c1222 0%, #162032 50%, #0c1222 100%)" }}
        >
          {/* Decorative grid */}
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)",
              backgroundSize: "60px 60px",
            }}
          />

          {/* Glow accents */}
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-accent/5 rounded-full blur-[150px]" />
          <div className="absolute bottom-0 left-1/4 w-80 h-80 bg-blue-500/5 rounded-full blur-[120px]" />

          <div className="relative mx-auto max-w-7xl px-6 sm:px-10 pt-20 pb-24">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-12">
              <div>
                <div className="flex items-center gap-2.5 mb-4">
                  <div className="h-8 w-8 rounded-lg bg-accent/20 flex items-center justify-center">
                    <BarChart3 className="h-4 w-4 text-accent" />
                  </div>
                  <span className="text-xs font-semibold uppercase tracking-[0.15em] text-accent">Live Marketplace</span>
                </div>
                <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  Available audit services
                </h2>
                <p className="mt-2 text-slate-400 max-w-lg">
                  Browse services from approved firms and request a quote.
                </p>
              </div>
              <Authenticated>
                <Link href="/dashboard/browse">
                  <Button variant="outline" size="sm" className="rounded-full px-5 text-sm border-white/20 text-white hover:bg-white/10 hover:text-white">
                    View all <ArrowUpRight className="ml-1.5 h-3.5 w-3.5" />
                  </Button>
                </Link>
              </Authenticated>
            </div>

            {/* Service cards */}
            <FeaturedServices />

            {/* Bottom CTA */}
            <div className="mt-12 text-center">
              <Unauthenticated>
                <Link href="/sign-in">
                  <Button size="lg" className="rounded-full px-8 h-12 text-base font-semibold bg-accent text-accent-foreground hover:bg-accent/90 shadow-lg shadow-accent/20">
                    Sign in to browse all services <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </Unauthenticated>
            </div>
          </div>
        </section>

        <SocialProof />

        {/* CTA */}
        <section
          className="relative overflow-hidden rounded-3xl mx-3 sm:mx-4 md:mx-6 mt-6"
          style={{ background: "linear-gradient(135deg, #0d4a4a 0%, #0f766e 30%, #0d9488 60%, #0f766e 100%)" }}
        >
          {/* Animated decorative shapes */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute -top-20 -right-20 h-64 w-64 rounded-full bg-white/5 animate-[pulse_6s_ease-in-out_infinite]" />
            <div className="absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-white/5 animate-[pulse_5s_ease-in-out_infinite_1s]" />
            <div className="absolute top-1/2 left-1/3 h-32 w-32 rounded-full bg-white/3 animate-[pulse_4s_ease-in-out_infinite_2s]" />
            {/* Diagonal lines pattern */}
            <div
              className="absolute inset-0 opacity-[0.04]"
              style={{ backgroundImage: "repeating-linear-gradient(45deg, transparent, transparent 30px, white 30px, white 31px)" }}
            />
          </div>

          {/* Glow */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-48 bg-white/5 rounded-full blur-[100px]" />

          <div className="relative mx-auto max-w-7xl px-6 sm:px-10 py-20 md:py-24">
            <div className="flex flex-col items-center text-center gap-4">
              <div className="flex items-center gap-2.5 mb-2">
                <div className="h-px w-10 bg-white/30" />
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-white/60">Get Started Today</span>
                <div className="h-px w-10 bg-white/30" />
              </div>
              <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl max-w-2xl leading-tight">
                Find audit firms that can help you build what&apos;s next
              </h2>
              <p className="text-white/60 max-w-lg mt-1">
                Join hundreds of businesses already using AuditNexus to streamline their audit engagements.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-4 mt-6">
                <Unauthenticated>
                  <Link href="/sign-up">
                    <Button size="lg" className="bg-white text-teal-700 hover:bg-white/90 h-13 px-10 text-base font-semibold rounded-full shadow-xl shadow-black/15 hover:shadow-2xl hover:-translate-y-0.5 transition-all duration-300">
                      Get Started Free <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </Unauthenticated>
                <Authenticated>
                  <AuthenticatedBottomCTA />
                </Authenticated>
                <Link href="/firm">
                  <Button size="lg" className="bg-transparent border border-white/25 text-white hover:bg-white/10 h-13 px-10 text-base rounded-full backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 shadow-none">
                    Register Your Firm
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer
        className="relative overflow-hidden mt-6"
        style={{ background: "linear-gradient(180deg, #080d18 0%, #0a1020 50%, #060b14 100%)" }}
      >
        {/* Subtle grid */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)",
            backgroundSize: "80px 80px",
          }}
        />
        {/* Top glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-32 bg-accent/5 rounded-full blur-[100px]" />

        <div className="relative mx-auto max-w-7xl px-6 sm:px-10 pt-16 pb-10">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <Link href="/" className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent">
                  <Scale className="h-4 w-4 text-accent-foreground" />
                </div>
                <span className="text-lg font-bold text-white">AuditNexus</span>
              </Link>
              <p className="mt-4 text-sm text-slate-500 leading-relaxed max-w-xs">
                The regulated audit marketplace connecting businesses with PAAB-approved audit firms in Botswana.
              </p>
              {/* Social links placeholder */}
              <div className="flex items-center gap-3 mt-6">
                {["X", "in", "f"].map((s) => (
                  <a
                    key={s}
                    href="#"
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-white/5 border border-white/8 text-[11px] font-bold text-slate-500 hover:bg-white/10 hover:text-white transition-all duration-300"
                  >
                    {s}
                  </a>
                ))}
              </div>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white/80 mb-5">For Clients</h4>
              <div className="flex flex-col gap-3">
                <Link href="/dashboard/browse" className="text-sm text-slate-500 hover:text-accent transition-colors duration-200">Find Audit Firms</Link>
                <Link href="/dashboard/my-requests" className="text-sm text-slate-500 hover:text-accent transition-colors duration-200">Track Requests</Link>
                <Link href="/dashboard/company" className="text-sm text-slate-500 hover:text-accent transition-colors duration-200">Company Profile</Link>
                <a href="#how-it-works" className="text-sm text-slate-500 hover:text-accent transition-colors duration-200">How It Works</a>
              </div>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white/80 mb-5">For Firms</h4>
              <div className="flex flex-col gap-3">
                <Link href="/firm" className="text-sm text-slate-500 hover:text-accent transition-colors duration-200">Register Your Firm</Link>
                <Link href="/firm/services" className="text-sm text-slate-500 hover:text-accent transition-colors duration-200">List Services</Link>
                <Link href="/firm/requests" className="text-sm text-slate-500 hover:text-accent transition-colors duration-200">Manage Requests</Link>
              </div>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white/80 mb-5">Company</h4>
              <div className="flex flex-col gap-3">
                <a href="#" className="text-sm text-slate-500 hover:text-accent transition-colors duration-200">About Us</a>
                <a href="#" className="text-sm text-slate-500 hover:text-accent transition-colors duration-200">Help & Support</a>
                <a href="#" className="text-sm text-slate-500 hover:text-accent transition-colors duration-200">Trust & Safety</a>
                <a href="#" className="text-sm text-slate-500 hover:text-accent transition-colors duration-200">Blog</a>
              </div>
            </div>
          </div>
          <div className="mt-14 flex flex-col items-center gap-4 border-t border-white/6 pt-8 sm:flex-row sm:justify-between">
            <p className="text-xs text-slate-600">&copy; {new Date().getFullYear()} AuditNexus. All rights reserved.</p>
            <div className="flex items-center gap-6">
              <a href="#" className="text-xs text-slate-600 hover:text-slate-400 transition-colors">Terms of Service</a>
              <a href="#" className="text-xs text-slate-600 hover:text-slate-400 transition-colors">Privacy Policy</a>
              <a href="#" className="text-xs text-slate-600 hover:text-slate-400 transition-colors">Accessibility</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
