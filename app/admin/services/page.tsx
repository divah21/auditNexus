"use client";

import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Briefcase } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

function formatPrice(
  type: string,
  min?: number,
  max?: number
): string {
  if (type === "custom") return "Custom Quote";
  if (type === "fixed" && min != null) return `$${min.toLocaleString()}`;
  if (type === "range" && min != null && max != null)
    return `$${min.toLocaleString()} – $${max.toLocaleString()}`;
  return "Contact for pricing";
}

export default function AdminServicesPage() {
  const services = useQuery(api.services.listPublicServices, {});

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground text-balance">
          All Services
        </h1>
        <p className="mt-1 text-muted-foreground">
          Browse all audit services listed on the platform.
        </p>
      </div>

      {services === undefined ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-16 rounded-lg" />
          ))}
        </div>
      ) : services.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12">
            <Briefcase className="h-10 w-10 text-muted-foreground" />
            <p className="text-muted-foreground">
              No services have been listed yet.
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="h-5 w-5" />
              Listed Services ({services.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Service</TableHead>
                  <TableHead>Firm</TableHead>
                  <TableHead>Industry</TableHead>
                  <TableHead>Pricing</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {services.map((service) => (
                  <TableRow key={service._id}>
                    <TableCell>
                      <div>
                        <p className="font-medium text-foreground">
                          {service.title}
                        </p>
                        <p className="text-xs text-muted-foreground line-clamp-1">
                          {service.description}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {service.firm && (
                          <Avatar className="h-6 w-6 shrink-0">
                            {service.firm.logoUrl ? (
                              <AvatarImage src={service.firm.logoUrl} alt={service.firm.name} className="object-cover" />
                            ) : null}
                            <AvatarFallback className="text-[9px] bg-muted">
                              {service.firm.name.substring(0, 2).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                        )}
                        <span className="text-sm text-muted-foreground">
                          {service.firm?.name ?? "Unknown"}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-[11px]">
                        {service.industryCategory}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm font-medium text-foreground">
                      {formatPrice(
                        service.pricingType,
                        service.priceMin,
                        service.priceMax
                      )}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {service.duration ?? "N/A"}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={
                          service.active
                            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                            : "bg-muted text-muted-foreground"
                        }
                      >
                        {service.active ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
