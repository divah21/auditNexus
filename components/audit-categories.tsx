"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import * as THREE from "three";
import {
  ArrowRight,
  FileText,
  ClipboardCheck,
  Briefcase,
  Receipt,
  Landmark,
  ShieldCheck,
} from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const auditCategories = [
  {
    icon: FileText,
    title: "Financial Audits",
    description: "Statutory & annual financial statement audits",
    color: "from-teal-500 to-emerald-600",
    iconBg: "bg-teal-500/15 text-teal-600 dark:text-teal-400",
    stat: "120+ completed",
    accent: "border-teal-500/20",
  },
  {
    icon: ClipboardCheck,
    title: "Compliance Audits",
    description: "Regulatory compliance verification",
    color: "from-blue-500 to-indigo-600",
    iconBg: "bg-blue-500/15 text-blue-600 dark:text-blue-400",
    stat: "45+ firms",
    accent: "border-blue-500/20",
  },
  {
    icon: Briefcase,
    title: "Internal Audits",
    description: "Internal controls & risk assessment",
    color: "from-violet-500 to-purple-600",
    iconBg: "bg-violet-500/15 text-violet-600 dark:text-violet-400",
    stat: "30+ firms",
    accent: "border-violet-500/20",
  },
  {
    icon: Receipt,
    title: "Tax Advisory",
    description: "Tax compliance & advisory services",
    color: "from-amber-500 to-orange-600",
    iconBg: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
    stat: "60+ completed",
    accent: "border-amber-500/20",
  },
  {
    icon: Landmark,
    title: "Government Audits",
    description: "Public sector & municipal auditing",
    color: "from-rose-500 to-pink-600",
    iconBg: "bg-rose-500/15 text-rose-600 dark:text-rose-400",
    stat: "15+ firms",
    accent: "border-rose-500/20",
  },
  {
    icon: ShieldCheck,
    title: "Forensic Audits",
    description: "Fraud detection & investigation",
    color: "from-cyan-500 to-sky-600",
    iconBg: "bg-cyan-500/15 text-cyan-600 dark:text-cyan-400",
    stat: "10+ firms",
    accent: "border-cyan-500/20",
  },
];

/* ── Three.js animated financial background ── */
function FinanceBg() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 1000);
    camera.position.z = 6;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // --- Floating bar chart columns ---
    const barGroup = new THREE.Group();
    const barHeights = [1.2, 2.0, 1.5, 2.5, 1.8, 2.2, 1.0, 2.8, 1.6, 2.1, 1.3, 1.9];
    const barMaterial = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#14b8a6"),
      transparent: true,
      opacity: 0.06,
    });

    barHeights.forEach((h, i) => {
      const geo = new THREE.BoxGeometry(0.15, h, 0.15);
      const bar = new THREE.Mesh(geo, barMaterial.clone());
      bar.position.set((i - barHeights.length / 2) * 0.8, h / 2 - 1.5, -2);
      barGroup.add(bar);
    });
    scene.add(barGroup);

    // --- Flowing grid plane ---
    const gridGeo = new THREE.PlaneGeometry(20, 20, 40, 40);
    const gridMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#0d9488"),
      wireframe: true,
      transparent: true,
      opacity: 0.04,
    });
    const grid = new THREE.Mesh(gridGeo, gridMat);
    grid.rotation.x = -Math.PI / 3;
    grid.position.y = -2;
    grid.position.z = -3;
    scene.add(grid);

    // --- Floating particles ---
    const particleCount = 80;
    const pPositions = new Float32Array(particleCount * 3);
    const pVelocities: number[] = [];

    for (let i = 0; i < particleCount; i++) {
      pPositions[i * 3] = (Math.random() - 0.5) * 14;
      pPositions[i * 3 + 1] = (Math.random() - 0.5) * 8;
      pPositions[i * 3 + 2] = (Math.random() - 0.5) * 6 - 2;
      pVelocities.push(
        (Math.random() - 0.5) * 0.004,
        (Math.random() - 0.5) * 0.003,
        (Math.random() - 0.5) * 0.002
      );
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));
    const pMat = new THREE.PointsMaterial({
      color: new THREE.Color("#5eead4"),
      size: 0.035,
      transparent: true,
      opacity: 0.4,
      sizeAttenuation: true,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // --- Orbiting rings ---
    const ring1 = new THREE.Mesh(
      new THREE.TorusGeometry(3, 0.005, 8, 100),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color("#14b8a6"),
        transparent: true,
        opacity: 0.08,
      })
    );
    ring1.rotation.x = Math.PI / 4;
    ring1.position.z = -1;
    scene.add(ring1);

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(2.2, 0.003, 8, 80),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color("#0d9488"),
        transparent: true,
        opacity: 0.06,
      })
    );
    ring2.rotation.x = Math.PI / 2.5;
    ring2.rotation.z = 0.8;
    ring2.position.z = -1;
    scene.add(ring2);

    // --- Wave animation for grid ---
    const gridPositions = gridGeo.attributes.position;
    const originalY = new Float32Array(gridPositions.count);
    for (let i = 0; i < gridPositions.count; i++) {
      originalY[i] = gridPositions.getY(i);
    }

    let time = 0;
    let animationId: number;

    const animate = () => {
      animationId = requestAnimationFrame(animate);
      time += 0.008;

      // Wave the grid
      for (let i = 0; i < gridPositions.count; i++) {
        const x = gridPositions.getX(i);
        const z = gridPositions.getZ(i);
        gridPositions.setY(
          i,
          originalY[i] + Math.sin(x * 0.5 + time) * 0.15 + Math.cos(z * 0.3 + time * 0.7) * 0.1
        );
      }
      gridPositions.needsUpdate = true;

      // Animate bar heights
      barGroup.children.forEach((bar, i) => {
        const mesh = bar as THREE.Mesh;
        const baseH = barHeights[i];
        const newH = baseH + Math.sin(time * 0.8 + i * 0.5) * 0.3;
        mesh.scale.y = newH / baseH;
        mesh.position.y = (newH / 2) - 1.5;
      });

      // Move particles
      const pos = particles.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < particleCount; i++) {
        pos[i * 3] += pVelocities[i * 3];
        pos[i * 3 + 1] += pVelocities[i * 3 + 1];
        pos[i * 3 + 2] += pVelocities[i * 3 + 2];
        if (Math.abs(pos[i * 3]) > 7) pVelocities[i * 3] *= -1;
        if (Math.abs(pos[i * 3 + 1]) > 4) pVelocities[i * 3 + 1] *= -1;
        if (Math.abs(pos[i * 3 + 2]) > 3) pVelocities[i * 3 + 2] *= -1;
      }
      particles.geometry.attributes.position.needsUpdate = true;

      // Rotate rings
      ring1.rotation.z += 0.001;
      ring2.rotation.z -= 0.0015;

      // Slow rotate bar group
      barGroup.rotation.y = Math.sin(time * 0.2) * 0.15;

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
export function AuditCategories() {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const featuredRef = useRef<HTMLAnchorElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);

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

      // Featured card
      if (featuredRef.current) {
        tl.fromTo(
          featuredRef.current,
          { y: 40, opacity: 0, scale: 0.97 },
          { y: 0, opacity: 1, scale: 1, duration: 0.7, ease: "power3.out" },
          "-=0.3"
        );
      }

      // Category cards stagger
      const cards = cardsRef.current?.querySelectorAll(".cat-card");
      if (cards) {
        tl.fromTo(
          cards,
          { y: 40, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.5, stagger: 0.08, ease: "power3.out" },
          "-=0.4"
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const featured = auditCategories[0];
  const FeaturedIcon = featured.icon;

  return (
    <section
      ref={sectionRef}
      id="categories"
      className="relative overflow-hidden rounded-3xl mx-3 sm:mx-4 md:mx-6"
      style={{
        background:
          "linear-gradient(135deg, #070c17 0%, #0f1729 40%, #111d30 70%, #0a1020 100%)",
      }}
    >
      {/* Three.js animated background */}
      <FinanceBg />

      {/* Radial fade */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,transparent_20%,rgba(7,12,23,0.85)_70%)]" />

      {/* Glow accents */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-teal-500/5 rounded-full blur-[150px]" />
      <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-blue-500/4 rounded-full blur-[120px]" />

      <div className="relative mx-auto max-w-7xl px-6 sm:px-10 pt-20 pb-20">
        {/* Header */}
        <div ref={headingRef} className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-12">
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <div className="h-px w-8 bg-accent/40" />
              <span className="text-xs font-semibold uppercase tracking-[0.15em] text-accent">
                Categories
              </span>
              <div className="h-px w-8 bg-accent/40" />
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Find audit services for every need
            </h2>
            <p className="mt-2 text-slate-400 max-w-lg">
              Browse by category to find the right expertise for your business.
            </p>
          </div>
          <a
            href="#services"
            className="text-sm font-semibold text-accent hover:text-accent/80 flex items-center gap-1 transition-colors"
          >
            View all services <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          {/* Featured card — Financial Audits */}
          <a
            ref={featuredRef}
            href="#services"
            className="group relative lg:col-span-3 rounded-2xl overflow-hidden min-h-64"
          >
            {/* Animated gradient background */}
            <div className={`absolute inset-0 bg-linear-to-br ${featured.color}`} />
            {/* Animated floating shapes */}
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute -top-10 -right-10 h-48 w-48 rounded-full bg-white/10 animate-[pulse_4s_ease-in-out_infinite]" />
              <div className="absolute bottom-8 left-1/3 h-32 w-32 rounded-full bg-white/8 animate-[pulse_5s_ease-in-out_infinite_1s]" />
              <div className="absolute top-1/3 right-1/3 h-20 w-20 rounded-full bg-white/5 animate-[pulse_3s_ease-in-out_infinite_0.5s]" />
              <div className="absolute -bottom-6 -left-6 h-36 w-36 rounded-full bg-white/5 animate-[pulse_6s_ease-in-out_infinite_2s]" />
              {/* Diagonal lines */}
              <div
                className="absolute inset-0 opacity-[0.06]"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(45deg, transparent, transparent 20px, white 20px, white 21px)",
                }}
              />
            </div>
            {/* Content */}
            <div className="relative flex flex-col md:flex-row md:items-center md:justify-between h-full p-8 md:p-10 gap-6">
              <div className="flex-1">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm mb-5 group-hover:scale-110 transition-transform duration-300">
                  <FeaturedIcon className="h-7 w-7 text-white" />
                </div>
                <h3 className="text-2xl md:text-3xl font-bold text-white mb-2">
                  {featured.title}
                </h3>
                <p className="text-base text-white/70 max-w-md">
                  {featured.description}. Our most requested service — find
                  PAAB-approved firms ready to handle your statutory
                  requirements.
                </p>
              </div>
              <div className="flex items-center gap-4 md:flex-col md:items-end md:gap-3">
                <span className="text-sm font-semibold text-white/60">
                  {featured.stat}
                </span>
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/20 group-hover:bg-white/30 group-hover:translate-x-1 transition-all duration-300">
                  <ArrowRight className="h-5 w-5 text-white" />
                </div>
              </div>
            </div>
          </a>

          {/* Remaining 5 category cards */}
          <div
            ref={cardsRef}
            className="lg:col-span-3 grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-5"
          >
            {auditCategories.slice(1).map((cat) => {
              const CatIcon = cat.icon;
              return (
                <a
                  key={cat.title}
                  href="#services"
                  className="cat-card group relative flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.07] backdrop-blur-sm p-5 transition-all duration-500 hover:shadow-2xl hover:shadow-black/20 hover:-translate-y-1 overflow-hidden hover:border-white/20"
                >
                  {/* Hover gradient reveal */}
                  <div
                    className={`absolute inset-0 bg-linear-to-br ${cat.color} opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl`}
                  />

                  <div className="relative">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-xl ${cat.iconBg} mb-4 group-hover:bg-white/20 transition-colors duration-300`}
                    >
                      <CatIcon className="h-5 w-5 group-hover:text-white transition-colors duration-300" />
                    </div>
                    <h3 className="text-sm font-semibold text-white group-hover:text-white transition-colors duration-300 mb-1">
                      {cat.title}
                    </h3>
                    <p className="text-xs text-slate-400 group-hover:text-white/70 transition-colors duration-300 leading-relaxed">
                      {cat.description}
                    </p>
                  </div>

                  <div className="relative flex items-center justify-between mt-4 pt-3 border-t border-white/8 group-hover:border-white/15 transition-colors duration-300">
                    <span className="text-[11px] font-medium text-slate-500 group-hover:text-white/60 transition-colors duration-300">
                      {cat.stat}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-slate-600 group-hover:text-white group-hover:translate-x-1 transition-all duration-300" />
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
