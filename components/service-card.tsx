"use client";

import { Badge } from "@/components/ui/badge";
import { Building2, Clock, Star, ExternalLink, ArrowUpRight } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface ServiceCardProps {
  service: {
    _id: string;
    title: string;
    description: string;
    industryCategory: string;
    pricingType: "fixed" | "range" | "custom";
    priceMin?: number;
    priceMax?: number;
    duration?: string;
    active: boolean;
  };
  firm: {
    _id: string;
    name: string;
    rating: number;
    reviewCount: number;
    specializations: string[];
    industries: string[];
    logoUrl?: string;
    websiteUrl?: string;
  } | null;
  variant?: "light" | "dark";
}

function formatPrice(service: ServiceCardProps["service"]) {
  if (service.pricingType === "fixed" && service.priceMin) {
    return `$${service.priceMin.toLocaleString()}`;
  }
  if (service.pricingType === "range" && service.priceMin && service.priceMax) {
    return `$${service.priceMin.toLocaleString()} – $${service.priceMax.toLocaleString()}`;
  }
  return "Custom Quote";
}

export function ServiceCard({ service, firm, variant = "light" }: ServiceCardProps) {
  const isDark = variant === "dark";

  return (
    <div className={`group relative flex flex-col rounded-2xl transition-all duration-500 overflow-hidden hover:-translate-y-1 ${
      isDark
        ? "bg-white/[0.07] border border-white/10 hover:bg-white/12 hover:border-white/20 hover:shadow-2xl hover:shadow-black/20 backdrop-blur-sm"
        : "border border-border/60 bg-card hover:border-accent/40 hover:shadow-lg hover:shadow-accent/5"
    }`}>
      {/* Hover glow */}
      {isDark && (
        <div className="absolute inset-0 rounded-2xl bg-linear-to-br from-accent/0 via-transparent to-blue-500/0 group-hover:from-accent/5 group-hover:to-blue-500/5 transition-all duration-500" />
      )}
      {!isDark && (
        <div className="h-0.5 w-full bg-linear-to-r from-transparent via-accent/60 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      )}

      <div className="relative flex flex-col gap-4 p-6">
        {/* Header: Firm info + Industry badge */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {firm && (
              <Avatar className={`h-10 w-10 shrink-0 ${isDark ? "ring-1 ring-white/15" : "ring-1 ring-border/50"}`}>
                {firm.logoUrl ? (
                  <AvatarImage src={firm.logoUrl} alt={firm.name} className="object-cover" />
                ) : null}
                <AvatarFallback className={`text-xs font-bold ${isDark ? "bg-white/10 text-white/80" : "bg-muted text-muted-foreground"}`}>
                  {firm.name.substring(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
            )}
            <div className="min-w-0">
              <h3 className={`font-semibold text-[15px] leading-tight line-clamp-1 ${isDark ? "text-white" : "text-foreground"}`}>
                {service.title}
              </h3>
              {firm && (
                <p className={`mt-0.5 text-xs truncate ${isDark ? "text-slate-400" : "text-muted-foreground"}`}>
                  {firm.name}
                </p>
              )}
            </div>
          </div>
          <Badge
            variant="outline"
            className={`shrink-0 text-[10px] font-medium tracking-wide uppercase px-2.5 py-0.5 rounded-full ${
              isDark
                ? "bg-accent/15 text-accent border-accent/25"
                : "bg-accent/8 text-accent border-accent/20"
            }`}
          >
            {service.industryCategory}
          </Badge>
        </div>

        {/* Description */}
        <p className={`text-[13px] leading-relaxed line-clamp-2 ${isDark ? "text-slate-400 group-hover:text-slate-300 transition-colors" : "text-muted-foreground"}`}>
          {service.description}
        </p>

        {/* Specializations */}
        {firm && firm.specializations.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {firm.specializations.slice(0, 3).map((spec) => (
              <span
                key={spec}
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-medium ${
                  isDark
                    ? "bg-white/8 text-slate-300 border border-white/5"
                    : "bg-muted/60 text-muted-foreground"
                }`}
              >
                {spec}
              </span>
            ))}
            {firm.specializations.length > 3 && (
              <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-medium ${
                isDark ? "bg-white/8 text-slate-400" : "bg-muted/60 text-muted-foreground"
              }`}>
                +{firm.specializations.length - 3}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className={`relative mt-auto flex items-center justify-between gap-3 px-6 py-3.5 ${
        isDark
          ? "border-t border-white/8 bg-white/3"
          : "border-t border-border/40 bg-muted/20"
      }`}>
        <div className="flex items-center gap-3">
          <span className={`text-sm font-bold ${isDark ? "text-white" : "text-foreground"}`}>
            {formatPrice(service)}
          </span>
          {service.duration && (
            <span className={`flex items-center gap-1 text-[11px] ${isDark ? "text-slate-500" : "text-muted-foreground"}`}>
              <Clock className="h-3 w-3" />
              {service.duration}
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          {firm && firm.rating > 0 && (
            <div className="flex items-center gap-1">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              <span className={`text-xs font-semibold ${isDark ? "text-white" : "text-foreground"}`}>
                {firm.rating.toFixed(1)}
              </span>
              <span className={`text-[10px] ${isDark ? "text-slate-500" : "text-muted-foreground"}`}>
                ({firm.reviewCount})
              </span>
            </div>
          )}
          <ArrowUpRight className={`h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
            isDark ? "text-accent" : "text-accent"
          }`} />
        </div>
      </div>
    </div>
  );
}
