"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/status-badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Building,
  CheckCircle,
  XCircle,
  Ban,
  Star,
  ArrowLeft,
  MapPin,
  Globe,
  Mail,
  Phone,
  Briefcase,
  Users,
  FileText,
  Calendar,
  ShieldCheck,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

type FilterStatus = "all" | "pending" | "approved" | "rejected" | "suspended";

type FirmWithDetails = {
  _id: string;
  userId: string;
  name: string;
  industries: string[];
  specializations: string[];
  approvalStatus: string;
  rating: number;
  reviewCount: number;
  description?: string;
  contactEmail?: string;
  contactPhone?: string;
  address?: string;
  websiteUrl?: string;
  logoUrl?: string;
  createdAt: number;
  associatedUser: {
    _id: string;
    name: string;
    email: string;
    role: string;
    createdAt: number;
  } | null;
  servicesCount: number;
  activeServicesCount: number;
  requestsCount: number;
  completedRequestsCount: number;
};

// ─── Firm List Item ───────────────────────────────────────────────────────────

function FirmListItem({
  firm,
  onClick,
}: {
  firm: FirmWithDetails;
  onClick: () => void;
}) {
  return (
    <div
      className="group border-b border-border/50 px-6 py-4 hover:bg-accent/[0.03] transition-colors cursor-pointer"
      onClick={onClick}
    >
      <div className="flex items-center gap-4">
        <Avatar className="h-11 w-11 rounded-xl ring-1 ring-border/50 shrink-0">
          {firm.logoUrl ? (
            <AvatarImage src={firm.logoUrl} alt={firm.name} className="object-cover" />
          ) : null}
          <AvatarFallback className="text-xs font-bold bg-muted text-muted-foreground rounded-xl">
            {firm.name.substring(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <h3 className="font-semibold text-sm text-foreground group-hover:text-accent transition-colors truncate">
              {firm.name}
            </h3>
            <StatusBadge status={firm.approvalStatus} />
          </div>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            {firm.associatedUser && (
              <span className="flex items-center gap-1">
                <User className="h-3 w-3" />
                {firm.associatedUser.name}
              </span>
            )}
            {firm.contactEmail && (
              <span className="flex items-center gap-1">
                <Mail className="h-3 w-3" />
                {firm.contactEmail}
              </span>
            )}
            {firm.address && (
              <span className="flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                {firm.address}
              </span>
            )}
          </div>
        </div>

        <div className="shrink-0 flex items-center gap-5 text-xs text-muted-foreground">
          <div className="text-center">
            <div className="font-bold text-foreground text-sm">{firm.activeServicesCount}</div>
            <div>Services</div>
          </div>
          <div className="text-center">
            <div className="font-bold text-foreground text-sm">{firm.requestsCount}</div>
            <div>Requests</div>
          </div>
          <div className="text-center flex items-center gap-1">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span className="font-bold text-foreground text-sm">
              {firm.rating > 0 ? firm.rating.toFixed(1) : "—"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Firm Detail View ─────────────────────────────────────────────────────────

function FirmDetailView({
  firm,
  onBack,
}: {
  firm: FirmWithDetails;
  onBack: () => void;
}) {
  const updateApproval = useMutation(api.auditFirms.updateApprovalStatus);
  const [confirmAction, setConfirmAction] = useState<{
    status: "approved" | "rejected" | "suspended";
  } | null>(null);

  const handleAction = async () => {
    if (!confirmAction) return;
    try {
      await updateApproval({
        firmId: firm._id as Id<"auditFirms">,
        status: confirmAction.status,
      });
      toast.success(`Firm "${firm.name}" has been ${confirmAction.status}.`);
    } catch {
      toast.error("Failed to update firm status.");
    }
    setConfirmAction(null);
  };

  return (
    <div className="mx-auto max-w-5xl">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-sm text-accent hover:text-accent/80 font-medium mb-6 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to firms
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left: Firm profile — 3 cols */}
        <div className="lg:col-span-3 space-y-5">
          {/* Firm header card */}
          <div className="rounded-2xl border border-border/60 bg-card overflow-hidden">
            <div className="bg-gradient-to-br from-accent/8 via-accent/4 to-transparent p-6 border-b border-border/40">
              <div className="flex items-start gap-4">
                <Avatar className="h-16 w-16 rounded-xl ring-2 ring-accent/20 shadow-sm shrink-0">
                  {firm.logoUrl ? (
                    <AvatarImage src={firm.logoUrl} alt={firm.name} className="object-cover" />
                  ) : null}
                  <AvatarFallback className="text-lg font-bold bg-accent/10 text-accent rounded-xl">
                    {firm.name.substring(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h1 className="text-xl font-bold text-foreground">{firm.name}</h1>
                    <StatusBadge status={firm.approvalStatus} />
                  </div>
                  {firm.approvalStatus === "approved" && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-accent font-semibold bg-accent/10 rounded-full px-2 py-0.5 mt-1.5">
                      <ShieldCheck className="h-2.5 w-2.5" />
                      PAAB Verified
                    </span>
                  )}
                  <p className="text-xs text-muted-foreground mt-1.5">
                    Registered {new Date(firm.createdAt).toLocaleDateString("en-US", {
                      year: "numeric", month: "long", day: "numeric",
                    })}
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-5">
              {/* Admin actions */}
              <div className="flex items-center gap-2 p-3 rounded-xl bg-muted/30 border border-border/40">
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mr-auto">
                  Admin Actions
                </span>
                {firm.approvalStatus !== "approved" && (
                  <Button
                    size="sm"
                    className="h-8 bg-emerald-600 text-white hover:bg-emerald-700 rounded-lg"
                    onClick={() => setConfirmAction({ status: "approved" })}
                  >
                    <CheckCircle className="mr-1.5 h-3.5 w-3.5" />
                    Approve
                  </Button>
                )}
                {firm.approvalStatus !== "rejected" && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 text-destructive border-destructive/30 hover:bg-destructive/5 rounded-lg"
                    onClick={() => setConfirmAction({ status: "rejected" })}
                  >
                    <XCircle className="mr-1.5 h-3.5 w-3.5" />
                    Reject
                  </Button>
                )}
                {firm.approvalStatus === "approved" && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 text-amber-600 border-amber-500/30 hover:bg-amber-50 rounded-lg"
                    onClick={() => setConfirmAction({ status: "suspended" })}
                  >
                    <Ban className="mr-1.5 h-3.5 w-3.5" />
                    Suspend
                  </Button>
                )}
              </div>

              {/* Stats row */}
              <div className="grid grid-cols-4 gap-3">
                <div className="text-center p-3 rounded-xl bg-muted/30">
                  <div className="text-lg font-bold text-foreground">{firm.activeServicesCount}</div>
                  <div className="text-[11px] text-muted-foreground">Active Services</div>
                </div>
                <div className="text-center p-3 rounded-xl bg-muted/30">
                  <div className="text-lg font-bold text-foreground">{firm.requestsCount}</div>
                  <div className="text-[11px] text-muted-foreground">Total Requests</div>
                </div>
                <div className="text-center p-3 rounded-xl bg-muted/30">
                  <div className="text-lg font-bold text-foreground">{firm.completedRequestsCount}</div>
                  <div className="text-[11px] text-muted-foreground">Completed</div>
                </div>
                <div className="text-center p-3 rounded-xl bg-muted/30">
                  <div className="flex items-center justify-center gap-1">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                    <span className="text-lg font-bold text-foreground">
                      {firm.rating > 0 ? firm.rating.toFixed(1) : "—"}
                    </span>
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    {firm.reviewCount} review{firm.reviewCount !== 1 ? "s" : ""}
                  </div>
                </div>
              </div>

              {/* Description */}
              {firm.description && (
                <div>
                  <h2 className="text-sm font-semibold text-foreground mb-2">About</h2>
                  <p className="text-[13px] leading-relaxed text-muted-foreground whitespace-pre-wrap">
                    {firm.description}
                  </p>
                </div>
              )}

              {/* Contact info */}
              <div>
                <h2 className="text-sm font-semibold text-foreground mb-3">Contact Information</h2>
                <div className="grid grid-cols-2 gap-3">
                  {firm.contactEmail && (
                    <div className="flex items-center gap-2 p-3 rounded-xl bg-muted/20">
                      <Mail className="h-4 w-4 text-muted-foreground shrink-0" />
                      <span className="text-sm text-foreground truncate">{firm.contactEmail}</span>
                    </div>
                  )}
                  {firm.contactPhone && (
                    <div className="flex items-center gap-2 p-3 rounded-xl bg-muted/20">
                      <Phone className="h-4 w-4 text-muted-foreground shrink-0" />
                      <span className="text-sm text-foreground">{firm.contactPhone}</span>
                    </div>
                  )}
                  {firm.address && (
                    <div className="flex items-center gap-2 p-3 rounded-xl bg-muted/20">
                      <MapPin className="h-4 w-4 text-muted-foreground shrink-0" />
                      <span className="text-sm text-foreground">{firm.address}</span>
                    </div>
                  )}
                  {firm.websiteUrl && (
                    <div className="flex items-center gap-2 p-3 rounded-xl bg-muted/20">
                      <Globe className="h-4 w-4 text-muted-foreground shrink-0" />
                      <a
                        href={firm.websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-accent hover:underline truncate"
                      >
                        {firm.websiteUrl}
                      </a>
                    </div>
                  )}
                </div>
              </div>

              {/* Specializations */}
              {firm.specializations.length > 0 && (
                <div>
                  <h2 className="text-sm font-semibold text-foreground mb-3">Specializations</h2>
                  <div className="flex flex-wrap gap-2">
                    {firm.specializations.map((spec) => (
                      <span
                        key={spec}
                        className="inline-flex items-center rounded-full bg-accent/8 text-accent px-3 py-1 text-xs font-medium border border-accent/15"
                      >
                        {spec}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Industries */}
              {firm.industries.length > 0 && (
                <div>
                  <h2 className="text-sm font-semibold text-foreground mb-3">Industries Served</h2>
                  <div className="flex flex-wrap gap-2">
                    {firm.industries.map((ind) => (
                      <span
                        key={ind}
                        className="inline-flex items-center rounded-full bg-muted/60 text-muted-foreground px-3 py-1 text-xs font-medium"
                      >
                        {ind}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Associated user — 2 cols */}
        <div className="lg:col-span-2 space-y-5">
          {/* Associated user card */}
          {firm.associatedUser && (
            <div className="rounded-2xl border border-border/60 bg-card overflow-hidden">
              <div className="px-5 py-3 bg-muted/30 border-b border-border/40">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Account Owner
                </h3>
              </div>
              <div className="p-5 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500 shrink-0">
                    <User className="h-6 w-6" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-foreground">{firm.associatedUser.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{firm.associatedUser.email}</p>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Role</span>
                    <Badge variant="outline" className="bg-blue-500/10 text-blue-600 border-blue-500/20">
                      {firm.associatedUser.role === "audit_firm" ? "Audit Firm" : firm.associatedUser.role}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Joined</span>
                    <span className="text-foreground">
                      {new Date(firm.associatedUser.createdAt).toLocaleDateString("en-US", {
                        year: "numeric", month: "short", day: "numeric",
                      })}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">User ID</span>
                    <span className="text-xs text-muted-foreground font-mono truncate max-w-[140px]">
                      {firm.associatedUser._id}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Quick summary card */}
          <div className="rounded-2xl border border-border/60 bg-card p-5">
            <h3 className="text-sm font-semibold text-foreground mb-3">Firm Summary</h3>
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Status</span>
                <StatusBadge status={firm.approvalStatus} />
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Total Services</span>
                <span className="font-semibold text-foreground">{firm.servicesCount}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Active Services</span>
                <span className="font-semibold text-foreground">{firm.activeServicesCount}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Total Requests</span>
                <span className="font-semibold text-foreground">{firm.requestsCount}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Completed</span>
                <span className="font-semibold text-foreground">{firm.completedRequestsCount}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Registered</span>
                <span className="text-foreground">
                  {new Date(firm.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Confirm dialog */}
      <AlertDialog open={!!confirmAction} onOpenChange={() => setConfirmAction(null)}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Action</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to{" "}
              <strong className="text-foreground">{confirmAction?.status}</strong>{" "}
              the firm <strong className="text-foreground">{firm.name}</strong>?
              This action can be reversed later.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleAction}
              className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-xl"
            >
              Confirm
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function AdminFirmsPage() {
  const firms = useQuery(api.auditFirms.listAllFirms);
  const [filter, setFilter] = useState<FilterStatus>("all");
  const [selectedFirm, setSelectedFirm] = useState<FirmWithDetails | null>(null);

  const filteredFirms = firms?.filter(
    (f) => filter === "all" || f.approvalStatus === filter
  );

  const filterButtons: { label: string; value: FilterStatus }[] = [
    { label: "All", value: "all" },
    { label: "Pending", value: "pending" },
    { label: "Approved", value: "approved" },
    { label: "Rejected", value: "rejected" },
    { label: "Suspended", value: "suspended" },
  ];

  if (selectedFirm) {
    return (
      <FirmDetailView
        firm={selectedFirm}
        onBack={() => setSelectedFirm(null)}
      />
    );
  }

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Audit Firms
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Review, approve, or suspend registered audit firms
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 mb-6">
        {filterButtons.map((btn) => (
          <button
            key={btn.value}
            className={cn(
              "inline-flex items-center rounded-full px-3 py-1.5 text-xs font-medium transition-all duration-200",
              filter === btn.value
                ? "bg-accent text-accent-foreground shadow-sm"
                : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
            onClick={() => setFilter(btn.value)}
          >
            {btn.label}
            {firms && btn.value !== "all" && (
              <span className="ml-1.5 opacity-70">
                ({firms.filter((f) => f.approvalStatus === btn.value).length})
              </span>
            )}
          </button>
        ))}
      </div>

      {firms === undefined ? (
        <div className="rounded-2xl border border-border/60 bg-card overflow-hidden">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="px-6 py-4 border-b border-border/50 last:border-0">
              <div className="flex items-center gap-4">
                <Skeleton className="h-11 w-11 rounded-xl" />
                <div className="flex-1">
                  <Skeleton className="h-4 w-48 rounded mb-2" />
                  <Skeleton className="h-3 w-32 rounded" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : filteredFirms && filteredFirms.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/50 p-16 text-center">
          <Building className="mx-auto h-10 w-10 text-muted-foreground/40 mb-3" />
          <p className="font-medium text-foreground mb-1">No firms found</p>
          <p className="text-sm text-muted-foreground">
            No firms match the selected filter.
          </p>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm text-muted-foreground">
              <span className="font-medium text-foreground">{filteredFirms?.length}</span>{" "}
              firm{filteredFirms?.length !== 1 ? "s" : ""}
            </p>
          </div>
          <div className="rounded-2xl border border-border/60 bg-card overflow-hidden divide-y divide-border/50">
            {filteredFirms?.map((firm) => (
              <FirmListItem
                key={firm._id}
                firm={firm as unknown as FirmWithDetails}
                onClick={() => setSelectedFirm(firm as unknown as FirmWithDetails)}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
