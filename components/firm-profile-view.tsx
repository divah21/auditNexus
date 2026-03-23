"use client";

import { useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Star,
  Globe,
  Mail,
  Phone,
  MapPin,
  Clock,
  ArrowLeft,
  Briefcase,
  Building2,
} from "lucide-react";
import Link from "next/link";
import type { Id } from "../convex/_generated/dataModel";

interface FirmProfileViewProps {
  firmId: Id<"auditFirms">;
  backHref: string;
}

function formatPrice(
  type: string,
  min?: number,
  max?: number,
): string {
  if (type === "fixed" && min != null) return `P${min.toLocaleString()}`;
  if (type === "range" && min != null && max != null)
    return `P${min.toLocaleString()} – P${max.toLocaleString()}`;
  return "Custom Quote";
}

export function FirmProfileView({ firmId, backHref }: FirmProfileViewProps) {
  const firm = useQuery(api.auditFirms.getFirmById, { firmId });
  const reviews = useQuery(api.reviews.listByFirm, { auditFirmId: firmId });

  if (firm === undefined) {
    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-48 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  if (firm === null) {
    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <Link href={backHref}>
          <Button variant="ghost" size="sm" className="gap-1.5">
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
        </Link>
        <div className="rounded-xl border border-dashed border-border bg-card/50 p-16 text-center">
          <Building2 className="mx-auto h-10 w-10 text-muted-foreground/40 mb-3" />
          <p className="text-muted-foreground">Firm not found.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Back button */}
      <Link href={backHref}>
        <Button variant="ghost" size="sm" className="gap-1.5 -ml-2">
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
      </Link>

      {/* Header Card */}
      <Card className="overflow-hidden">
        <div className="h-1 w-full bg-linear-to-r from-accent/60 via-accent to-accent/60" />
        <CardContent className="p-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:gap-6">
            <Avatar className="h-20 w-20 shrink-0 rounded-xl ring-2 ring-border/50">
              {firm.logoUrl ? (
                <AvatarImage
                  src={firm.logoUrl}
                  alt={firm.name}
                  className="object-cover rounded-xl"
                />
              ) : null}
              <AvatarFallback className="rounded-xl bg-muted text-lg font-bold text-muted-foreground">
                {firm.name.substring(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1 min-w-0 space-y-2">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div>
                  <h1 className="text-2xl font-bold text-foreground">
                    {firm.name}
                  </h1>
                  <Badge
                    variant="outline"
                    className={
                      firm.approvalStatus === "approved"
                        ? "mt-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                        : firm.approvalStatus === "pending"
                          ? "mt-1 bg-warning/10 text-warning-foreground border-warning/20"
                          : "mt-1 bg-destructive/10 text-destructive border-destructive/20"
                    }
                  >
                    {firm.approvalStatus.charAt(0).toUpperCase() +
                      firm.approvalStatus.slice(1)}
                  </Badge>
                </div>

                {firm.rating > 0 && (
                  <div className="flex items-center gap-1.5 rounded-lg bg-amber-500/10 px-3 py-1.5">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                    <span className="text-sm font-bold text-foreground">
                      {firm.rating.toFixed(1)}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      ({firm.reviewCount} review
                      {firm.reviewCount !== 1 ? "s" : ""})
                    </span>
                  </div>
                )}
              </div>

              {firm.description && (
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {firm.description}
                </p>
              )}

              {/* Contact row */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground pt-1">
                {firm.contactEmail && (
                  <span className="flex items-center gap-1">
                    <Mail className="h-3 w-3" />
                    {firm.contactEmail}
                  </span>
                )}
                {firm.contactPhone && (
                  <span className="flex items-center gap-1">
                    <Phone className="h-3 w-3" />
                    {firm.contactPhone}
                  </span>
                )}
                {firm.address && (
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {firm.address}
                  </span>
                )}
                {firm.websiteUrl && (
                  <a
                    href={firm.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-accent hover:underline"
                  >
                    <Globe className="h-3 w-3" />
                    {firm.websiteUrl.replace(/^https?:\/\//, "")}
                  </a>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Industries & Specializations */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Industries Served
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-1.5">
            {firm.industries.map((ind) => (
              <Badge key={ind} variant="outline" className="text-xs">
                {ind}
              </Badge>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Specializations
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-1.5">
            {firm.specializations.length > 0 ? (
              firm.specializations.map((spec) => (
                <Badge
                  key={spec}
                  className="text-xs bg-accent/10 text-accent border-accent/20"
                  variant="outline"
                >
                  {spec}
                </Badge>
              ))
            ) : (
              <p className="text-xs text-muted-foreground">
                No specializations listed
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Services */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Briefcase className="h-4 w-4 text-accent" />
            Services ({firm.services?.length ?? 0})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!firm.services || firm.services.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No active services listed.
            </p>
          ) : (
            <div className="divide-y divide-border">
              {firm.services.map((svc) => (
                <div
                  key={svc._id}
                  className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-foreground">
                      {svc.title}
                    </p>
                    <p className="text-xs text-muted-foreground line-clamp-1">
                      {svc.description}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    {svc.duration && (
                      <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {svc.duration}
                      </span>
                    )}
                    <span className="text-sm font-semibold text-foreground whitespace-nowrap">
                      {formatPrice(svc.pricingType, svc.priceMin, svc.priceMax)}
                    </span>
                    <Badge
                      variant="outline"
                      className="text-[10px] shrink-0"
                    >
                      {svc.industryCategory}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Reviews */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Star className="h-4 w-4 text-amber-400" />
            Reviews ({reviews?.length ?? 0})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!reviews || reviews.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No reviews yet.
            </p>
          ) : (
            <div className="divide-y divide-border">
              {reviews.map((review) => (
                <div key={review._id} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-foreground">
                      {review.customerName}
                    </span>
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-3 w-3 ${
                            i < review.rating
                              ? "fill-amber-400 text-amber-400"
                              : "text-muted-foreground/30"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  {review.comment && (
                    <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                      {review.comment}
                    </p>
                  )}
                  <time className="mt-1 block text-[10px] text-muted-foreground/60">
                    {new Date(review.createdAt).toLocaleDateString()}
                  </time>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
