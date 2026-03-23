"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/status-badge";
import { ChatPanel } from "@/components/chat-panel";
import { ReviewDialog } from "@/components/review-dialog";
import {
  FileText,
  Building2,
  Calendar,
  DollarSign,
  Star,
  ArrowLeft,
  Clock,
  MapPin,
  ShieldCheck,
  Globe,
  MessageSquare,
  Briefcase,
  CheckCircle2,
  XCircle,
  MessageCircle,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { Id } from "../../../convex/_generated/dataModel";

function timeAgo(timestamp: number): string {
  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}

type RequestWithDetails = {
  _id: string;
  serviceId: string;
  auditFirmId: string;
  customerId: string;
  customerUserId: string;
  auditFirmUserId: string;
  proposedPrice?: number;
  counterPrice?: number;
  status: string;
  message?: string;
  projectDescription?: string;
  budget?: number;
  deadline?: string;
  createdAt: number;
  updatedAt: number;
  service: {
    _id: string;
    title: string;
    description: string;
    industryCategory: string;
    pricingType: "fixed" | "range" | "custom";
    priceMin?: number;
    priceMax?: number;
    duration?: string;
  } | null;
  firm: {
    _id: string;
    name: string;
    rating: number;
    reviewCount: number;
    specializations: string[];
    industries: string[];
    logoUrl?: string;
    websiteUrl?: string;
    approvalStatus: string;
    description?: string;
    address?: string;
    contactEmail?: string;
    contactPhone?: string;
  } | null;
};

// ─── Request List Item ────────────────────────────────────────────────────────

function RequestListItem({
  request,
  onClick,
}: {
  request: RequestWithDetails;
  onClick: () => void;
}) {
  return (
    <div
      className="group border-b border-border/50 px-6 py-5 hover:bg-accent/[0.03] transition-colors cursor-pointer"
      onClick={onClick}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          {/* Top row: time + status */}
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs text-muted-foreground">
              {timeAgo(request.createdAt)}
            </span>
            <StatusBadge status={request.status} />
            {request.status === "countered" && (
              <Badge variant="outline" className="text-[10px] rounded-full px-2 py-0.5 border-amber-500/30 bg-amber-500/10 text-amber-600">
                Action Required
              </Badge>
            )}
          </div>

          {/* Service title */}
          <h3 className="text-base font-semibold text-foreground group-hover:text-accent transition-colors mb-1.5 leading-snug">
            {request.service?.title ?? "Service Request"}
          </h3>

          {/* Firm info */}
          <div className="flex items-center gap-2 mb-3">
            {request.firm && (
              <>
                <Avatar className="h-5 w-5 rounded-md ring-1 ring-border/50">
                  {request.firm.logoUrl ? (
                    <AvatarImage src={request.firm.logoUrl} alt={request.firm.name} className="object-cover" />
                  ) : null}
                  <AvatarFallback className="text-[8px] font-bold bg-muted text-muted-foreground rounded-md">
                    {request.firm.name.substring(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm text-muted-foreground font-medium">
                  {request.firm.name}
                </span>
                {request.firm.approvalStatus === "approved" && (
                  <span className="flex items-center gap-0.5 text-[10px] text-accent">
                    <ShieldCheck className="h-3 w-3" />
                  </span>
                )}
              </>
            )}
          </div>

          {/* Project description */}
          {request.projectDescription && (
            <p className="text-[13px] leading-relaxed text-muted-foreground line-clamp-2 mb-3">
              {request.projectDescription}
            </p>
          )}

          {/* Meta row */}
          <div className="flex items-center gap-4 flex-wrap">
            {request.budget && (
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <DollarSign className="h-3 w-3" />
                Budget: <span className="font-semibold text-foreground">${request.budget.toLocaleString()}</span>
              </span>
            )}
            {request.deadline && (
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <Calendar className="h-3 w-3" />
                {request.deadline}
              </span>
            )}
            {request.service?.duration && (
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <Clock className="h-3 w-3" />
                {request.service.duration}
              </span>
            )}
          </div>
        </div>

        {/* Right side: price */}
        <div className="shrink-0 text-right">
          {request.proposedPrice ? (
            <span className="text-sm font-bold text-foreground">
              ${request.proposedPrice.toLocaleString()}
            </span>
          ) : null}
          {request.counterPrice && request.status === "countered" && (
            <div className="mt-1">
              <span className="text-xs text-amber-600 font-medium">
                Counter: ${request.counterPrice.toLocaleString()}
              </span>
            </div>
          )}
          <div className="mt-1.5 text-[11px] text-muted-foreground">
            {new Date(request.createdAt).toLocaleDateString()}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Request Detail View ──────────────────────────────────────────────────────

function RequestDetailView({
  request,
  onBack,
}: {
  request: RequestWithDetails;
  onBack: () => void;
}) {
  const respondToCounter = useMutation(api.serviceRequests.respondToCounter);
  const [reviewOpen, setReviewOpen] = useState(false);

  const handleCounterResponse = async (action: "accept" | "reject") => {
    try {
      await respondToCounter({
        requestId: request._id as Id<"serviceRequests">,
        action,
      });
    } catch (err) {
      console.error("Failed to respond:", err);
    }
  };

  const firm = request.firm;
  const service = request.service;

  return (
    <div className="mx-auto max-w-5xl">
      {/* Back button */}
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-sm text-accent hover:text-accent/80 font-medium mb-6 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to requests
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Main content — 3 cols */}
        <div className="lg:col-span-3 space-y-5">
          {/* Request header card */}
          <div className="rounded-2xl border border-border/60 bg-card overflow-hidden">
            {/* Status bar */}
            <div className="flex items-center justify-between px-6 py-3 bg-muted/30 border-b border-border/40">
              <div className="flex items-center gap-2">
                <StatusBadge status={request.status} />
                <span className="text-xs text-muted-foreground">
                  Submitted {new Date(request.createdAt).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </span>
              </div>
              <span className="text-xs text-muted-foreground">
                Updated {timeAgo(request.updatedAt)}
              </span>
            </div>

            <div className="p-6">
              <h1 className="text-xl font-bold text-foreground mb-2">
                {service?.title ?? "Service Request"}
              </h1>

              {/* Price + Duration + Category */}
              <div className="flex items-center gap-5 pb-4 border-b border-border/40 mb-5">
                {request.budget && (
                  <div className="flex items-center gap-1.5">
                    <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-accent/10">
                      <DollarSign className="h-3 w-3 text-accent" />
                    </div>
                    <span className="text-sm font-bold text-foreground">
                      ${request.budget.toLocaleString()}
                    </span>
                    <span className="text-xs text-muted-foreground">budget</span>
                  </div>
                )}
                {request.deadline && (
                  <div className="flex items-center gap-1.5">
                    <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-violet-500/10">
                      <Calendar className="h-3 w-3 text-violet-500" />
                    </div>
                    <span className="text-sm text-foreground">{request.deadline}</span>
                  </div>
                )}
                {service?.industryCategory && (
                  <div className="flex items-center gap-1.5">
                    <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-blue-500/10">
                      <Briefcase className="h-3 w-3 text-blue-500" />
                    </div>
                    <span className="text-sm text-muted-foreground">{service.industryCategory}</span>
                  </div>
                )}
              </div>

              {/* Project description */}
              {request.projectDescription && (
                <div className="mb-5">
                  <h2 className="text-sm font-semibold text-foreground mb-2">
                    Project Description
                  </h2>
                  <p className="text-[13px] leading-relaxed text-muted-foreground whitespace-pre-wrap">
                    {request.projectDescription}
                  </p>
                </div>
              )}

              {/* Additional message */}
              {request.message && (
                <div className="mb-5">
                  <h2 className="text-sm font-semibold text-foreground mb-2">
                    Additional Notes
                  </h2>
                  <p className="text-[13px] leading-relaxed text-muted-foreground whitespace-pre-wrap">
                    {request.message}
                  </p>
                </div>
              )}

              {/* Service details */}
              {service?.description && (
                <div>
                  <h2 className="text-sm font-semibold text-foreground mb-2">
                    Service Description
                  </h2>
                  <p className="text-[13px] leading-relaxed text-muted-foreground whitespace-pre-wrap">
                    {service.description}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Counter offer card */}
          {request.status === "countered" && request.counterPrice && (
            <div className="rounded-2xl border-2 border-amber-500/30 bg-amber-500/5 p-6">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 shrink-0">
                  <DollarSign className="h-5 w-5 text-amber-500" />
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-semibold text-foreground mb-1">
                    Counter Offer Received
                  </h3>
                  <p className="text-xs text-muted-foreground mb-3">
                    {firm?.name ?? "The firm"} has proposed a different price for this service.
                  </p>
                  <div className="flex items-baseline gap-3 mb-4">
                    <span className="text-xs text-muted-foreground line-through">
                      ${request.proposedPrice?.toLocaleString() ?? "—"}
                    </span>
                    <span className="text-lg font-bold text-amber-600">
                      ${request.counterPrice.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-xl h-9 px-5"
                      onClick={() => handleCounterResponse("accept")}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 mr-1.5" />
                      Accept Offer
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="rounded-xl h-9 px-5 text-destructive border-destructive/30 hover:bg-destructive/5"
                      onClick={() => handleCounterResponse("reject")}
                    >
                      <XCircle className="h-3.5 w-3.5 mr-1.5" />
                      Decline
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Actions card */}
          {(request.status === "accepted" || request.status === "in_progress" || request.status === "completed") && (
            <div className="rounded-2xl border border-border/60 bg-card p-5">
              <h2 className="text-sm font-semibold text-foreground mb-3">Actions</h2>
              <div className="flex items-center gap-3">
                <ChatPanel
                  serviceRequestId={request._id as Id<"serviceRequests">}
                  currentUserId={request.customerUserId}
                  otherPartyName={firm?.name ?? "Audit Firm"}
                />
                {request.status === "completed" && (
                  <>
                    <Button
                      size="sm"
                      variant="outline"
                      className="gap-1.5 rounded-xl"
                      onClick={() => setReviewOpen(true)}
                    >
                      <Star className="h-3.5 w-3.5" />
                      Leave Review
                    </Button>
                    <ReviewDialog
                      open={reviewOpen}
                      onOpenChange={setReviewOpen}
                      serviceRequestId={request._id as Id<"serviceRequests">}
                      serviceName={service?.title ?? "Service"}
                      firmName={firm?.name ?? "Audit Firm"}
                    />
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar — firm profile — 2 cols */}
        <div className="lg:col-span-2 space-y-5">
          {firm && (
            <div className="rounded-2xl border border-border/60 bg-card overflow-hidden">
              {/* Firm header */}
              <div className="bg-gradient-to-br from-accent/8 via-accent/4 to-transparent p-6 border-b border-border/40">
                <div className="flex items-center gap-3.5">
                  <Avatar className="h-14 w-14 rounded-xl ring-2 ring-accent/20 shadow-sm">
                    {firm.logoUrl ? (
                      <AvatarImage src={firm.logoUrl} alt={firm.name} className="object-cover" />
                    ) : null}
                    <AvatarFallback className="text-sm font-bold bg-accent/10 text-accent rounded-xl">
                      {firm.name.substring(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <h3 className="font-bold text-foreground text-base truncate">
                      {firm.name}
                    </h3>
                    {firm.approvalStatus === "approved" && (
                      <span className="inline-flex items-center gap-1 text-[11px] text-accent font-semibold bg-accent/10 rounded-full px-2 py-0.5 mt-1">
                        <ShieldCheck className="h-2.5 w-2.5" />
                        PAAB Verified
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="p-5 space-y-4">
                {/* Rating */}
                {firm.rating > 0 && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Rating</span>
                    <div className="flex items-center gap-1.5">
                      <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                      <span className="text-sm font-bold text-foreground">
                        {firm.rating.toFixed(1)}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        ({firm.reviewCount} review{firm.reviewCount !== 1 ? "s" : ""})
                      </span>
                    </div>
                  </div>
                )}

                {/* Location */}
                {firm.address && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Location</span>
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                      <span className="text-sm text-foreground">{firm.address}</span>
                    </div>
                  </div>
                )}

                {/* Contact */}
                {firm.contactEmail && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Email</span>
                    <span className="text-sm text-foreground">{firm.contactEmail}</span>
                  </div>
                )}
                {firm.contactPhone && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Phone</span>
                    <span className="text-sm text-foreground">{firm.contactPhone}</span>
                  </div>
                )}

                {/* Website */}
                {firm.websiteUrl && (
                  <a
                    href={firm.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-sm text-accent hover:underline"
                  >
                    <Globe className="h-3.5 w-3.5" />
                    Visit website
                  </a>
                )}

                {/* Specializations */}
                {firm.specializations.length > 0 && (
                  <div className="pt-3 border-t border-border/40">
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Specializations
                    </span>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {firm.specializations.map((spec) => (
                        <span
                          key={spec}
                          className="inline-flex items-center rounded-full bg-accent/8 text-accent px-2.5 py-1 text-[11px] font-medium border border-accent/15"
                        >
                          {spec}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Industries */}
                {firm.industries.length > 0 && (
                  <div className="pt-3 border-t border-border/40">
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Industries Served
                    </span>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {firm.industries.map((ind) => (
                        <span
                          key={ind}
                          className="inline-flex items-center rounded-full bg-muted/60 text-muted-foreground px-2.5 py-1 text-[11px] font-medium"
                        >
                          {ind}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* About */}
                {firm.description && (
                  <div className="pt-3 border-t border-border/40">
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      About
                    </span>
                    <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                      {firm.description}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Request summary card */}
          <div className="rounded-2xl border border-border/60 bg-card p-5">
            <h3 className="text-sm font-semibold text-foreground mb-3">
              Request Summary
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Your Budget</span>
                <span className="font-semibold text-foreground">
                  {request.budget ? `$${request.budget.toLocaleString()}` : "—"}
                </span>
              </div>
              {request.proposedPrice && request.proposedPrice !== request.budget && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Proposed Price</span>
                  <span className="font-semibold text-foreground">
                    ${request.proposedPrice.toLocaleString()}
                  </span>
                </div>
              )}
              {request.counterPrice && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Counter Offer</span>
                  <span className="font-semibold text-amber-600">
                    ${request.counterPrice.toLocaleString()}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Deadline</span>
                <span className="text-foreground">
                  {request.deadline ?? "—"}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Status</span>
                <StatusBadge status={request.status} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function MyRequestsPage() {
  const myRequests = useQuery(api.serviceRequests.listByCustomer);
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);

  // Always use live data from the query, not a stale snapshot
  const selectedRequest = selectedRequestId
    ? (myRequests?.find((r) => r._id === selectedRequestId) as unknown as RequestWithDetails | undefined) ?? null
    : null;

  // ── Detail View ──
  if (selectedRequest) {
    return (
      <RequestDetailView
        request={selectedRequest}
        onBack={() => setSelectedRequestId(null)}
      />
    );
  }

  // ── List View ──
  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          My Requests
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Track and manage your audit service requests
        </p>
      </div>

      {myRequests === undefined ? (
        <div className="rounded-2xl border border-border/60 bg-card overflow-hidden">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="px-6 py-5 border-b border-border/50 last:border-0">
              <div className="flex items-center gap-2 mb-3">
                <Skeleton className="h-4 w-16 rounded-full" />
                <Skeleton className="h-5 w-20 rounded-full" />
              </div>
              <Skeleton className="h-5 w-2/3 rounded mb-2" />
              <Skeleton className="h-4 w-1/3 rounded mb-3" />
              <Skeleton className="h-10 w-full rounded" />
            </div>
          ))}
        </div>
      ) : myRequests.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/50 p-16 text-center">
          <FileText className="mx-auto h-10 w-10 text-muted-foreground/40 mb-3" />
          <p className="font-medium text-foreground mb-1">No requests yet</p>
          <p className="text-sm text-muted-foreground">
            Browse audit services to submit your first request.
          </p>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm text-muted-foreground">
              <span className="font-medium text-foreground">{myRequests.length}</span>{" "}
              request{myRequests.length !== 1 ? "s" : ""}
            </p>
          </div>

          <div className="rounded-2xl border border-border/60 bg-card overflow-hidden divide-y divide-border/50">
            {myRequests.map((req) => (
              <RequestListItem
                key={req._id}
                request={req as unknown as RequestWithDetails}
                onClick={() => setSelectedRequestId(req._id)}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
