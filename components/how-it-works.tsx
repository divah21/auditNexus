"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, FileSearch, GitCompare, Handshake } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

gsap.registerPlugin(ScrollTrigger);

const steps = [
  {
    step: "01",
    title: "Post your audit need",
    description:
      "Describe your requirements and we match you with PAAB-approved firms that specialize in your industry.",
    icon: FileSearch,
  },
  {
    step: "02",
    title: "Get proposals & compare",
    description:
      "Receive detailed proposals from qualified firms. Compare pricing, expertise, and reviews side-by-side.",
    icon: GitCompare,
  },
  {
    step: "03",
    title: "Engage & manage",
    description:
      "Negotiate terms, finalize the engagement, and track progress through your dedicated dashboard.",
    icon: Handshake,
  },
];

export function HowItWorks() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const particlesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 85%",
          once: true,
        },
      });

      // Heading entrance
      tl.fromTo(
        headingRef.current,
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, ease: "power3.out" }
      );

      // Cards stagger in
      const cards = cardsRef.current?.querySelectorAll(".hiw-card");
      if (cards) {
        tl.fromTo(
          cards,
          { y: 50, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.6, stagger: 0.12, ease: "power3.out" },
          "-=0.3"
        );
      }

      // Step numbers bounce in
      const stepNums = cardsRef.current?.querySelectorAll(".hiw-step-num");
      if (stepNums) {
        tl.fromTo(
          stepNums,
          { scale: 0.5, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.4, stagger: 0.1, ease: "back.out(2)" },
          "-=0.4"
        );
      }

      // Connector lines
      const connectors = cardsRef.current?.querySelectorAll(".hiw-connector");
      if (connectors) {
        tl.fromTo(
          connectors,
          { opacity: 0 },
          { opacity: 1, duration: 0.4, stagger: 0.15, ease: "power2.out" },
          "-=0.2"
        );
      }

      // Floating particles — continuous
      const particles = particlesRef.current?.querySelectorAll(".hiw-particle");
      if (particles) {
        particles.forEach((p, i) => {
          gsap.to(p, {
            y: `random(-30, 30)`,
            x: `random(-15, 15)`,
            duration: 3 + (i % 5) * 0.8,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
            delay: (i % 5) * 0.3,
          });
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="how-it-works"
      className="relative overflow-hidden rounded-3xl mx-3 sm:mx-4 md:mx-6 mt-6"
      style={{ background: "linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)" }}
    >
      {/* Floating particles — deterministic positions to avoid hydration mismatch */}
      <div ref={particlesRef} className="absolute inset-0 pointer-events-none">
        {[
          { w: 2, t: 8, l: 12, o: 0.15 }, { w: 3, t: 22, l: 45, o: 0.25 },
          { w: 1.5, t: 65, l: 78, o: 0.12 }, { w: 2.5, t: 40, l: 90, o: 0.2 },
          { w: 1, t: 15, l: 30, o: 0.3 }, { w: 3.5, t: 80, l: 55, o: 0.18 },
          { w: 2, t: 50, l: 5, o: 0.22 }, { w: 1.5, t: 35, l: 68, o: 0.28 },
          { w: 3, t: 72, l: 20, o: 0.14 }, { w: 2, t: 10, l: 85, o: 0.2 },
          { w: 1, t: 90, l: 40, o: 0.16 }, { w: 2.5, t: 28, l: 60, o: 0.24 },
          { w: 1.5, t: 55, l: 15, o: 0.19 }, { w: 3, t: 45, l: 95, o: 0.13 },
          { w: 2, t: 18, l: 50, o: 0.26 }, { w: 1, t: 75, l: 35, o: 0.21 },
          { w: 3.5, t: 5, l: 72, o: 0.17 }, { w: 2, t: 62, l: 8, o: 0.23 },
          { w: 1.5, t: 88, l: 58, o: 0.15 }, { w: 2.5, t: 32, l: 25, o: 0.27 },
        ].map((p, i) => (
          <div
            key={i}
            className="hiw-particle absolute rounded-full bg-white"
            style={{ width: p.w, height: p.w, top: `${p.t}%`, left: `${p.l}%`, opacity: p.o }}
          />
        ))}
      </div>

      {/* Subtle grid */}
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)",
          backgroundSize: "80px 80px",
        }}
      />

      {/* Glow spots */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-[150px]" />
      <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-indigo-500/5 rounded-full blur-[120px]" />

      <div className="relative mx-auto max-w-7xl px-6 sm:px-10 pt-20 pb-24">
        {/* Header */}
        <div
          ref={headingRef}
          className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-16"
        >
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              How it works
            </h2>
            <p className="mt-2 text-slate-400 max-w-lg">
              From finding the right firm to completing your audit — every step
              is streamlined.
            </p>
          </div>
          <div className="flex gap-3">
            <Button
              variant="default"
              size="sm"
              className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-full px-5 text-sm"
            >
              For Clients
            </Button>
            <Link href="/firm">
              <Button
                variant="outline"
                size="sm"
                className="rounded-full px-5 text-sm border-slate-600 text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                For Firms
              </Button>
            </Link>
          </div>
        </div>

        {/* Cards */}
        <div ref={cardsRef} className="grid gap-6 md:grid-cols-3 relative">
          {steps.map((item, idx) => {
            const StepIcon = item.icon;
            return (
              <div key={item.step} className="relative flex">
                <div className="hiw-card group relative flex-1 rounded-2xl bg-white/[0.07] border border-white/10 p-8 backdrop-blur-sm transition-all duration-500 hover:bg-white/12 hover:border-white/20 hover:shadow-2xl hover:shadow-black/20 hover:-translate-y-1">
                  {/* Hover glow */}
                  <div className="absolute inset-0 rounded-2xl bg-linear-to-br from-blue-500/0 via-transparent to-indigo-500/0 group-hover:from-blue-500/5 group-hover:to-indigo-500/5 transition-all duration-500" />

                  <div className="relative">
                    {/* Icon + Step number row */}
                    <div className="flex items-center justify-between mb-6">
                      <div className="hiw-step-num flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 group-hover:bg-white/15 transition-all duration-300 group-hover:scale-110">
                        <StepIcon className="h-6 w-6 text-white/80 group-hover:text-white transition-colors" />
                      </div>
                      <span className="text-5xl font-black text-white/6 leading-none select-none">
                        {item.step}
                      </span>
                    </div>

                    <h3 className="text-lg font-semibold text-white mb-3">
                      {item.title}
                    </h3>
                    <p className="text-sm text-slate-400 leading-relaxed group-hover:text-slate-300 transition-colors duration-300">
                      {item.description}
                    </p>

                    {/* Bottom link */}
                    <div className="mt-6 flex items-center gap-2 text-sm font-medium text-slate-500 group-hover:text-accent transition-all duration-300">
                      <span className="opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
                        Learn more
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 group-hover:translate-x-0 -translate-x-4 transition-all duration-300" />
                    </div>
                  </div>
                </div>

                {/* Connector line between cards */}
                {idx < steps.length - 1 && (
                  <div className="hiw-connector hidden md:flex items-center absolute -right-3 top-1/2 -translate-y-1/2 z-10 overflow-hidden">
                    <div className="w-6 h-px bg-linear-to-r from-white/20 to-white/5" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
