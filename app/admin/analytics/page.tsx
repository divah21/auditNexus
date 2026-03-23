"use client";

import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart3, Building2, Users, TrendingUp, FileCheck, Shield, CheckCircle, ClipboardList } from "lucide-react";

export default function AdminAnalyticsPage() {
  const stats = useQuery(api.serviceRequests.getStats);

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Analytics
        </h1>
        <p className="mt-1 text-muted-foreground">
          Data and insights about AuditNexus usage.
        </p>
      </div>

      {stats === undefined ? (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-28 rounded-xl" />
            ))}
          </div>
          <Skeleton className="h-72 rounded-xl" />
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <MetricCard
              label="Total Users"
              value={stats.totalUsers}
              icon={Users}
              color="text-blue-500"
              bgColor="bg-blue-500/10"
            />
            <MetricCard
              label="Approved Firms"
              value={stats.approvedFirms}
              icon={Building2}
              color="text-accent"
              bgColor="bg-accent/10"
            />
            <MetricCard
              label="Active Requests"
              value={stats.activeRequests}
              icon={FileCheck}
              color="text-yellow-500"
              bgColor="bg-yellow-500/10"
            />
            <MetricCard
              label="Completed Audits"
              value={stats.completedAudits}
              icon={TrendingUp}
              color="text-green-500"
              bgColor="bg-green-500/10"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <MetricCard
              label="Pending Firms"
              value={stats.pendingFirms}
              icon={Shield}
              color="text-orange-500"
              bgColor="bg-orange-500/10"
            />
            <MetricCard
              label="Total Services"
              value={stats.totalServices}
              icon={ClipboardList}
              color="text-purple-500"
              bgColor="bg-purple-500/10"
            />
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-accent" />
                Request Status Distribution
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {Object.keys(stats.statusCounts).length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No data to display yet.
                </p>
              ) : (
                Object.entries(stats.statusCounts)
                  .sort(([, a], [, b]) => b - a)
                  .map(([status, count]) => {
                    const maxCount = Math.max(
                      ...Object.values(stats.statusCounts)
                    );
                    const percentage =
                      maxCount > 0 ? (count / maxCount) * 100 : 0;

                    const statusConfig: Record<string, { label: string; emoji: string; color: string }> = {
                      pending: { label: "Pending", emoji: "⏳", color: "bg-yellow-500" },
                      accepted: { label: "Accepted", emoji: "✅", color: "bg-green-500" },
                      rejected: { label: "Rejected", emoji: "❌", color: "bg-red-500" },
                      countered: { label: "Countered", emoji: "💬", color: "bg-orange-500" },
                      in_progress: { label: "In Progress", emoji: "🔄", color: "bg-blue-500" },
                      completed: { label: "Completed", emoji: "🏁", color: "bg-emerald-500" },
                      cancelled: { label: "Cancelled", emoji: "🚫", color: "bg-gray-500" },
                    };

                    const config = statusConfig[status] ?? { label: status, emoji: "📋", color: "bg-accent" };

                    return (
                      <div key={status} className="space-y-1.5">
                        <div className="flex items-center justify-between text-sm">
                          <span className="flex items-center gap-2 font-medium text-foreground">
                            <span>{config.emoji}</span>
                            {config.label}
                          </span>
                          <span className="text-muted-foreground">
                            {count} request{count !== 1 ? "s" : ""}
                          </span>
                        </div>
                        <div className="h-3 w-full overflow-hidden rounded-full bg-muted">
                          <div
                            className={`h-full rounded-full ${config.color} transition-all duration-500`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-accent" />
                Quick Insights
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2">
                <InsightCard
                  label="Completion Rate"
                  value={
                    stats.totalRequests > 0
                      ? `${((stats.completedAudits / stats.totalRequests) * 100).toFixed(1)}%`
                      : "0%"
                  }
                />
                <InsightCard
                  label="Avg Requests per Firm"
                  value={
                    stats.approvedFirms > 0
                      ? (stats.totalRequests / stats.approvedFirms).toFixed(1)
                      : "0"
                  }
                />
                <InsightCard
                  label="Firm Approval Rate"
                  value={
                    stats.totalFirms > 0
                      ? `${((stats.approvedFirms / stats.totalFirms) * 100).toFixed(1)}%`
                      : "0%"
                  }
                />
                <InsightCard
                  label="Services per Firm"
                  value={
                    stats.approvedFirms > 0
                      ? (stats.totalServices / stats.approvedFirms).toFixed(1)
                      : "0"
                  }
                />
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}

function MetricCard({
  label,
  value,
  icon: Icon,
  color,
  bgColor,
}: {
  label: string;
  value: number;
  icon: React.ElementType;
  color: string;
  bgColor: string;
}) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-5">
        <div className={`rounded-lg p-2.5 ${bgColor}`}>
          <Icon className={`h-5 w-5 ${color}`} />
        </div>
        <div>
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="text-2xl font-bold text-foreground">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function InsightCard({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-lg border border-border bg-muted/30 p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-lg font-semibold text-foreground mt-1">{value}</p>
    </div>
  );
}
