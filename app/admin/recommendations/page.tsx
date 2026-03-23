"use client";

import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { StarRating } from "@/components/star-rating";
import { MessageSquare, Building2 } from "lucide-react";

export default function AdminReviewsPage() {
  const allRequests = useQuery(api.serviceRequests.listAll);

  const completedRequests = allRequests?.filter((r) => r.status === "completed") ?? [];

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Reviews & Feedback
        </h1>
        <p className="mt-1 text-muted-foreground">
          View completed audits and customer feedback across the platform.
        </p>
      </div>

      {allRequests === undefined ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full rounded-xl" />
          ))}
        </div>
      ) : completedRequests.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card/50 p-16 text-center">
          <MessageSquare className="mx-auto h-10 w-10 text-muted-foreground/40 mb-3" />
          <p className="text-muted-foreground">
            No completed audits yet. Reviews will appear here once audits are finished.
          </p>
        </div>
      ) : (
        <>
          <p className="text-sm text-muted-foreground">
            {completedRequests.length} completed audit{completedRequests.length !== 1 ? "s" : ""}
          </p>
          <div className="space-y-3">
            {completedRequests.map((req) => (
              <Card key={req._id} className="transition-all hover:shadow-sm">
                <CardContent className="p-5">
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-foreground">
                        {req.service?.title ?? "Service"}
                      </h3>
                      <Badge variant="outline" className="border-green-500/30 bg-green-500/10 text-green-600">
                        Completed
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1.5">
                        <Building2 className="h-3.5 w-3.5" />
                        {req.firm?.name ?? "Firm"}
                      </span>
                      <span>→</span>
                      <span>{req.customer?.companyName ?? "Customer"}</span>
                    </div>
                    <time className="text-xs text-muted-foreground">
                      Completed: {new Date(req.createdAt).toLocaleDateString()}
                    </time>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
