"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import * as THREE from "three";
import {
  Shield,
  MessageCircle,
  Lock,
  Star,
  Globe,
  Clock,
} from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const features = [
  {
    icon: Shield,
    title: "PAAB-Regulated Firms",
    desc: "Every firm is vetted and approved by the Public Accountants & Auditors Board before listing.",
    color: "from-teal-500/20 to-emerald-500/10",
    iconColor: "text-teal-500",
    iconBg: "bg-teal-500/10",
  },
  {
    icon: MessageCircle,
    title: "Real-time Communication",
    desc: "Chat directly with firms, negotiate pricing, and receive instant status updates on engagements.",
    color: "from-blue-500/20 to-indigo-500/10",
    iconColor: "text-blue-500",
    iconBg: "bg-blue-500/10",
  },
  {
    icon: Lock,
    title: "Enterprise Security",
    desc: "Role-based access controls, encrypted data, and full audit trails for every interaction.",
    color: "from-violet-500/20 to-purple-500/10",
    iconColor: "text-violet-500",
    iconBg: "bg-violet-500/10",
  },
  {
    icon: Star,
    title: "Verified Reviews",
    desc: "Transparent ratings from real clients help you make informed decisions with confidence.",
    color: "from-amber-500/20 to-orange-500/10",
    iconColor: "text-amber-500",
    iconBg: "bg-amber-500/10",
  },
  {
    icon: Globe,
    title: "Transparent Pricing",
    desc: "View fixed prices, ranges, or request custom quotes. No hidden fees or surprises.",
    color: "from-rose-500/20 to-pink-500/10",
    iconColor: "text-rose-500",
    iconBg: "bg-rose-500/10",
  },
  {
    icon: Clock,
    title: "Fast Turnaround",
    desc: "Post a requirement and start receiving proposals from qualified firms within hours.",
    color: "from-cyan-500/20 to-sky-500/10",
    iconColor: "text-cyan-500",
    iconBg: "bg-cyan-500/10",
  },
];

function RotatingGlobe() {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight;

    // Scene
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.z = 2.8;

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Globe wireframe
    const globeGeometry = new THREE.SphereGeometry(1, 40, 40);
    const wireframeMaterial = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#14b8a6"),
      wireframe: true,
      transparent: true,
      opacity: 0.15,
    });
    const globe = new THREE.Mesh(globeGeometry, wireframeMaterial);
    scene.add(globe);

    // Latitude lines
    const latLines = new THREE.Group();
    for (let i = -60; i <= 60; i += 30) {
      const phi = (i * Math.PI) / 180;
      const radius = Math.cos(phi);
      const y = Math.sin(phi);
      const curve = new THREE.EllipseCurve(0, 0, radius, radius, 0, 2 * Math.PI, false, 0);
      const points = curve.getPoints(64);
      const geometry = new THREE.BufferGeometry().setFromPoints(
        points.map((p) => new THREE.Vector3(p.x, y, p.y))
      );
      const material = new THREE.LineBasicMaterial({
        color: new THREE.Color("#14b8a6"),
        transparent: true,
        opacity: 0.25,
      });
      latLines.add(new THREE.Line(geometry, material));
    }
    scene.add(latLines);

    // Longitude lines
    const lonLines = new THREE.Group();
    for (let i = 0; i < 360; i += 30) {
      const theta = (i * Math.PI) / 180;
      const points: THREE.Vector3[] = [];
      for (let j = 0; j <= 64; j++) {
        const phi = (j / 64) * Math.PI * 2 - Math.PI;
        points.push(
          new THREE.Vector3(
            Math.cos(phi) * Math.cos(theta),
            Math.sin(phi),
            Math.cos(phi) * Math.sin(theta)
          )
        );
      }
      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      const material = new THREE.LineBasicMaterial({
        color: new THREE.Color("#14b8a6"),
        transparent: true,
        opacity: 0.18,
      });
      lonLines.add(new THREE.Line(geometry, material));
    }
    scene.add(lonLines);

    // Dots on globe surface
    const dotGroup = new THREE.Group();
    const dotGeometry = new THREE.SphereGeometry(0.012, 6, 6);

    // Deterministic dot positions (major cities/business hubs)
    const dotPositions = [
      [24.6, 25.9], [-26.2, 28.0], [-33.9, 18.4], [0.3, 32.6],
      [51.5, -0.1], [48.9, 2.3], [40.7, -74.0], [35.7, 139.7],
      [1.3, 103.9], [22.3, 114.2], [-23.5, -46.6], [55.8, 37.6],
      [28.6, 77.2], [-1.3, 36.8], [6.5, 3.4], [30.0, 31.2],
      [33.9, -6.9], [14.7, -17.5], [-4.3, 15.3], [5.6, -0.2],
    ];

    dotPositions.forEach(([lat, lon]) => {
      const phi = ((90 - lat) * Math.PI) / 180;
      const theta = ((lon + 180) * Math.PI) / 180;
      const x = 1.02 * Math.sin(phi) * Math.cos(theta);
      const y = 1.02 * Math.cos(phi);
      const z = 1.02 * Math.sin(phi) * Math.sin(theta);

      const dotMaterial = new THREE.MeshBasicMaterial({
        color: new THREE.Color("#2dd4bf"),
        transparent: true,
        opacity: 0.9,
      });
      const dot = new THREE.Mesh(dotGeometry, dotMaterial);
      dot.position.set(x, y, z);
      dotGroup.add(dot);
    });
    scene.add(dotGroup);

    // Glowing ring
    const ringGeometry = new THREE.TorusGeometry(1.3, 0.003, 8, 100);
    const ringMaterial = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#14b8a6"),
      transparent: true,
      opacity: 0.25,
    });
    const ring = new THREE.Mesh(ringGeometry, ringMaterial);
    ring.rotation.x = Math.PI / 2.5;
    ring.rotation.z = 0.3;
    scene.add(ring);

    // Second ring
    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(1.15, 0.002, 8, 100),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color("#14b8a6"),
        transparent: true,
        opacity: 0.15,
      })
    );
    ring2.rotation.x = Math.PI / 3;
    ring2.rotation.z = -0.5;
    scene.add(ring2);

    // Animate
    let animationId: number;
    const animate = () => {
      animationId = requestAnimationFrame(animate);
      globe.rotation.y += 0.002;
      latLines.rotation.y += 0.002;
      lonLines.rotation.y += 0.002;
      dotGroup.rotation.y += 0.002;
      ring.rotation.z += 0.001;
      ring2.rotation.z -= 0.0008;
      renderer.render(scene, camera);
    };
    animate();

    // Handle resize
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

export function WhyAuditNexus() {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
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

      tl.fromTo(
        headingRef.current,
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, ease: "power3.out" }
      );

      const cards = cardsRef.current?.querySelectorAll(".feature-card");
      if (cards) {
        tl.fromTo(
          cards,
          { y: 40, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.5, stagger: 0.08, ease: "power3.out" },
          "-=0.3"
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden py-24 rounded-3xl mx-3 sm:mx-4 md:mx-6 mt-6"
      style={{ background: "linear-gradient(135deg, #0a0f1a 0%, #111827 50%, #0a0f1a 100%)" }}
    >
      {/* Globe background — centered, full visibility */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-[700px] h-[700px] lg:w-250 lg:h-250">
          <RotatingGlobe />
        </div>
      </div>

      {/* Softer radial fade — globe stays visible in center */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_30%,rgba(10,15,26,0.85)_75%)]" />

      <div className="relative mx-auto max-w-7xl px-6">
        {/* Heading */}
        <div ref={headingRef} className="text-center mb-16">
          <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Why businesses choose AuditNexus
          </h2>
          <p className="mt-3 text-slate-400 max-w-xl mx-auto">
            A purpose-built platform for audit engagements — not a generic
            marketplace.
          </p>
        </div>

        {/* Feature cards */}
        <div
          ref={cardsRef}
          className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {features.map((feature) => {
            const FeatureIcon = feature.icon;
            return (
              <div
                key={feature.title}
                className="feature-card group relative rounded-2xl border border-white/10 bg-white/[0.07] backdrop-blur-sm p-7 transition-all duration-500 hover:border-white/20 hover:shadow-2xl hover:shadow-black/20 hover:-translate-y-1 overflow-hidden"
              >
                {/* Hover gradient */}
                <div
                  className={`absolute inset-0 bg-linear-to-br ${feature.color} opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl`}
                />

                <div className="relative">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl ${feature.iconBg} mb-5 group-hover:scale-110 group-hover:bg-white/15 transition-all duration-300`}
                  >
                    <FeatureIcon
                      className={`h-5.5 w-5.5 ${feature.iconColor}`}
                    />
                  </div>
                  <h3 className="text-base font-semibold text-white mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-slate-400 leading-relaxed group-hover:text-slate-300 transition-colors duration-300">
                    {feature.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
