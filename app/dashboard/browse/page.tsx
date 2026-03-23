"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Building2,
  Search,
  Clock,
  Star,
  MapPin,
  ShieldCheck,
  Users,
  ChevronDown,
  ArrowLeft,
  Briefcase,
  Calendar,
  DollarSign,
  MessageSquare,
  ThumbsUp,
  CheckCircle2,
  Globe,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { Id } from "../../../convex/_generated/dataModel";

const INDUSTRIES = [
  "All",
  "Financial Services",
  "Healthcare",
  "Technology",
  "Manufacturing",
  "Mining",
  "Government",
  "Retail",
  "Education",
  "Non-Profit",
  "Other",
];

function timeAgo(timestamp: number): string {
  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} minute${minutes !== 1 ? "s" : ""} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours !== 1 ? "s" : ""} ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} day${days !== 1 ? "s" : ""} ago`;
  const months = Math.floor(days / 30);
  return `${months} month${months !== 1 ? "s" : ""} ago`;
}

function formatPrice(service: {
  pricingType: "fixed" | "range" | "custom";
  priceMin?: number;
  priceMax?: number;
}) {
  if (service.pricingType === "fixed" && service.priceMin) {
    return `$${service.priceMin.toLocaleString()}`;
  }
  if (service.pricingType === "range" && service.priceMin && service.priceMax) {
    return `$${service.priceMin.toLocaleString()} – $${service.priceMax.toLocaleString()}`;
  }
  return "Custom Quote";
}

function pricingLabel(type: "fixed" | "range" | "custom") {
  if (type === "fixed") return "Fixed-price";
  if (type === "range") return "Budget Range";
  return "Custom Quote";
}

type ServiceWithFirm = {
  _id: string;
  title: string;
  description: string;
  industryCategory: string;
  pricingType: "fixed" | "range" | "custom";
  priceMin?: number;
  priceMax?: number;
  duration?: string;
  active: boolean;
  createdAt: number;
  proposalCount: number;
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
  } | null;
};

// ─── Service List Item (Upwork-style) ─────────────────────────────────────────

function ServiceListItem({
  service,
  onClick,
}: {
  service: ServiceWithFirm;
  onClick: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const firm = service.firm;
  const tags = [
    service.industryCategory,
    ...(firm?.specializations ?? []),
  ];

  return (
    <div
      className="group border-b border-border/50 px-6 py-5 hover:bg-accent/[0.03] transition-colors cursor-pointer"
      onClick={onClick}
    >
      {/* Posted time + pricing type */}
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-muted-foreground">
          Posted {timeAgo(service.createdAt)}
        </span>
        <div className="flex items-center gap-2">
          <Badge
            variant="outline"
            className="text-[10px] font-medium rounded-full px-2.5 py-0.5 border-border/60"
          >
            {pricingLabel(service.pricingType)}
          </Badge>
        </div>
      </div>

      {/* Title */}
      <h3 className="text-base font-semibold text-foreground group-hover:text-accent transition-colors mb-1.5 leading-snug">
        {service.title}
      </h3>

      {/* Price + Duration */}
      <div className="flex items-center gap-4 mb-3">
        <span className="text-sm font-bold text-foreground">
          {formatPrice(service)}
        </span>
        {service.duration && (
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="h-3 w-3" />
            Est. {service.duration}
          </span>
        )}
      </div>

      {/* Description */}
      <p className="text-[13px] leading-relaxed text-muted-foreground mb-3">
        {expanded || service.description.length <= 200
          ? service.description
          : `${service.description.slice(0, 200)}...`}
        {!expanded && service.description.length > 200 && (
          <button
            className="ml-1 text-accent font-medium hover:underline text-[13px]"
            onClick={(e) => {
              e.stopPropagation();
              setExpanded(true);
            }}
          >
            more
          </button>
        )}
      </p>

      {/* Tags */}
      <div className="flex flex-wrap gap-1.5 mb-4">
        {tags.slice(0, 5).map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center rounded-full bg-accent/8 text-accent px-3 py-1 text-[11px] font-medium border border-accent/15"
          >
            {tag}
          </span>
        ))}
        {tags.length > 5 && (
          <span className="inline-flex items-center rounded-full bg-muted/60 text-muted-foreground px-3 py-1 text-[11px] font-medium">
            +{tags.length - 5}
          </span>
        )}
      </div>

      {/* Footer: Firm info */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          {/* Verified badge */}
          {firm?.approvalStatus === "approved" && (
            <div className="flex items-center gap-1 text-xs text-accent">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span className="font-medium">PAAB Verified</span>
            </div>
          )}

          {/* Rating */}
          {firm && firm.rating > 0 && (
            <div className="flex items-center gap-1">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              <span className="text-xs font-semibold text-foreground">
                {firm.rating.toFixed(1)}
              </span>
              <span className="text-[11px] text-muted-foreground">
                ({firm.reviewCount} review{firm.reviewCount !== 1 ? "s" : ""})
              </span>
            </div>
          )}

          {/* Location */}
          {firm?.address && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <MapPin className="h-3 w-3" />
              <span>{firm.address}</span>
            </div>
          )}
        </div>

        {/* Proposals count */}
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <MessageSquare className="h-3 w-3" />
          <span>
            <span className="font-medium text-foreground">
              {service.proposalCount}
            </span>{" "}
            request{service.proposalCount !== 1 ? "s" : ""}
          </span>
        </div>
      </div>
    </div>
  );
}

// ─── Service Detail Panel ─────────────────────────────────────────────────────

function ServiceDetailPanel({
  service,
  onBack,
  onRequest,
}: {
  service: ServiceWithFirm;
  onBack: () => void;
  onRequest: () => void;
}) {
  const firm = service.firm;
  const tags = [service.industryCategory, ...(firm?.specializations ?? [])];

  return (
    <div className="mx-auto max-w-4xl">
      {/* Back button */}
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-sm text-accent hover:text-accent/80 font-medium mb-6 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to search
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Header card */}
          <div className="rounded-2xl border border-border/60 bg-card p-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs text-muted-foreground">
                Posted {timeAgo(service.createdAt)}
              </span>
              <Badge
                variant="outline"
                className="text-[10px] font-medium rounded-full px-2.5 py-0.5"
              >
                {pricingLabel(service.pricingType)}
              </Badge>
            </div>

            <h1 className="text-xl font-bold text-foreground mb-4 leading-tight">
              {service.title}
            </h1>

            {/* Price + Duration row */}
            <div className="flex items-center gap-6 pb-4 border-b border-border/40 mb-4">
              <div className="flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-accent" />
                <span className="text-sm font-bold text-foreground">
                  {formatPrice(service)}
                </span>
              </div>
              {service.duration && (
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">
                    Est. {service.duration}
                  </span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  {service.industryCategory}
                </span>
              </div>
            </div>

            {/* Description */}
            <div className="mb-6">
              <h2 className="text-sm font-semibold text-foreground mb-2">
                Service Description
              </h2>
              <p className="text-[13px] leading-relaxed text-muted-foreground whitespace-pre-wrap">
                {service.description}
              </p>
            </div>

            {/* Skills & Specializations */}
            <div>
              <h2 className="text-sm font-semibold text-foreground mb-3">
                Skills & Specializations
              </h2>
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center rounded-full bg-accent/8 text-accent px-3 py-1.5 text-xs font-medium border border-accent/15"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Activity stats card */}
          <div className="rounded-2xl border border-border/60 bg-card p-6">
            <h2 className="text-sm font-semibold text-foreground mb-4">
              Activity on this service
            </h2>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center p-3 rounded-xl bg-muted/30">
                <div className="text-lg font-bold text-foreground">
                  {service.proposalCount}
                </div>
                <div className="text-[11px] text-muted-foreground mt-0.5">
                  Requests
                </div>
              </div>
              <div className="text-center p-3 rounded-xl bg-muted/30">
                <div className="text-lg font-bold text-foreground">
                  {timeAgo(service.createdAt)
                    .replace(" ago", "")
                    .replace("just now", "< 1 min")}
                </div>
                <div className="text-[11px] text-muted-foreground mt-0.5">
                  Posted
                </div>
              </div>
              <div className="text-center p-3 rounded-xl bg-muted/30">
                <div className="text-lg font-bold text-accent">Active</div>
                <div className="text-[11px] text-muted-foreground mt-0.5">
                  Status
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Request button */}
          <div className="rounded-2xl border border-border/60 bg-card p-5">
            <Button
              onClick={onRequest}
              className="w-full bg-accent text-accent-foreground hover:bg-accent/90 rounded-xl h-11 font-semibold"
            >
              Submit a Request
            </Button>
            <p className="text-[11px] text-muted-foreground text-center mt-3">
              Send your project details to this firm
            </p>
          </div>

          {/* Firm info card */}
          {firm && (
            <div className="rounded-2xl border border-border/60 bg-card p-5">
              <h3 className="text-sm font-semibold text-foreground mb-4">
                About the Firm
              </h3>
              <div className="flex items-center gap-3 mb-4">
                <Avatar className="h-12 w-12 ring-1 ring-border/50 rounded-xl">
                  {firm.logoUrl ? (
                    <AvatarImage
                      src={firm.logoUrl}
                      alt={firm.name}
                      className="object-cover"
                    />
                  ) : null}
                  <AvatarFallback className="text-sm font-bold bg-muted text-muted-foreground rounded-xl">
                    {firm.name.substring(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-foreground truncate">
                    {firm.name}
                  </p>
                  {firm.approvalStatus === "approved" && (
                    <div className="flex items-center gap-1 mt-0.5">
                      <ShieldCheck className="h-3 w-3 text-accent" />
                      <span className="text-[11px] text-accent font-medium">
                        PAAB Verified
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-3">
                {/* Rating */}
                {firm.rating > 0 && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Rating</span>
                    <div className="flex items-center gap-1">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      <span className="font-semibold text-foreground">
                        {firm.rating.toFixed(1)}
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        ({firm.reviewCount})
                      </span>
                    </div>
                  </div>
                )}

                {/* Location */}
                {firm.address && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Location</span>
                    <div className="flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-muted-foreground" />
                      <span className="text-foreground text-xs">
                        {firm.address}
                      </span>
                    </div>
                  </div>
                )}

                {/* Industries */}
                {firm.industries.length > 0 && (
                  <div className="pt-2 border-t border-border/40">
                    <span className="text-xs text-muted-foreground">
                      Industries
                    </span>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {firm.industries.map((ind) => (
                        <span
                          key={ind}
                          className="inline-flex items-center rounded-full bg-muted/60 text-muted-foreground px-2.5 py-0.5 text-[10px] font-medium"
                        >
                          {ind}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Description */}
                {firm.description && (
                  <div className="pt-2 border-t border-border/40">
                    <span className="text-xs text-muted-foreground">About</span>
                    <p className="mt-1 text-xs text-muted-foreground leading-relaxed line-clamp-4">
                      {firm.description}
                    </p>
                  </div>
                )}

                {/* Website */}
                {firm.websiteUrl && (
                  <div className="pt-2 border-t border-border/40">
                    <a
                      href={firm.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 text-xs text-accent hover:underline"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Globe className="h-3 w-3" />
                      Visit website
                    </a>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function BrowseServicesPage() {
  const [selectedIndustry, setSelectedIndustry] = useState<string | undefined>(
    undefined
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedService, setSelectedService] =
    useState<ServiceWithFirm | null>(null);
  const [detailService, setDetailService] = useState<ServiceWithFirm | null>(
    null
  );
  const [requestOpen, setRequestOpen] = useState(false);
  const [projectDesc, setProjectDesc] = useState("");
  const [budget, setBudget] = useState("");
  const [deadline, setDeadline] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const services = useQuery(api.services.listPublicServices, {
    industry: selectedIndustry,
  });
  const customerProfile = useQuery(api.customers.getMyProfile);
  const createRequest = useMutation(api.serviceRequests.createRequest);

  const filteredServices = services?.filter((svc) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      svc.title.toLowerCase().includes(q) ||
      svc.description.toLowerCase().includes(q) ||
      svc.firm?.name.toLowerCase().includes(q) ||
      svc.firm?.specializations.some((s) => s.toLowerCase().includes(q))
    );
  });

  const handleRequestService = (svc: ServiceWithFirm) => {
    setSelectedService(svc);
    setRequestOpen(true);
  };

  const handleSubmitRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedService) return;

    setIsSubmitting(true);
    try {
      await createRequest({
        serviceId: selectedService._id as Id<"services">,
        projectDescription: projectDesc.trim() || undefined,
        budget: budget ? parseFloat(budget) : undefined,
        deadline: deadline || undefined,
        message: message.trim() || undefined,
      });
      setProjectDesc("");
      setBudget("");
      setDeadline("");
      setMessage("");
      setRequestOpen(false);
    } catch (error) {
      console.error("Failed to create request:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // ── Shared Request Dialog (rendered in both views) ──
  const requestDialog = (
    <Dialog open={requestOpen} onOpenChange={setRequestOpen}>
      <DialogContent className="sm:max-w-2xl rounded-3xl p-0 overflow-hidden border-0 shadow-2xl shadow-black/10">
        {/* Gradient header with service card */}
        {selectedService && (
          <div className="relative bg-gradient-to-br from-accent/10 via-accent/5 to-blue-500/5 px-7 pt-7 pb-5 overflow-hidden">
            {/* Decorative circles */}
            <div className="absolute -top-8 -right-8 h-32 w-32 rounded-full bg-accent/8 blur-2xl" />
            <div className="absolute -bottom-4 -left-4 h-20 w-20 rounded-full bg-blue-500/8 blur-xl" />

            <div className="relative">
              {/* Service mini-card */}
              <div className="rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm p-4 shadow-sm">
                <div className="flex items-start gap-3.5">
                  {selectedService.firm && (
                    <Avatar className="h-12 w-12 rounded-xl ring-2 ring-accent/20 shrink-0 shadow-sm">
                      {selectedService.firm.logoUrl ? (
                        <AvatarImage
                          src={selectedService.firm.logoUrl}
                          alt={selectedService.firm.name}
                          className="object-cover"
                        />
                      ) : null}
                      <AvatarFallback className="text-sm font-bold bg-accent/10 text-accent rounded-xl">
                        {selectedService.firm.name.substring(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  )}
                  <div className="min-w-0 flex-1">
                    <DialogTitle className="text-[15px] font-bold text-foreground leading-snug">
                      {selectedService.title}
                    </DialogTitle>
                    <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                      {selectedService.firm && (
                        <span className="text-xs text-muted-foreground font-medium">
                          {selectedService.firm.name}
                        </span>
                      )}
                      {selectedService.firm?.approvalStatus === "approved" && (
                        <span className="inline-flex items-center gap-1 text-[10px] text-accent font-semibold bg-accent/10 rounded-full px-2 py-0.5">
                          <ShieldCheck className="h-2.5 w-2.5" />
                          PAAB Verified
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Service meta row */}
                <div className="flex items-center gap-3 mt-3 pt-3 border-t border-border/40">
                  <div className="flex items-center gap-1.5 text-sm">
                    <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-accent/10">
                      <DollarSign className="h-3 w-3 text-accent" />
                    </div>
                    <span className="font-bold text-foreground">
                      {formatPrice(selectedService)}
                    </span>
                  </div>
                  {selectedService.duration && (
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-muted/60">
                        <Clock className="h-3 w-3" />
                      </div>
                      {selectedService.duration}
                    </div>
                  )}
                  {selectedService.firm && selectedService.firm.rating > 0 && (
                    <div className="flex items-center gap-1.5 text-xs ml-auto">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      <span className="font-semibold text-foreground">
                        {selectedService.firm.rating.toFixed(1)}
                      </span>
                      <span className="text-muted-foreground">
                        ({selectedService.firm.reviewCount})
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <DialogDescription className="sr-only">
              Submit a request for {selectedService.title}
            </DialogDescription>
          </div>
        )}

        <div className="px-7 py-6">
          {!customerProfile ? (
            <div className="text-center py-8">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500/20 to-orange-500/10 mx-auto mb-4 shadow-sm">
                <Building2 className="h-7 w-7 text-amber-500" />
              </div>
              <p className="text-base font-semibold text-foreground mb-1">
                Company profile required
              </p>
              <p className="text-sm text-muted-foreground mb-5 max-w-xs mx-auto">
                Set up your company profile to start requesting audit services from verified firms.
              </p>
              <Button
                className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-xl h-11 px-8 font-semibold shadow-sm"
                onClick={() => {
                  setRequestOpen(false);
                  window.location.href = "/dashboard/company";
                }}
              >
                Create Company Profile
              </Button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmitRequest}
              className="flex flex-col gap-5"
            >
              {/* Section label */}
              <div className="flex items-center gap-2">
                <div className="h-1 w-1 rounded-full bg-accent" />
                <span className="text-[11px] font-semibold uppercase tracking-wider text-accent">
                  Project Details
                </span>
                <div className="flex-1 h-px bg-border/40" />
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="projectDesc" className="text-sm font-medium">
                  What do you need audited?
                </Label>
                <Textarea
                  id="projectDesc"
                  placeholder="e.g. We need a comprehensive annual financial audit for our FY2025 financial statements, including review of internal controls and compliance with IFRS standards..."
                  rows={4}
                  value={projectDesc}
                  onChange={(e) => setProjectDesc(e.target.value)}
                  className="rounded-xl text-sm resize-none border-border/60 focus-visible:ring-accent/30 bg-muted/20 placeholder:text-muted-foreground/50"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="budget" className="text-sm font-medium">
                    Budget (USD)
                  </Label>
                  <div className="relative">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 flex h-5 w-5 items-center justify-center rounded-md bg-accent/10">
                      <DollarSign className="h-3 w-3 text-accent" />
                    </div>
                    <Input
                      id="budget"
                      type="number"
                      placeholder="50,000"
                      value={budget}
                      onChange={(e) => setBudget(e.target.value)}
                      className="rounded-xl pl-10 text-sm border-border/60 focus-visible:ring-accent/30 bg-muted/20"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="deadline" className="text-sm font-medium">
                    Preferred Deadline
                  </Label>
                  <div className="relative">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 flex h-5 w-5 items-center justify-center rounded-md bg-violet-500/10">
                      <Calendar className="h-3 w-3 text-violet-500" />
                    </div>
                    <Input
                      id="deadline"
                      type="date"
                      value={deadline}
                      onChange={(e) => setDeadline(e.target.value)}
                      className="rounded-xl pl-10 text-sm border-border/60 focus-visible:ring-accent/30 bg-muted/20"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="message" className="text-sm font-medium">
                  Additional Notes
                  <span className="text-muted-foreground font-normal ml-1">(optional)</span>
                </Label>
                <Textarea
                  id="message"
                  placeholder="Any special requirements, preferred communication method, relevant documents you'll share..."
                  rows={2}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="rounded-xl text-sm resize-none border-border/60 focus-visible:ring-accent/30 bg-muted/20 placeholder:text-muted-foreground/50"
                />
              </div>

              {/* Action area */}
              <div className="pt-2 space-y-3">
                <Button
                  type="submit"
                  disabled={isSubmitting || !projectDesc.trim()}
                  className="w-full bg-accent text-accent-foreground hover:bg-accent/90 rounded-xl h-12 font-semibold text-sm shadow-sm shadow-accent/20 transition-all duration-200 hover:shadow-md hover:shadow-accent/25"
                >
                  {isSubmitting ? (
                    <span className="flex items-center gap-2">
                      <span className="h-4 w-4 rounded-full border-2 border-accent-foreground/30 border-t-accent-foreground animate-spin" />
                      Sending Request...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      Send Request
                      <ArrowLeft className="h-4 w-4 rotate-180" />
                    </span>
                  )}
                </Button>

                <div className="flex items-center justify-center gap-4 text-[11px] text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <ShieldCheck className="h-3 w-3 text-accent/60" />
                    Verified firm
                  </span>
                  <span className="h-3 w-px bg-border" />
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3 text-accent/60" />
                    Typically responds in 24h
                  </span>
                </div>
              </div>
            </form>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );

  // ── Detail View ──
  if (detailService) {
    return (
      <>
        <ServiceDetailPanel
          service={detailService}
          onBack={() => setDetailService(null)}
          onRequest={() => handleRequestService(detailService)}
        />
        {requestDialog}
      </>
    );
  }

  // ── List View ──
  return (
    <div className="mx-auto max-w-4xl">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Browse Audit Services
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Discover services from PAAB-approved audit firms across Botswana
        </p>
      </div>

      {/* Search bar */}
      <div className="relative mb-4">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search services, firms, or specializations..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10 h-11 rounded-xl border-border/60 bg-card focus-visible:ring-accent/30"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery("")}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Industry filters */}
      <div className="flex flex-wrap items-center gap-1.5 mb-6">
        {INDUSTRIES.map((ind) => {
          const value = ind === "All" ? undefined : ind;
          const isActive = selectedIndustry === value;
          return (
            <button
              key={ind}
              className={cn(
                "inline-flex items-center rounded-full px-3 py-1.5 text-xs font-medium transition-all duration-200",
                isActive
                  ? "bg-accent text-accent-foreground shadow-sm"
                  : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
              onClick={() => setSelectedIndustry(value)}
            >
              {ind}
            </button>
          );
        })}
      </div>

      {/* Results */}
      {services === undefined ? (
        <div className="rounded-2xl border border-border/60 bg-card overflow-hidden">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="px-6 py-5 border-b border-border/50 last:border-0"
            >
              <Skeleton className="h-3 w-24 rounded mb-3" />
              <Skeleton className="h-5 w-2/3 rounded mb-2" />
              <Skeleton className="h-4 w-1/3 rounded mb-3" />
              <Skeleton className="h-10 w-full rounded mb-3" />
              <div className="flex gap-2">
                <Skeleton className="h-6 w-20 rounded-full" />
                <Skeleton className="h-6 w-24 rounded-full" />
                <Skeleton className="h-6 w-16 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredServices && filteredServices.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/50 p-16 text-center">
          <Building2 className="mx-auto h-10 w-10 text-muted-foreground/40 mb-3" />
          <p className="text-muted-foreground font-medium">
            {searchQuery
              ? `No results for "${searchQuery}"`
              : selectedIndustry
                ? `No services in "${selectedIndustry}" yet.`
                : "No audit services available yet."}
          </p>
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="mt-2 text-sm text-accent hover:underline"
            >
              Clear search
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm text-muted-foreground">
              <span className="font-medium text-foreground">
                {filteredServices?.length}
              </span>{" "}
              service{filteredServices?.length !== 1 ? "s" : ""} available
              {selectedIndustry ? ` in ${selectedIndustry}` : ""}
            </p>
          </div>

          <div className="rounded-2xl border border-border/60 bg-card overflow-hidden divide-y divide-border/50">
            {filteredServices?.map((svc) => (
              <ServiceListItem
                key={svc._id}
                service={svc as ServiceWithFirm}
                onClick={() => setDetailService(svc as ServiceWithFirm)}
              />
            ))}
          </div>
        </>
      )}

      {requestDialog}
    </div>
  );
}
