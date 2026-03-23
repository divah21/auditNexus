import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const statusStyles: Record<string, string> = {
  pending: "bg-warning/10 text-warning-foreground border-warning/20",
  approved: "bg-success/10 text-success border-success/20",
  rejected: "bg-destructive/10 text-destructive-foreground border-destructive/20",
  suspended: "bg-destructive/10 text-destructive-foreground border-destructive/20",
  accepted: "bg-success/10 text-success border-success/20",
  countered: "bg-warning/10 text-warning-foreground border-warning/20",
  in_progress: "bg-accent/10 text-accent border-accent/20",
  completed: "bg-success/10 text-success border-success/20",
};

const statusLabels: Record<string, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
  suspended: "Suspended",
  accepted: "Accepted",
  countered: "Countered",
  in_progress: "In Progress",
  completed: "Completed",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "text-[11px] font-medium capitalize",
        statusStyles[status] ?? "bg-secondary text-secondary-foreground border-border"
      )}
    >
      {statusLabels[status] ?? status}
    </Badge>
  );
}
