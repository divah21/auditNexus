"use client";

import { SignIn } from "@clerk/nextjs";
import { Scale, Shield, Globe, Lock } from "lucide-react";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import Link from "next/link";

function ParticleField() {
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

    const count = 120;
    const positions = new Float32Array(count * 3);
    const velocities: number[] = [];

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 12;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 8;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 6;
      velocities.push(
        (Math.random() - 0.5) * 0.003,
        (Math.random() - 0.5) * 0.002,
        (Math.random() - 0.5) * 0.001
      );
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: new THREE.Color("#5eead4"),
      size: 0.03,
      transparent: true,
      opacity: 0.5,
      sizeAttenuation: true,
    });
    const particles = new THREE.Points(geo, mat);
    scene.add(particles);

    const lineGeo = new THREE.BufferGeometry();
    const lineMat = new THREE.LineBasicMaterial({
      color: new THREE.Color("#14b8a6"),
      transparent: true,
      opacity: 0.06,
    });
    const lines = new THREE.LineSegments(lineGeo, lineMat);
    scene.add(lines);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(3.5, 0.004, 8, 120),
      new THREE.MeshBasicMaterial({ color: new THREE.Color("#0d9488"), transparent: true, opacity: 0.1 })
    );
    ring.rotation.x = Math.PI / 3;
    scene.add(ring);

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(2.8, 0.003, 8, 100),
      new THREE.MeshBasicMaterial({ color: new THREE.Color("#14b8a6"), transparent: true, opacity: 0.06 })
    );
    ring2.rotation.x = Math.PI / 4;
    ring2.rotation.z = 0.8;
    scene.add(ring2);

    const maxDist = 2;
    let animationId: number;

    const animate = () => {
      animationId = requestAnimationFrame(animate);
      const pos = particles.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < count; i++) {
        pos[i * 3] += velocities[i * 3];
        pos[i * 3 + 1] += velocities[i * 3 + 1];
        pos[i * 3 + 2] += velocities[i * 3 + 2];
        if (Math.abs(pos[i * 3]) > 6) velocities[i * 3] *= -1;
        if (Math.abs(pos[i * 3 + 1]) > 4) velocities[i * 3 + 1] *= -1;
        if (Math.abs(pos[i * 3 + 2]) > 3) velocities[i * 3 + 2] *= -1;
      }
      particles.geometry.attributes.position.needsUpdate = true;

      const linePositions: number[] = [];
      for (let i = 0; i < count; i++) {
        for (let j = i + 1; j < count; j++) {
          const dx = pos[i * 3] - pos[j * 3];
          const dy = pos[i * 3 + 1] - pos[j * 3 + 1];
          const dz = pos[i * 3 + 2] - pos[j * 3 + 2];
          if (Math.sqrt(dx * dx + dy * dy + dz * dz) < maxDist) {
            linePositions.push(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2], pos[j * 3], pos[j * 3 + 1], pos[j * 3 + 2]);
          }
        }
      }
      lineGeo.setAttribute("position", new THREE.Float32BufferAttribute(linePositions, 3));

      ring.rotation.z += 0.001;
      ring2.rotation.z -= 0.0012;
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
      if (container.contains(renderer.domElement)) container.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={containerRef} className="absolute inset-0 pointer-events-none" aria-hidden="true" />;
}

const clerkAppearance = {
  elements: {
    rootBox: "w-full",
    card: "!bg-white/[0.05] !backdrop-blur-2xl !border !border-white/[0.08] !shadow-2xl !shadow-black/50 !rounded-2xl !p-8",
    headerTitle: "!text-white !font-bold !text-2xl",
    headerSubtitle: "!text-slate-400 !text-sm",
    socialButtonsBlockButton:
      "!bg-white/[0.06] !border !border-white/10 hover:!bg-white/[0.12] !rounded-xl !transition-all !duration-300 !h-11",
    socialButtonsBlockButtonText: "!text-slate-200 !font-medium !text-sm",
    dividerLine: "!bg-white/10",
    dividerText: "!text-slate-500 !text-xs",
    formFieldLabel: "!text-slate-300 !text-sm !font-medium",
    formFieldInput:
      "!bg-white/[0.06] !border-white/10 !text-white !rounded-xl !placeholder:text-slate-500 focus:!border-teal-500 focus:!ring-teal-500/20 !h-11 !transition-colors",
    formButtonPrimary:
      "!bg-gradient-to-r !from-teal-600 !to-teal-500 hover:!from-teal-500 hover:!to-teal-400 !text-white !font-semibold !rounded-xl !shadow-lg !shadow-teal-500/25 !transition-all !duration-300 !h-11 hover:!shadow-xl",
    footerActionLink: "!text-teal-400 hover:!text-teal-300 !font-medium !transition-colors",
    footerAction: "!text-slate-400",
    footer: "!bg-transparent",
    identityPreview: "!bg-white/[0.06] !border !border-white/10 !rounded-xl",
    identityPreviewText: "!text-slate-300",
    identityPreviewEditButton: "!text-teal-400 hover:!text-teal-300",
    formFieldSuccessText: "!text-emerald-400",
    formFieldErrorText: "!text-rose-400",
    alert: "!bg-rose-500/10 !border-rose-500/20 !text-rose-300 !rounded-xl",
    otpCodeFieldInput: "!bg-white/[0.06] !border-white/10 !text-white !rounded-lg",
    formResendCodeLink: "!text-teal-400 hover:!text-teal-300",
    badge: "!bg-white/10 !text-slate-300 !border-white/10",
  },
  variables: {
    colorPrimary: "#0d9488",
    colorBackground: "transparent",
    colorText: "#e2e8f0",
    colorTextSecondary: "#94a3b8",
    colorInputBackground: "rgba(255,255,255,0.06)",
    colorInputText: "#e2e8f0",
    borderRadius: "0.75rem",
    fontFamily: "Inter, system-ui, sans-serif",
  },
} as const;

export default function SignInPage() {
  return (
    <div
      className="min-h-screen relative overflow-hidden flex flex-col items-center justify-center px-6 py-12"
      style={{
        background: "linear-gradient(135deg, #050810 0%, #0a1228 30%, #0f1a30 60%, #070d1a 100%)",
      }}
    >
      {/* Three.js */}
      <ParticleField />

      {/* Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-200 h-200 bg-teal-500/5 rounded-full blur-[200px]" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-500/4 rounded-full blur-[150px]" />

      {/* Grid */}
      <div
        className="absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />

      {/* Logo */}
      <div className="relative z-10 mb-8">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent shadow-lg shadow-accent/25">
            <Scale className="h-5 w-5 text-accent-foreground" />
          </div>
          <span className="text-2xl font-bold text-white tracking-tight">AuditNexus</span>
        </Link>
      </div>

      {/* Clerk form */}
      <div className="relative z-10 w-full max-w-md">
        <SignIn appearance={clerkAppearance} />
      </div>

      {/* Trust pills */}
      <div className="relative z-10 mt-10 flex flex-wrap items-center justify-center gap-4">
        {[
          { icon: Shield, text: "PAAB-regulated", color: "text-teal-400 bg-teal-500/10 border-teal-500/15" },
          { icon: Globe, text: "Transparent pricing", color: "text-blue-400 bg-blue-500/10 border-blue-500/15" },
          { icon: Lock, text: "Enterprise security", color: "text-violet-400 bg-violet-500/10 border-violet-500/15" },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.text}
              className={`flex items-center gap-2 rounded-full border px-4 py-2 backdrop-blur-sm ${item.color}`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span className="text-xs font-medium">{item.text}</span>
            </div>
          );
        })}
      </div>

      {/* Copyright */}
      <p className="relative z-10 mt-8 text-slate-600 text-xs">
        &copy; {new Date().getFullYear()} AuditNexus. All rights reserved.
      </p>
    </div>
  );
}
