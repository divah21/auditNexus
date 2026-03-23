"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/status-badge";
import { ChatPanel } from "@/components/chat-panel";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  FileText,
  Building2,
  Calendar,
  DollarSign,
  Check,
  X,
  MessageSquare,
  CheckCircle,
  ArrowLeft,
  Clock,
  MapPin,
  Globe,
  Mail,
  Phone,
  Briefcase,
  Users,
  Play,
} from "lucide-react";
import type { Id } from "../../../convex/_generated/dataModel";
import { cn } from "@/lib/utils";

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
    pricingType: string;
    priceMin?: number;
    priceMax?: number;
    duration?: string;
  } | null;
  customer: {
    _id: string;
    companyName: string;
    industry: string;
    size: string;
    description?: string;
    address?: string;
    contactEmail?: string;
    contactPhone?: string;
    websiteUrl?: string;
    logoUrl?: string;
    createdAt: number;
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
      className="group border-b border-border/50 px-6 py-5 hover:bg-accent/3 transition-colors cursor-pointer"
      onClick={onClick}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs text-muted-foreground">
              {timeAgo(request.createdAt)}
            </span>
            <StatusBadge status={request.status} />
            {request.status === "pending" && (
              <Badge variant="outline" className="text-[10px] rounded-full px-2 py-0.5 border-accent/30 bg-accent/10 text-accent">
                Needs Response
              </Badge>
            )}
          </div>

          <h3 className="text-base font-semibold text-foreground group-hover:text-accent transition-colors mb-1.5">
            {request.service?.title ?? "Service Request"}
          </h3>

          {/* Client info */}
          <div className="flex items-center gap-2 mb-3">
            {request.customer && (
              <>
                {request.customer.logoUrl ? (
                  <Avatar className="h-5 w-5 rounded-md ring-1 ring-border/50">
                    <AvatarImage src={request.customer.logoUrl} alt={request.customer.companyName} className="object-cover" />
                    <AvatarFallback className="text-[8px] font-bold bg-muted text-muted-foreground rounded-md">
                      {request.customer.companyName.substring(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                ) : (
                  <Building2 className="h-4 w-4 text-muted-foreground" />
                )}
                <span className="text-sm text-muted-foreground font-medium">
                  {request.customer.companyName}
                </span>
                <span className="text-xs text-muted-foreground">
                  · {request.customer.industry}
                </span>
              </>
            )}
          </div>

          {request.projectDescription && (
            <p className="text-[13px] leading-relaxed text-muted-foreground line-clamp-2 mb-3">
              {request.projectDescription}
            </p>
          )}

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
          </div>
        </div>

        <div className="shrink-0 text-right">
          {request.proposedPrice && (
            <span className="text-sm font-bold text-foreground">
              ${request.proposedPrice.toLocaleString()}
            </span>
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
  const respondToRequest = useMutation(api.serviceRequests.respondToRequest);
  const updateStatus = useMutation(api.serviceRequests.updateStatus);
  const [counterPrice, setCounterPrice] = useState("");
  const [showCounter, setShowCounter] = useState(false);

  const handleRespond = async (action: "accept" | "reject" | "counter") => {
    try {
      await respondToRequest({
        requestId: request._id as Id<"serviceRequests">,
        action,
        counterPrice: action === "counter" ? parseFloat(counterPrice) : undefined,
      });
      setShowCounter(false);
      setCounterPrice("");
    } catch (err) {
      console.error("Failed to respond:", err);
    }
  };

  const handleUpdateStatus = async (status: "in_progress" | "completed") => {
    try {
      await updateStatus({ requestId: request._id as Id<"serviceRequests">, status });
    } catch (err) {
      console.error("Failed to update status:", err);
    }
  };

  const customer = request.customer;
  const service = request.service;

  return (
    <div className="mx-auto max-w-5xl">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-sm text-accent hover:text-accent/80 font-medium mb-6 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to requests
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left: Request details — 3 cols */}
        <div className="lg:col-span-3 space-y-5">
          {/* Request header */}
          <div className="rounded-2xl border border-border/60 bg-card overflow-hidden">
            <div className="flex items-center justify-between px-6 py-3 bg-muted/30 border-b border-border/40">
              <div className="flex items-center gap-2">
                <StatusBadge status={request.status} />
                <span className="text-xs text-muted-foreground">
                  Received {new Date(request.createdAt).toLocaleDateString("en-US", {
                    year: "numeric", month: "long", day: "numeric",
                  })}
                </span>
              </div>
              <span className="text-xs text-muted-foreground">
                Updated {timeAgo(request.updatedAt)}
              </span>
            </div>

            <div className="p-6">
              <h1 className="text-xl font-bold text-foreground mb-4">
                {service?.title ?? "Service Request"}
              </h1>

              {/* Meta row */}
              <div className="flex items-center gap-5 pb-4 border-b border-border/40 mb-5">
                {request.budget && (
                  <div className="flex items-center gap-1.5">
                    <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-accent/10">
                      <DollarSign className="h-3 w-3 text-accent" />
                    </div>
                    <span className="text-sm font-bold text-foreground">${request.budget.toLocaleString()}</span>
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
                  <h2 className="text-sm font-semibold text-foreground mb-2">Project Description</h2>
                  <p className="text-[13px] leading-relaxed text-muted-foreground whitespace-pre-wrap">
                    {request.projectDescription}
                  </p>
                </div>
              )}

              {request.message && (
                <div className="mb-5">
                  <h2 className="text-sm font-semibold text-foreground mb-2">Additional Notes</h2>
                  <p className="text-[13px] leading-relaxed text-muted-foreground whitespace-pre-wrap">
                    {request.message}
                  </p>
                </div>
              )}

              {service?.description && (
                <div>
                  <h2 className="text-sm font-semibold text-foreground mb-2">Service Description</h2>
                  <p className="text-[13px] leading-relaxed text-muted-foreground whitespace-pre-wrap">
                    {service.description}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Action card — pending */}
          {request.status === "pending" && (
            <div className="rounded-2xl border-2 border-accent/30 bg-accent/5 p-6">
              <h2 className="text-sm font-semibold text-foreground mb-4">Respond to this Request</h2>
              <div className="flex items-center gap-2 flex-wrap">
                <Button
                  className="bg-emerald-600 text-white hover:bg-emerald-700 rounded-xl h-10 px-5"
                  onClick={() => handleRespond("accept")}
                >
                  <Check className="mr-1.5 h-4 w-4" />
                  Accept Request
                </Button>
                <Button
                  variant="outline"
                  className="rounded-xl h-10 px-5 text-destructive border-destructive/30 hover:bg-destructive/5"
                  onClick={() => handleRespond("reject")}
                >
                  <X className="mr-1.5 h-4 w-4" />
                  Decline
                </Button>
                {!showCounter ? (
                  <Button
                    variant="outline"
                    className="rounded-xl h-10 px-5 ml-auto"
                    onClick={() => setShowCounter(true)}
                  >
                    <DollarSign className="mr-1.5 h-4 w-4" />
                    Counter Offer
                  </Button>
                ) : (
                  <div className="flex items-center gap-2 ml-auto">
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        type="number"
                        placeholder="Your price"
                        className="w-36 rounded-xl pl-8"
                        value={counterPrice}
                        onChange={(e) => setCounterPrice(e.target.value)}
                      />
                    </div>
                    <Button
                      className="bg-amber-600 text-white hover:bg-amber-700 rounded-xl h-10"
                      disabled={!counterPrice}
                      onClick={() => handleRespond("counter")}
                    >
                      Send Counter
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => { setShowCounter(false); setCounterPrice(""); }}
                    >
                      Cancel
                    </Button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Action card — accepted */}
          {request.status === "accepted" && (
            <div className="rounded-2xl border border-border/60 bg-card p-5">
              <h2 className="text-sm font-semibold text-foreground mb-3">Actions</h2>
              <div className="flex items-center gap-3">
                <Button
                  className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-xl h-10 px-5"
                  onClick={() => handleUpdateStatus("in_progress")}
                >
                  <Play className="mr-1.5 h-4 w-4" />
                  Start Engagement
                </Button>
                <ChatPanel
                  serviceRequestId={request._id as Id<"serviceRequests">}
                  currentUserId={request.auditFirmUserId}
                  otherPartyName={customer?.companyName ?? "Client"}
                />
              </div>
            </div>
          )}

          {/* Action card — in progress */}
          {request.status === "in_progress" && (
            <div className="rounded-2xl border border-border/60 bg-card p-5">
              <h2 className="text-sm font-semibold text-foreground mb-3">Actions</h2>
              <div className="flex items-center gap-3">
                <Button
                  className="bg-emerald-600 text-white hover:bg-emerald-700 rounded-xl h-10 px-5"
                  onClick={() => handleUpdateStatus("completed")}
                >
                  <CheckCircle className="mr-1.5 h-4 w-4" />
                  Mark Complete
                </Button>
                <ChatPanel
                  serviceRequestId={request._id as Id<"serviceRequests">}
                  currentUserId={request.auditFirmUserId}
                  otherPartyName={customer?.companyName ?? "Client"}
                />
              </div>
            </div>
          )}

          {/* Action card — completed */}
          {request.status === "completed" && (
            <div className="rounded-2xl border border-border/60 bg-card p-5">
              <h2 className="text-sm font-semibold text-foreground mb-3">Actions</h2>
              <div className="flex items-center gap-3">
                <ChatPanel
                  serviceRequestId={request._id as Id<"serviceRequests">}
                  currentUserId={request.auditFirmUserId}
                  otherPartyName={customer?.companyName ?? "Client"}
                />
              </div>
            </div>
          )}
        </div>

        {/* Right: Client company profile — 2 cols */}
        <div className="lg:col-span-2 space-y-5">
          {customer && (
            <div className="rounded-2xl border border-border/60 bg-card overflow-hidden">
              <div className="px-5 py-3 bg-muted/30 border-b border-border/40">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Client Company
                </h3>
              </div>
              <div className="p-5 space-y-4">
                <div className="flex items-center gap-3">
                  {customer.logoUrl ? (
                    <Avatar className="h-14 w-14 rounded-xl ring-2 ring-accent/20 shadow-sm">
                      <AvatarImage src={customer.logoUrl} alt={customer.companyName} className="object-cover" />
                      <AvatarFallback className="text-sm font-bold bg-accent/10 text-accent rounded-xl">
                        {customer.companyName.substring(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  ) : (
                    <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-emerald-500/10 shrink-0">
                      <Building2 className="h-7 w-7 text-emerald-500" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="font-bold text-foreground text-base truncate">
                      {customer.companyName}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <Badge variant="outline" className="text-[10px] rounded-full">
                        {customer.industry}
                      </Badge>
                      <span className="text-[11px] text-muted-foreground">{customer.size}</span>
                    </div>
                  </div>
                </div>

                {customer.description && (
                  <div className="pt-3 border-t border-border/40">
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">About</span>
                    <p className="mt-2 text-sm text-muted-foreground leading-relaxed line-clamp-6">
                      {customer.description}
                    </p>
                  </div>
                )}

                <div className="space-y-2.5 pt-3 border-t border-border/40">
                  {customer.contactEmail && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Email</span>
                      <span className="text-foreground text-xs">{customer.contactEmail}</span>
                    </div>
                  )}
                  {customer.contactPhone && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Phone</span>
                      <span className="text-foreground text-xs">{customer.contactPhone}</span>
                    </div>
                  )}
                  {customer.address && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Location</span>
                      <div className="flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-muted-foreground" />
                        <span className="text-foreground text-xs">{customer.address}</span>
                      </div>
                    </div>
                  )}
                  {customer.websiteUrl && (
                    <a
                      href={customer.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 text-sm text-accent hover:underline"
                    >
                      <Globe className="h-3.5 w-3.5" />
                      Visit website
                    </a>
                  )}
                </div>

                <div className="pt-3 border-t border-border/40">
                  <span className="text-[11px] text-muted-foreground">
                    Client since {new Date(customer.createdAt).toLocaleDateString("en-US", {
                      year: "numeric", month: "short", day: "numeric",
                    })}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Request summary */}
          <div className="rounded-2xl border border-border/60 bg-card p-5">
            <h3 className="text-sm font-semibold text-foreground mb-3">Request Summary</h3>
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Client Budget</span>
                <span className="font-semibold text-foreground">
                  {request.budget ? `$${request.budget.toLocaleString()}` : "—"}
                </span>
              </div>
              {request.proposedPrice && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Proposed Price</span>
                  <span className="font-semibold text-foreground">
                    ${request.proposedPrice.toLocaleString()}
                  </span>
                </div>
              )}
              {request.counterPrice && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Your Counter</span>
                  <span className="font-semibold text-amber-600">
                    ${request.counterPrice.toLocaleString()}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Deadline</span>
                <span className="text-foreground">{request.deadline ?? "—"}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Status</span>
                <StatusBadge status={request.status} />
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Received</span>
                <span className="text-foreground">
                  {new Date(request.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function FirmRequestsPage() {
  const incomingRequests = useQuery(api.serviceRequests.listByFirm);
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);

  // Always use live data from the query, not a stale snapshot
  const selectedRequest = selectedRequestId
    ? (incomingRequests?.find((r) => r._id === selectedRequestId) as unknown as RequestWithDetails | undefined) ?? null
    : null;

  if (selectedRequest) {
    return (
      <RequestDetailView
        request={selectedRequest}
        onBack={() => setSelectedRequestId(null)}
      />
    );
  }

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Incoming Requests
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Review and respond to service requests from clients
        </p>
      </div>

      {incomingRequests === undefined ? (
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
      ) : incomingRequests.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/50 p-16 text-center">
          <FileText className="mx-auto h-10 w-10 text-muted-foreground/40 mb-3" />
          <p className="font-medium text-foreground mb-1">No incoming requests</p>
          <p className="text-sm text-muted-foreground">
            Requests will appear here once clients request your services.
          </p>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm text-muted-foreground">
              <span className="font-medium text-foreground">{incomingRequests.length}</span>{" "}
              request{incomingRequests.length !== 1 ? "s" : ""}
            </p>
          </div>
          <div className="rounded-2xl border border-border/60 bg-card overflow-hidden divide-y divide-border/50">
            {incomingRequests.map((req) => (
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
