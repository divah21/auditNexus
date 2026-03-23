"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Briefcase, Plus, Trash2, Clock, DollarSign } from "lucide-react";
import type { Id } from "../../../convex/_generated/dataModel";

const INDUSTRIES = [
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

export default function FirmServicesPage() {
  const myServices = useQuery(api.services.listMyServices);
  const createService = useMutation(api.services.createService);
  const updateService = useMutation(api.services.updateService);
  const deleteService = useMutation(api.services.deleteService);

  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [industryCategory, setIndustryCategory] = useState("");
  const [pricingType, setPricingType] = useState<"fixed" | "range" | "custom">("fixed");
  const [priceMin, setPriceMin] = useState("");
  const [priceMax, setPriceMax] = useState("");
  const [duration, setDuration] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !industryCategory) return;

    setIsSubmitting(true);
    try {
      await createService({
        title: title.trim(),
        description: description.trim(),
        industryCategory,
        pricingType,
        priceMin: priceMin ? parseFloat(priceMin) : undefined,
        priceMax: priceMax ? parseFloat(priceMax) : undefined,
        duration: duration.trim() || undefined,
      });
      setTitle("");
      setDescription("");
      setIndustryCategory("");
      setPricingType("fixed");
      setPriceMin("");
      setPriceMax("");
      setDuration("");
      setOpen(false);
    } catch (error) {
      console.error("Failed to create service:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleActive = async (serviceId: Id<"services">, active: boolean) => {
    try {
      await updateService({ serviceId, active });
    } catch (error) {
      console.error("Failed to toggle:", error);
    }
  };

  const handleDelete = async (serviceId: Id<"services">) => {
    try {
      await deleteService({ serviceId });
      setConfirmDelete(null);
    } catch (error) {
      console.error("Failed to delete:", error);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            My Services
          </h1>
          <p className="mt-1 text-muted-foreground">
            Create and manage the audit services your firm offers.
          </p>
        </div>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="bg-accent text-accent-foreground hover:bg-accent/90">
              <Plus className="mr-2 h-4 w-4" />
              Add Service
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-2xl p-0 overflow-hidden">
            {/* Gradient header */}
            <div className="relative px-8 pt-8 pb-6 bg-linear-to-br from-accent/10 via-accent/5 to-transparent border-b border-border/40">
              <div className="absolute top-4 right-4 h-20 w-20 rounded-full bg-accent/5 blur-2xl" />
              <div className="relative">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/15 mb-4">
                  <Briefcase className="h-5 w-5 text-accent" />
                </div>
                <DialogHeader className="text-left space-y-1">
                  <DialogTitle className="text-xl font-bold">Create New Service</DialogTitle>
                  <DialogDescription className="text-sm">
                    Define an audit service to offer on the marketplace. Clients will see this when browsing.
                  </DialogDescription>
                </DialogHeader>
              </div>
            </div>

            <form onSubmit={handleCreate} className="px-8 py-6 space-y-6">
              {/* Service basics */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 mb-1">
                  <div className="h-1.5 w-1.5 rounded-full bg-accent" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Service Details</span>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="svcTitle" className="text-sm font-medium">Service Title <span className="text-destructive">*</span></Label>
                  <Input
                    id="svcTitle"
                    placeholder="e.g. Annual Financial Audit"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    className="h-11 rounded-xl"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="svcDesc" className="text-sm font-medium">Description <span className="text-destructive">*</span></Label>
                  <Textarea
                    id="svcDesc"
                    placeholder="Describe what this service includes, the process, deliverables, and who it's for..."
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                    className="rounded-xl resize-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label className="text-sm font-medium">Industry Category <span className="text-destructive">*</span></Label>
                  <Select value={industryCategory} onValueChange={setIndustryCategory}>
                    <SelectTrigger className="h-11 rounded-xl">
                      <SelectValue placeholder="Select the target industry" />
                    </SelectTrigger>
                    <SelectContent>
                      {INDUSTRIES.map((ind) => (
                        <SelectItem key={ind} value={ind}>
                          {ind}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Pricing section */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 mb-1">
                  <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Pricing & Timeline</span>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <Label className="text-sm font-medium">Pricing Model <span className="text-destructive">*</span></Label>
                    <Select
                      value={pricingType}
                      onValueChange={(v) => setPricingType(v as "fixed" | "range" | "custom")}
                    >
                      <SelectTrigger className="h-11 rounded-xl">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="fixed">
                          <span className="flex items-center gap-2">
                            <DollarSign className="h-3.5 w-3.5 text-muted-foreground" />
                            Fixed Price
                          </span>
                        </SelectItem>
                        <SelectItem value="range">
                          <span className="flex items-center gap-2">
                            <DollarSign className="h-3.5 w-3.5 text-muted-foreground" />
                            Price Range
                          </span>
                        </SelectItem>
                        <SelectItem value="custom">
                          <span className="flex items-center gap-2">
                            <DollarSign className="h-3.5 w-3.5 text-muted-foreground" />
                            Custom Quote
                          </span>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="duration" className="text-sm font-medium">
                      Estimated Duration <span className="text-muted-foreground font-normal">(optional)</span>
                    </Label>
                    <div className="relative">
                      <Clock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        id="duration"
                        placeholder="e.g. 2-4 weeks"
                        value={duration}
                        onChange={(e) => setDuration(e.target.value)}
                        className="h-11 rounded-xl pl-10"
                      />
                    </div>
                  </div>
                </div>

                {pricingType !== "custom" && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="priceMin" className="text-sm font-medium">
                        {pricingType === "fixed" ? "Price (USD)" : "Min Price (USD)"}
                      </Label>
                      <div className="relative">
                        <DollarSign className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                          id="priceMin"
                          type="number"
                          placeholder="e.g. 25,000"
                          value={priceMin}
                          onChange={(e) => setPriceMin(e.target.value)}
                          className="h-11 rounded-xl pl-10"
                        />
                      </div>
                    </div>
                    {pricingType === "range" && (
                      <div className="flex flex-col gap-1.5">
                        <Label htmlFor="priceMax" className="text-sm font-medium">Max Price (USD)</Label>
                        <div className="relative">
                          <DollarSign className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                          <Input
                            id="priceMax"
                            type="number"
                            placeholder="e.g. 75,000"
                            value={priceMax}
                            onChange={(e) => setPriceMax(e.target.value)}
                            className="h-11 rounded-xl pl-10"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {pricingType === "custom" && (
                  <div className="rounded-xl bg-muted/50 border border-border/40 px-4 py-3">
                    <p className="text-xs text-muted-foreground">
                      Clients will request a custom quote. You can negotiate pricing per engagement.
                    </p>
                  </div>
                )}
              </div>

              {/* Submit */}
              <div className="flex items-center justify-end gap-3 pt-2 border-t border-border/40">
                <Button
                  type="button"
                  variant="ghost"
                  className="rounded-xl"
                  onClick={() => setOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={
                    !title.trim() || !description.trim() || !industryCategory || isSubmitting
                  }
                  className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-xl h-11 px-6 shadow-sm"
                >
                  {isSubmitting ? "Creating..." : "Publish Service"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {myServices === undefined ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full rounded-xl" />
          ))}
        </div>
      ) : myServices.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card/50 p-16 text-center">
          <Briefcase className="mx-auto h-10 w-10 text-muted-foreground/40 mb-3" />
          <p className="text-muted-foreground">
            No services yet. Create your first service to get started.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {myServices.map((svc) => (
            <Card key={svc._id} className="transition-all hover:shadow-sm">
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-foreground">
                        {svc.title}
                      </h3>
                      <Badge
                        variant="outline"
                        className="text-[11px] bg-accent/10 text-accent border-accent/20"
                      >
                        {svc.industryCategory}
                      </Badge>
                      <Badge
                        variant={svc.active ? "default" : "secondary"}
                        className={
                          svc.active
                            ? "bg-success text-success-foreground text-[11px]"
                            : "text-[11px]"
                        }
                      >
                        {svc.active ? "Active" : "Inactive"}
                      </Badge>
                    </div>

                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {svc.description}
                    </p>

                    <div className="flex items-center gap-4 text-xs text-muted-foreground pt-1">
                      <span className="flex items-center gap-1">
                        <DollarSign className="h-3 w-3" />
                        {svc.pricingType === "fixed" && svc.priceMin
                          ? `$${svc.priceMin.toLocaleString()}`
                          : svc.pricingType === "range" && svc.priceMin && svc.priceMax
                            ? `$${svc.priceMin.toLocaleString()} - $${svc.priceMax.toLocaleString()}`
                            : "Custom Quote"}
                      </span>
                      {svc.duration && (
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {svc.duration}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">
                        {svc.active ? "Active" : "Inactive"}
                      </span>
                      <Switch
                        checked={svc.active}
                        onCheckedChange={(checked) =>
                          handleToggleActive(svc._id as Id<"services">, checked)
                        }
                      />
                    </div>

                    {confirmDelete === svc._id ? (
                      <div className="flex items-center gap-1">
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDelete(svc._id as Id<"services">)}
                        >
                          Confirm
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setConfirmDelete(null)}
                        >
                          Cancel
                        </Button>
                      </div>
                    ) : (
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 text-muted-foreground hover:text-destructive"
                        onClick={() => setConfirmDelete(svc._id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
