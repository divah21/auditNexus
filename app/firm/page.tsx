"use client";

import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/status-badge";
import {
  Briefcase,
  FileText,
  CheckCircle,
  Clock,
  Building,
  ArrowRight,
  Star,
} from "lucide-react";
import Link from "next/link";

export default function FirmOverviewPage() {
  const currentUser = useQuery(api.users.getCurrentUser);
  const myFirm = useQuery(api.auditFirms.getMyFirm);
  const myServices = useQuery(api.services.listMyServices);
  const incomingRequests = useQuery(api.serviceRequests.listByFirm);

  const pendingRequests = incomingRequests?.filter((r) => r.status === "pending").length ?? 0;
  const activeRequests = incomingRequests?.filter(
    (r) => r.status === "accepted" || r.status === "in_progress"
  ).length ?? 0;
  const completedRequests = incomingRequests?.filter(
    (r) => r.status === "completed"
  ).length ?? 0;

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Firm Overview
        </h1>
        <p className="mt-1 text-muted-foreground">
          Manage your audit firm, services, and client requests.
        </p>
      </div>

      {!myFirm && currentUser && (
        <div className="rounded-xl border border-warning/30 bg-warning/5 p-4">
          <div className="flex items-center gap-3">
            <Building className="h-5 w-5 text-warning-foreground" />
            <div className="flex-1">
              <p className="text-sm font-medium text-foreground">
                Register your audit firm
              </p>
              <p className="text-sm text-muted-foreground">
                Set up your firm profile to get listed on the marketplace.
              </p>
            </div>
            <Link href="/firm/profile">
              <Button size="sm" className="bg-accent text-accent-foreground hover:bg-accent/90">
                Register Firm
                <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </div>
      )}

      {myFirm && myFirm.approvalStatus === "pending" && (
        <div className="rounded-xl border border-warning/30 bg-warning/5 p-4">
          <div className="flex items-center gap-3">
            <Clock className="h-5 w-5 text-warning-foreground" />
            <div className="flex-1">
              <p className="text-sm font-medium text-foreground">
                Pending PAAB Approval
              </p>
              <p className="text-sm text-muted-foreground">
                Your firm is under review. You will be notified once approved.
              </p>
            </div>
            <StatusBadge status="pending" />
          </div>
        </div>
      )}

      {myFirm && myFirm.approvalStatus === "rejected" && (
        <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4">
          <div className="flex items-center gap-3">
            <Building className="h-5 w-5 text-destructive-foreground" />
            <div className="flex-1">
              <p className="text-sm font-medium text-foreground">
                Registration Rejected
              </p>
              <p className="text-sm text-muted-foreground">
                Your firm registration was rejected. Please update your profile and resubmit.
              </p>
            </div>
            <StatusBadge status="rejected" />
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="transition-all hover:shadow-md hover:border-accent/20">
          <CardContent className="flex items-center gap-4 p-6">
            <div className="rounded-lg p-3 bg-accent/10">
              <Briefcase className="h-5 w-5 text-accent" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Services</p>
              <div className="text-3xl font-bold text-foreground">
                {myServices === undefined ? (
                  <Skeleton className="h-9 w-8 inline-block" />
                ) : (
                  myServices.length
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="transition-all hover:shadow-md hover:border-accent/20">
          <CardContent className="flex items-center gap-4 p-6">
            <div className="rounded-lg p-3 bg-warning/10">
              <Clock className="h-5 w-5 text-warning-foreground" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Pending</p>
              <div className="text-3xl font-bold text-foreground">
                {incomingRequests === undefined ? (
                  <Skeleton className="h-9 w-8 inline-block" />
                ) : (
                  pendingRequests
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="transition-all hover:shadow-md hover:border-accent/20">
          <CardContent className="flex items-center gap-4 p-6">
            <div className="rounded-lg p-3 bg-accent/10">
              <FileText className="h-5 w-5 text-accent" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Active</p>
              <div className="text-3xl font-bold text-foreground">
                {incomingRequests === undefined ? (
                  <Skeleton className="h-9 w-8 inline-block" />
                ) : (
                  activeRequests
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="transition-all hover:shadow-md hover:border-accent/20">
          <CardContent className="flex items-center gap-4 p-6">
            <div className="rounded-lg p-3 bg-success/10">
              <CheckCircle className="h-5 w-5 text-success" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Completed</p>
              <div className="text-3xl font-bold text-foreground">
                {incomingRequests === undefined ? (
                  <Skeleton className="h-9 w-8 inline-block" />
                ) : (
                  completedRequests
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {myFirm && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5 text-accent" />
              Firm Details
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-border bg-muted/30 p-4">
                <p className="text-xs text-muted-foreground">Firm Name</p>
                <p className="text-sm font-semibold text-foreground mt-1">
                  {myFirm.name}
                </p>
              </div>
              <div className="rounded-lg border border-border bg-muted/30 p-4">
                <p className="text-xs text-muted-foreground">Status</p>
                <div className="mt-1">
                  <StatusBadge status={myFirm.approvalStatus} />
                </div>
              </div>
              <div className="rounded-lg border border-border bg-muted/30 p-4">
                <p className="text-xs text-muted-foreground">Rating</p>
                <p className="text-sm font-semibold text-foreground mt-1">
                  {myFirm.rating > 0
                    ? `${myFirm.rating.toFixed(1)} / 5.0`
                    : "No reviews yet"}
                </p>
              </div>
              <div className="rounded-lg border border-border bg-muted/30 p-4">
                <p className="text-xs text-muted-foreground">Industries</p>
                <p className="text-sm font-semibold text-foreground mt-1">
                  {myFirm.industries.join(", ") || "None set"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
