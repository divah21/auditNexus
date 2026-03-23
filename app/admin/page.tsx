"use client";

import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Users,
  Building,
  Briefcase,
  FileText,
  Clock,
  CheckCircle,
  TrendingUp,
  AlertCircle,
} from "lucide-react";
import Link from "next/link";

export default function AdminOverviewPage() {
  const stats = useQuery(api.serviceRequests.getStats);

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground text-balance">
          PAAB Administration Overview
        </h1>
        <p className="mt-1 text-muted-foreground">
          Platform-wide activity and regulatory compliance snapshot.
        </p>
      </div>

      {stats === undefined ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              title="Total Users"
              value={stats.totalUsers}
              icon={Users}
              href="/admin/users"
              accentClass="bg-accent/10 text-accent"
            />
            <StatCard
              title="Registered Firms"
              value={stats.totalFirms}
              icon={Building}
              href="/admin/firms"
              accentClass="bg-accent/10 text-accent"
            />
            <StatCard
              title="Listed Services"
              value={stats.totalServices}
              icon={Briefcase}
              href="/admin/services"
              accentClass="bg-accent/10 text-accent"
            />
            <StatCard
              title="Total Requests"
              value={stats.totalRequests}
              icon={FileText}
              href="/admin/requests"
              accentClass="bg-accent/10 text-accent"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              title="Pending Firms"
              value={stats.pendingFirms}
              icon={AlertCircle}
              href="/admin/firms"
              accentClass="bg-yellow-500/10 text-yellow-600 dark:text-yellow-400"
            />
            <StatCard
              title="Approved Firms"
              value={stats.approvedFirms}
              icon={CheckCircle}
              href="/admin/firms"
              accentClass="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
            />
            <StatCard
              title="Active Requests"
              value={stats.activeRequests}
              icon={Clock}
              href="/admin/requests"
              accentClass="bg-blue-500/10 text-blue-600 dark:text-blue-400"
            />
            <StatCard
              title="Completed Audits"
              value={stats.completedAudits}
              icon={TrendingUp}
              accentClass="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
            />
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Requests by Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {Object.entries(stats.statusCounts)
                  .sort(([, a], [, b]) => b - a)
                  .map(([status, count]) => (
                    <div
                      key={status}
                      className="flex items-center justify-between rounded-lg border border-border bg-muted/30 px-4 py-3"
                    >
                      <span className="text-sm font-medium capitalize text-foreground">
                        {status.replace("_", " ")}
                      </span>
                      <span className="text-sm font-bold text-accent">
                        {count}
                      </span>
                    </div>
                  ))}
                {Object.keys(stats.statusCounts).length === 0 && (
                  <p className="col-span-full text-sm text-muted-foreground">
                    No service requests yet.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}

function StatCard({
  title,
  value,
  icon: Icon,
  href,
  accentClass,
}: {
  title: string;
  value: number;
  icon: React.ElementType;
  href?: string;
  accentClass: string;
}) {
  const content = (
    <Card className="transition-all hover:shadow-md hover:border-accent/20">
      <CardContent className="flex items-center gap-4 p-6">
        <div className={`rounded-lg p-3 ${accentClass}`}>
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="text-3xl font-bold text-foreground">{value}</p>
        </div>
      </CardContent>
    </Card>
  );

  if (href) {
    return <Link href={href}>{content}</Link>;
  }
  return content;
}
