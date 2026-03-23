"use client";

import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/status-badge";
import {
  FileText,
  Search,
  Building,
  CheckCircle,
  Clock,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";

export default function DashboardPage() {
  const currentUser = useQuery(api.users.getCurrentUser);
  const customerProfile = useQuery(api.customers.getMyProfile);
  const myRequests = useQuery(api.serviceRequests.listByCustomer);

  const pendingCount = myRequests?.filter((r) => r.status === "pending" || r.status === "countered").length ?? 0;
  const activeCount = myRequests?.filter((r) => r.status === "accepted" || r.status === "in_progress").length ?? 0;
  const completedCount = myRequests?.filter((r) => r.status === "completed").length ?? 0;

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Welcome back{currentUser ? `, ${currentUser.name}` : ""}
        </h1>
        <p className="mt-1 text-muted-foreground">
          Manage your audit service requests and company profile.
        </p>
      </div>

      {!customerProfile && currentUser && (
        <div className="rounded-xl border border-warning/30 bg-warning/5 p-4">
          <div className="flex items-center gap-3">
            <Building className="h-5 w-5 text-warning-foreground" />
            <div className="flex-1">
              <p className="text-sm font-medium text-foreground">
                Complete your company profile
              </p>
              <p className="text-sm text-muted-foreground">
                Set up your company profile to start requesting audit services.
              </p>
            </div>
            <Link href="/dashboard/company">
              <Button size="sm" className="bg-accent text-accent-foreground hover:bg-accent/90">
                Setup Profile
                <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card className="transition-all hover:shadow-md hover:border-accent/20">
          <CardContent className="flex items-center gap-4 p-6">
            <div className="rounded-lg p-3 bg-warning/10">
              <Clock className="h-5 w-5 text-warning-foreground" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Pending</p>
              <div className="text-3xl font-bold text-foreground">
                {myRequests === undefined ? (
                  <Skeleton className="h-9 w-12 inline-block" />
                ) : (
                  pendingCount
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
                {myRequests === undefined ? (
                  <Skeleton className="h-9 w-12 inline-block" />
                ) : (
                  activeCount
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
                {myRequests === undefined ? (
                  <Skeleton className="h-9 w-12 inline-block" />
                ) : (
                  completedCount
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-accent" />
            Recent Requests
          </CardTitle>
        </CardHeader>
        <CardContent>
          {myRequests === undefined ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full rounded-lg" />
              ))}
            </div>
          ) : myRequests.length === 0 ? (
            <div className="text-center py-8">
              <Search className="mx-auto h-8 w-8 text-muted-foreground/40 mb-2" />
              <p className="text-sm text-muted-foreground mb-3">
                No requests yet. Browse available audit services to get started.
              </p>
              <Link href="/dashboard/browse">
                <Button size="sm" className="bg-accent text-accent-foreground hover:bg-accent/90">
                  Browse Services
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {myRequests.slice(0, 5).map((req) => (
                <div
                  key={req._id}
                  className="flex items-center gap-4 rounded-lg border border-border bg-muted/30 p-3"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {req.service?.title ?? "Service"}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {req.firm?.name ?? "Firm"}
                    </p>
                  </div>
                  <StatusBadge status={req.status} />
                  {req.proposedPrice && (
                    <span className="text-sm font-medium text-foreground">
                      ${req.proposedPrice.toLocaleString()}
                    </span>
                  )}
                </div>
              ))}
              {myRequests.length > 5 && (
                <Link href="/dashboard/my-requests" className="block">
                  <Button variant="ghost" size="sm" className="w-full text-accent">
                    View all requests
                    <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                  </Button>
                </Link>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
