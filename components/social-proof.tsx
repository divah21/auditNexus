"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import * as THREE from "three";
import { Star, Quote } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const testimonials = [
  {
    quote:
      "AuditNexus streamlined our entire audit procurement process. We found a qualified firm in days instead of weeks.",
    name: "Sarah M.",
    role: "CFO",
    company: "TechBots (Pty) Ltd",
    rating: 5,
    accent: "from-teal-500/20 to-emerald-500/10",
    avatarBg: "bg-teal-500/20 text-teal-400",
  },
  {
    quote:
      "The real-time negotiation feature saved us countless back-and-forth emails. Everything happens in one place.",
    name: "James K.",
    role: "Finance Director",
    company: "Kgalagadi Mining",
    rating: 5,
    accent: "from-blue-500/20 to-indigo-500/10",
    avatarBg: "bg-blue-500/20 text-blue-400",
  },
  {
    quote:
      "As an audit firm, listing on AuditNexus gave us access to clients we would never have reached otherwise.",
    name: "Mpho T.",
    role: "Managing Partner",
    company: "Tau & Associates",
    rating: 5,
    accent: "from-violet-500/20 to-purple-500/10",
    avatarBg: "bg-violet-500/20 text-violet-400",
  },
];

/* ── Three.js constellation background ── */
function ConstellationBg() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1000);
    camera.position.z = 5;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // --- Nodes (floating dots) ---
    const nodeCount = 60;
    const positions = new Float32Array(nodeCount * 3);
    const velocities: number[] = [];

    for (let i = 0; i < nodeCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 10;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 6;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 4;
      velocities.push(
        (Math.random() - 0.5) * 0.003,
        (Math.random() - 0.5) * 0.003,
        (Math.random() - 0.5) * 0.001
      );
    }

    const nodeGeometry = new THREE.BufferGeometry();
    nodeGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    const nodeMaterial = new THREE.PointsMaterial({
      color: new THREE.Color("#5eead4"),
      size: 0.04,
      transparent: true,
      opacity: 0.6,
      sizeAttenuation: true,
    });

    const nodes = new THREE.Points(nodeGeometry, nodeMaterial);
    scene.add(nodes);

    // --- Lines between nearby nodes ---
    const lineGeometry = new THREE.BufferGeometry();
    const lineMaterial = new THREE.LineBasicMaterial({
      color: new THREE.Color("#14b8a6"),
      transparent: true,
      opacity: 0.08,
    });
    const lines = new THREE.LineSegments(lineGeometry, lineMaterial);
    scene.add(lines);

    const maxDist = 2.2;

    const updateLines = () => {
      const linePositions: number[] = [];
      const pos = nodes.geometry.attributes.position.array as Float32Array;

      for (let i = 0; i < nodeCount; i++) {
        for (let j = i + 1; j < nodeCount; j++) {
          const dx = pos[i * 3] - pos[j * 3];
          const dy = pos[i * 3 + 1] - pos[j * 3 + 1];
          const dz = pos[i * 3 + 2] - pos[j * 3 + 2];
          const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
          if (dist < maxDist) {
            linePositions.push(
              pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2],
              pos[j * 3], pos[j * 3 + 1], pos[j * 3 + 2]
            );
          }
        }
      }

      lineGeometry.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(linePositions, 3)
      );
    };

    // Animate
    let animationId: number;
    const animate = () => {
      animationId = requestAnimationFrame(animate);

      const pos = nodes.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < nodeCount; i++) {
        pos[i * 3] += velocities[i * 3];
        pos[i * 3 + 1] += velocities[i * 3 + 1];
        pos[i * 3 + 2] += velocities[i * 3 + 2];

        // Bounce within bounds
        if (Math.abs(pos[i * 3]) > 5) velocities[i * 3] *= -1;
        if (Math.abs(pos[i * 3 + 1]) > 3) velocities[i * 3 + 1] *= -1;
        if (Math.abs(pos[i * 3 + 2]) > 2) velocities[i * 3 + 2] *= -1;
      }
      nodes.geometry.attributes.position.needsUpdate = true;

      updateLines();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationId);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 pointer-events-none"
      aria-hidden="true"
    />
  );
}

/* ── Main Component ── */
export function SocialProof() {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 80%",
          once: true,
        },
      });

      // Heading
      tl.fromTo(
        headingRef.current,
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, ease: "power3.out" }
      );

      // Cards stagger
      const cards = cardsRef.current?.querySelectorAll(".testimonial-card");
      if (cards) {
        tl.fromTo(
          cards,
          { y: 50, opacity: 0, scale: 0.95 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.6,
            stagger: 0.12,
            ease: "power3.out",
          },
          "-=0.3"
        );
      }

      // Stats bar
      if (statsRef.current) {
        tl.fromTo(
          statsRef.current,
          { y: 20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.5, ease: "power3.out" },
          "-=0.2"
        );
      }

      // Floating quote marks
      const quoteMarks = cardsRef.current?.querySelectorAll(".floating-quote");
      if (quoteMarks) {
        quoteMarks.forEach((q, i) => {
          gsap.to(q, {
            y: "random(-8, 8)",
            rotation: "random(-5, 5)",
            duration: 3 + i * 0.5,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
            delay: i * 0.4,
          });
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden rounded-3xl mx-3 sm:mx-4 md:mx-6 mt-6"
      style={{
        background:
          "linear-gradient(135deg, #0a0f1a 0%, #111827 40%, #0f172a 100%)",
      }}
    >
      {/* Three.js constellation */}
      <ConstellationBg />

      {/* Radial fade over Three.js */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_20%,rgba(10,15,26,0.9)_80%)]" />

      {/* Glow spots */}
      <div className="absolute top-1/4 left-0 w-96 h-96 bg-teal-500/5 rounded-full blur-[150px]" />
      <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-blue-500/5 rounded-full blur-[120px]" />

      <div className="relative mx-auto max-w-7xl px-6 sm:px-10 pt-20 pb-24">
        {/* Heading */}
        <div ref={headingRef} className="text-center mb-14">
          <div className="flex items-center justify-center gap-2.5 mb-4">
            <div className="h-px w-8 bg-accent/40" />
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
              Testimonials
            </span>
            <div className="h-px w-8 bg-accent/40" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Proven results on AuditNexus
          </h2>
          <p className="mt-3 text-slate-400 max-w-xl mx-auto">
            Hear from businesses and firms who trust our platform.
          </p>
        </div>

        {/* Cards */}
        <div ref={cardsRef} className="grid gap-6 md:grid-cols-3">
          {testimonials.map((t) => (
            <div
              key={t.name}
              className="testimonial-card group relative rounded-2xl bg-white/[0.07] border border-white/10 p-8 backdrop-blur-sm transition-all duration-500 hover:bg-white/12 hover:border-white/20 hover:shadow-2xl hover:shadow-black/20 hover:-translate-y-1 overflow-hidden"
            >
              {/* Hover gradient */}
              <div
                className={`absolute inset-0 bg-linear-to-br ${t.accent} opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl`}
              />

              <div className="relative">
                {/* Floating quote icon */}
                <div className="floating-quote mb-5">
                  <Quote className="h-8 w-8 text-accent/20 fill-accent/10" />
                </div>

                {/* Stars */}
                <div className="flex items-center gap-0.5 mb-5">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star
                      key={i}
                      className="h-4 w-4 fill-amber-400 text-amber-400"
                    />
                  ))}
                </div>

                {/* Quote */}
                <p className="text-[15px] leading-relaxed text-slate-300 group-hover:text-white/90 transition-colors duration-300 mb-8">
                  &ldquo;{t.quote}&rdquo;
                </p>

                {/* Author */}
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-full ${t.avatarBg} text-sm font-bold group-hover:scale-110 transition-transform duration-300`}
                  >
                    {t.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {t.name},{" "}
                      <span className="text-white/70 font-normal">
                        {t.role}
                      </span>
                    </p>
                    <p className="text-xs text-slate-500">{t.company}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Stats bar */}
        <div
          ref={statsRef}
          className="mt-14 flex flex-wrap items-center justify-center gap-x-12 gap-y-6"
        >
          {[
            { value: "800+", label: "Clients served" },
            { value: "50+", label: "Approved firms" },
            { value: "4.9", label: "Avg. rating", isStar: true },
            { value: "98%", label: "Satisfaction rate" },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="flex items-center justify-center gap-1.5">
                <span className="text-2xl font-bold text-white">
                  {stat.value}
                </span>
                {stat.isStar && (
                  <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
                )}
              </div>
              <p className="text-xs text-slate-500 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
