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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  Users,
  Trash2,
  ArrowLeft,
  User,
  Mail,
  Calendar,
  Building,
  ShieldCheck,
  Star,
  MapPin,
  Globe,
  Phone,
  Briefcase,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

type RoleFilter = "all" | "admin" | "audit_firm" | "customer";

const roleColors: Record<string, string> = {
  admin: "bg-accent/10 text-accent border-accent/20",
  audit_firm: "bg-blue-500/10 text-blue-600 border-blue-500/20",
  customer: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
};

const roleLabels: Record<string, string> = {
  admin: "Admin",
  audit_firm: "Audit Firm",
  customer: "Customer",
};

type UserWithProfiles = {
  _id: string;
  clerkId: string;
  name: string;
  email: string;
  role: string;
  createdAt: number;
  firm: {
    _id: string;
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

// ─── User List Item ───────────────────────────────────────────────────────────

function UserListItem({
  user,
  onClick,
}: {
  user: UserWithProfiles;
  onClick: () => void;
}) {
  const profileName =
    user.firm?.name ?? user.customer?.companyName ?? null;

  return (
    <div
      className="group border-b border-border/50 px-6 py-4 hover:bg-accent/3 transition-colors cursor-pointer"
      onClick={onClick}
    >
      <div className="flex items-center gap-4">
        {/* Avatar */}
        {user.firm?.logoUrl || user.customer?.logoUrl ? (
          <Avatar className="h-10 w-10 rounded-xl ring-1 ring-border/50 shrink-0">
            <AvatarImage
              src={user.firm?.logoUrl ?? user.customer?.logoUrl}
              alt={user.name}
              className="object-cover"
            />
            <AvatarFallback className="text-xs font-bold bg-muted text-muted-foreground rounded-xl">
              {user.name.substring(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
        ) : (
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-muted/60 shrink-0">
            <User className="h-5 w-5 text-muted-foreground" />
          </div>
        )}

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <h3 className="font-semibold text-sm text-foreground group-hover:text-accent transition-colors truncate">
              {user.name}
            </h3>
            <Badge variant="outline" className={cn("text-[10px]", roleColors[user.role])}>
              {roleLabels[user.role] ?? user.role}
            </Badge>
          </div>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Mail className="h-3 w-3" />
              {user.email}
            </span>
            {profileName && (
              <span className="flex items-center gap-1">
                <Building className="h-3 w-3" />
                {profileName}
              </span>
            )}
          </div>
        </div>

        <div className="shrink-0 text-xs text-muted-foreground text-right">
          <div>{new Date(user.createdAt).toLocaleDateString()}</div>
          {user.firm && (
            <StatusBadge status={user.firm.approvalStatus} />
          )}
        </div>
      </div>
    </div>
  );
}

// ─── User Detail View ─────────────────────────────────────────────────────────

function UserDetailView({
  user,
  onBack,
}: {
  user: UserWithProfiles;
  onBack: () => void;
}) {
  const updateRole = useMutation(api.users.updateUserRole);
  const deleteUserMut = useMutation(api.users.deleteUser);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const handleRoleChange = async (newRole: "admin" | "audit_firm" | "customer") => {
    try {
      await updateRole({ userId: user._id as Id<"users">, role: newRole });
      toast.success("User role updated.");
    } catch {
      toast.error("Failed to update user role.");
    }
  };

  const handleDelete = async () => {
    try {
      await deleteUserMut({ userId: user._id as Id<"users"> });
      toast.success(`User "${user.name}" deleted.`);
      onBack();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete user.");
    }
    setDeleteOpen(false);
  };

  const firm = user.firm;
  const customer = user.customer;

  return (
    <div className="mx-auto max-w-5xl">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-sm text-accent hover:text-accent/80 font-medium mb-6 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to users
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left: User info + profile — 3 cols */}
        <div className="lg:col-span-3 space-y-5">
          {/* User card */}
          <div className="rounded-2xl border border-border/60 bg-card overflow-hidden">
            <div className="bg-linear-to-br from-accent/8 via-accent/4 to-transparent p-6 border-b border-border/40">
              <div className="flex items-start gap-4">
                {user.firm?.logoUrl || user.customer?.logoUrl ? (
                  <Avatar className="h-16 w-16 rounded-xl ring-2 ring-accent/20 shadow-sm shrink-0">
                    <AvatarImage
                      src={user.firm?.logoUrl ?? user.customer?.logoUrl}
                      alt={user.name}
                      className="object-cover"
                    />
                    <AvatarFallback className="text-lg font-bold bg-accent/10 text-accent rounded-xl">
                      {user.name.substring(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                ) : (
                  <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-accent/10 shrink-0">
                    <User className="h-8 w-8 text-accent" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h1 className="text-xl font-bold text-foreground">{user.name}</h1>
                    <Badge variant="outline" className={cn("text-xs", roleColors[user.role])}>
                      {roleLabels[user.role] ?? user.role}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mt-0.5">{user.email}</p>
                  <p className="text-xs text-muted-foreground mt-1.5">
                    Joined {new Date(user.createdAt).toLocaleDateString("en-US", {
                      year: "numeric", month: "long", day: "numeric",
                    })}
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-5">
              {/* Admin actions */}
              <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/30 border border-border/40">
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mr-auto">
                  Manage
                </span>
                <Select
                  value={user.role}
                  onValueChange={(val) => handleRoleChange(val as "admin" | "audit_firm" | "customer")}
                >
                  <SelectTrigger className="h-8 w-36 rounded-lg text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">Admin</SelectItem>
                    <SelectItem value="audit_firm">Audit Firm</SelectItem>
                    <SelectItem value="customer">Customer</SelectItem>
                  </SelectContent>
                </Select>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-8 text-destructive border-destructive/30 hover:bg-destructive/5 rounded-lg"
                  onClick={() => setDeleteOpen(true)}
                >
                  <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                  Delete
                </Button>
              </div>

              {/* Firm profile */}
              {firm && (
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <div className="h-1 w-1 rounded-full bg-blue-500" />
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-500">
                      Audit Firm Profile
                    </span>
                    <div className="flex-1 h-px bg-border/40" />
                  </div>

                  <div className="rounded-xl border border-border/50 p-5 space-y-4">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-12 w-12 rounded-xl ring-1 ring-border/50">
                        {firm.logoUrl ? (
                          <AvatarImage src={firm.logoUrl} alt={firm.name} className="object-cover" />
                        ) : null}
                        <AvatarFallback className="text-sm font-bold bg-muted text-muted-foreground rounded-xl">
                          {firm.name.substring(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-foreground">{firm.name}</p>
                          <StatusBadge status={firm.approvalStatus} />
                        </div>
                        {firm.approvalStatus === "approved" && (
                          <span className="inline-flex items-center gap-1 text-[10px] text-accent font-semibold">
                            <ShieldCheck className="h-2.5 w-2.5" />
                            PAAB Verified
                          </span>
                        )}
                      </div>
                    </div>

                    {firm.description && (
                      <p className="text-[13px] leading-relaxed text-muted-foreground">
                        {firm.description}
                      </p>
                    )}

                    <div className="grid grid-cols-3 gap-3">
                      <div className="text-center p-2.5 rounded-lg bg-muted/30">
                        <div className="flex items-center justify-center gap-1">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          <span className="font-bold text-foreground">
                            {firm.rating > 0 ? firm.rating.toFixed(1) : "—"}
                          </span>
                        </div>
                        <div className="text-[10px] text-muted-foreground mt-0.5">
                          {firm.reviewCount} reviews
                        </div>
                      </div>
                      <div className="text-center p-2.5 rounded-lg bg-muted/30">
                        <div className="font-bold text-foreground">{firm.industries.length}</div>
                        <div className="text-[10px] text-muted-foreground mt-0.5">Industries</div>
                      </div>
                      <div className="text-center p-2.5 rounded-lg bg-muted/30">
                        <div className="font-bold text-foreground">{firm.specializations.length}</div>
                        <div className="text-[10px] text-muted-foreground mt-0.5">Specializations</div>
                      </div>
                    </div>

                    {/* Contact */}
                    <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                      {firm.contactEmail && (
                        <span className="flex items-center gap-1">
                          <Mail className="h-3 w-3" /> {firm.contactEmail}
                        </span>
                      )}
                      {firm.contactPhone && (
                        <span className="flex items-center gap-1">
                          <Phone className="h-3 w-3" /> {firm.contactPhone}
                        </span>
                      )}
                      {firm.address && (
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" /> {firm.address}
                        </span>
                      )}
                      {firm.websiteUrl && (
                        <a href={firm.websiteUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-accent hover:underline">
                          <Globe className="h-3 w-3" /> Website
                        </a>
                      )}
                    </div>

                    {/* Tags */}
                    {firm.specializations.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {firm.specializations.map((spec) => (
                          <span key={spec} className="inline-flex items-center rounded-full bg-accent/8 text-accent px-2.5 py-0.5 text-[10px] font-medium border border-accent/15">
                            {spec}
                          </span>
                        ))}
                      </div>
                    )}
                    {firm.industries.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {firm.industries.map((ind) => (
                          <span key={ind} className="inline-flex items-center rounded-full bg-muted/60 text-muted-foreground px-2.5 py-0.5 text-[10px] font-medium">
                            {ind}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Customer profile */}
              {customer && (
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <div className="h-1 w-1 rounded-full bg-emerald-500" />
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-500">
                      Company Profile
                    </span>
                    <div className="flex-1 h-px bg-border/40" />
                  </div>

                  <div className="rounded-xl border border-border/50 p-5 space-y-4">
                    <div className="flex items-center gap-3">
                      {customer.logoUrl ? (
                        <Avatar className="h-12 w-12 rounded-xl ring-1 ring-border/50">
                          <AvatarImage src={customer.logoUrl} alt={customer.companyName} className="object-cover" />
                          <AvatarFallback className="text-sm font-bold bg-muted text-muted-foreground rounded-xl">
                            {customer.companyName.substring(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                      ) : (
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10">
                          <Building className="h-6 w-6 text-emerald-500" />
                        </div>
                      )}
                      <div>
                        <p className="font-semibold text-foreground">{customer.companyName}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <Badge variant="outline" className="text-[10px] rounded-full">
                            {customer.industry}
                          </Badge>
                          <span className="text-[11px] text-muted-foreground">{customer.size}</span>
                        </div>
                      </div>
                    </div>

                    {customer.description && (
                      <p className="text-[13px] leading-relaxed text-muted-foreground">
                        {customer.description}
                      </p>
                    )}

                    {/* Contact */}
                    <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                      {customer.contactEmail && (
                        <span className="flex items-center gap-1">
                          <Mail className="h-3 w-3" /> {customer.contactEmail}
                        </span>
                      )}
                      {customer.contactPhone && (
                        <span className="flex items-center gap-1">
                          <Phone className="h-3 w-3" /> {customer.contactPhone}
                        </span>
                      )}
                      {customer.address && (
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" /> {customer.address}
                        </span>
                      )}
                      {customer.websiteUrl && (
                        <a href={customer.websiteUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-accent hover:underline">
                          <Globe className="h-3 w-3" /> Website
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* No profile */}
              {!firm && !customer && user.role !== "admin" && (
                <div className="rounded-xl border border-dashed border-border p-8 text-center">
                  <User className="mx-auto h-8 w-8 text-muted-foreground/40 mb-2" />
                  <p className="text-sm text-muted-foreground">
                    This user hasn&apos;t set up their {user.role === "audit_firm" ? "firm" : "company"} profile yet.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Account details — 2 cols */}
        <div className="lg:col-span-2 space-y-5">
          <div className="rounded-2xl border border-border/60 bg-card p-5">
            <h3 className="text-sm font-semibold text-foreground mb-3">Account Details</h3>
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Name</span>
                <span className="font-medium text-foreground">{user.name}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Email</span>
                <span className="text-foreground text-xs">{user.email}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Role</span>
                <Badge variant="outline" className={cn("text-[10px]", roleColors[user.role])}>
                  {roleLabels[user.role] ?? user.role}
                </Badge>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Joined</span>
                <span className="text-foreground">
                  {new Date(user.createdAt).toLocaleDateString("en-US", {
                    year: "numeric", month: "short", day: "numeric",
                  })}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">User ID</span>
                <span className="text-xs text-muted-foreground font-mono truncate max-w-35">
                  {user._id}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Clerk ID</span>
                <span className="text-xs text-muted-foreground font-mono truncate max-w-35">
                  {user.clerkId}
                </span>
              </div>
            </div>
          </div>

          {/* Profile status summary */}
          <div className="rounded-2xl border border-border/60 bg-card p-5">
            <h3 className="text-sm font-semibold text-foreground mb-3">Profile Status</h3>
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Firm Profile</span>
                {user.firm ? (
                  <span className="flex items-center gap-1 text-xs text-emerald-600 font-medium">
                    <Building className="h-3 w-3" />
                    {user.firm.name}
                  </span>
                ) : (
                  <span className="text-xs text-muted-foreground">None</span>
                )}
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Company Profile</span>
                {user.customer ? (
                  <span className="flex items-center gap-1 text-xs text-emerald-600 font-medium">
                    <Briefcase className="h-3 w-3" />
                    {user.customer.companyName}
                  </span>
                ) : (
                  <span className="text-xs text-muted-foreground">None</span>
                )}
              </div>
              {user.firm && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Firm Status</span>
                  <StatusBadge status={user.firm.approvalStatus} />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Delete confirm */}
      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete User</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete{" "}
              <strong className="text-foreground">{user.name}</strong>?
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90 rounded-xl"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function AdminUsersPage() {
  const users = useQuery(api.users.listAllUsers);
  const [filter, setFilter] = useState<RoleFilter>("all");
  const [selectedUser, setSelectedUser] = useState<UserWithProfiles | null>(null);

  const filteredUsers = users?.filter(
    (u) => filter === "all" || u.role === filter
  );

  const filterButtons: { label: string; value: RoleFilter }[] = [
    { label: "All", value: "all" },
    { label: "Admins", value: "admin" },
    { label: "Audit Firms", value: "audit_firm" },
    { label: "Customers", value: "customer" },
  ];

  if (selectedUser) {
    return (
      <UserDetailView
        user={selectedUser}
        onBack={() => setSelectedUser(null)}
      />
    );
  }

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          User Management
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage users, roles, and view associated profiles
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
            {users && btn.value !== "all" && (
              <span className="ml-1.5 opacity-70">
                ({users.filter((u) => u.role === btn.value).length})
              </span>
            )}
          </button>
        ))}
      </div>

      {users === undefined ? (
        <div className="rounded-2xl border border-border/60 bg-card overflow-hidden">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="px-6 py-4 border-b border-border/50 last:border-0">
              <div className="flex items-center gap-4">
                <Skeleton className="h-10 w-10 rounded-xl" />
                <div className="flex-1">
                  <Skeleton className="h-4 w-40 rounded mb-2" />
                  <Skeleton className="h-3 w-56 rounded" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : filteredUsers && filteredUsers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/50 p-16 text-center">
          <Users className="mx-auto h-10 w-10 text-muted-foreground/40 mb-3" />
          <p className="font-medium text-foreground mb-1">No users found</p>
          <p className="text-sm text-muted-foreground">
            No users match the selected filter.
          </p>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm text-muted-foreground">
              <span className="font-medium text-foreground">{filteredUsers?.length}</span>{" "}
              user{filteredUsers?.length !== 1 ? "s" : ""}
            </p>
          </div>
          <div className="rounded-2xl border border-border/60 bg-card overflow-hidden divide-y divide-border/50">
            {filteredUsers?.map((u) => (
              <UserListItem
                key={u._id}
                user={u as unknown as UserWithProfiles}
                onClick={() => setSelectedUser(u as unknown as UserWithProfiles)}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
