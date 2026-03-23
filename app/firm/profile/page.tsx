"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { FileUpload } from "@/components/file-upload";
import { CheckCircle, X, Globe } from "lucide-react";
import type { Id } from "../../../convex/_generated/dataModel";

const ALL_INDUSTRIES = [
  "Financial Services",
  "Healthcare",
  "Technology",
  "Manufacturing",
  "Mining",
  "Government",
  "Retail",
  "Education",
  "Non-Profit",
];

const ALL_SPECIALIZATIONS = [
  "Financial Audit",
  "Tax Audit",
  "Compliance Audit",
  "IT Audit",
  "Internal Audit",
  "Forensic Audit",
  "Performance Audit",
  "Environmental Audit",
  "Risk Assessment",
  "SOX Compliance",
];

export default function FirmProfilePage() {
  const myFirm = useQuery(api.auditFirms.getMyFirm);
  const createFirm = useMutation(api.auditFirms.createFirm);
  const updateFirm = useMutation(api.auditFirms.updateFirm);

  const [name, setName] = useState("");
  const [industries, setIndustries] = useState<string[]>([]);
  const [specializations, setSpecializations] = useState<string[]>([]);
  const [description, setDescription] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [address, setAddress] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [logoStorageId, setLogoStorageId] = useState<Id<"_storage"> | undefined>(undefined);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (myFirm) {
      setName(myFirm.name);
      setIndustries(myFirm.industries);
      setSpecializations(myFirm.specializations);
      setDescription(myFirm.description ?? "");
      setContactEmail(myFirm.contactEmail ?? "");
      setContactPhone(myFirm.contactPhone ?? "");
      setAddress(myFirm.address ?? "");
      setWebsiteUrl(myFirm.websiteUrl ?? "");
      setLogoStorageId(myFirm.logoStorageId ?? undefined);
    }
  }, [myFirm]);

  const toggleItem = (
    list: string[],
    setList: (v: string[]) => void,
    item: string
  ) => {
    if (list.includes(item)) {
      setList(list.filter((i) => i !== item));
    } else {
      setList([...list, item]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || industries.length === 0) return;

    setIsSubmitting(true);
    setSaved(false);
    try {
      if (myFirm) {
        await updateFirm({
          firmId: myFirm._id as Id<"auditFirms">,
          name: name.trim(),
          industries,
          specializations,
          description: description.trim() || undefined,
          contactEmail: contactEmail.trim() || undefined,
          contactPhone: contactPhone.trim() || undefined,
          address: address.trim() || undefined,
          websiteUrl: websiteUrl.trim() || undefined,
          logoStorageId: logoStorageId || undefined,
        });
      } else {
        await createFirm({
          name: name.trim(),
          industries,
          specializations,
          description: description.trim() || undefined,
          contactEmail: contactEmail.trim() || undefined,
          contactPhone: contactPhone.trim() || undefined,
          address: address.trim() || undefined,
          websiteUrl: websiteUrl.trim() || undefined,
          logoStorageId: logoStorageId || undefined,
        });
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      console.error("Failed to save firm:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (myFirm === undefined) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Firm Profile
        </h1>
        <p className="mt-1 text-muted-foreground">
          {myFirm
            ? "Update your firm details. Changes require re-approval if applicable."
            : "Register your firm to get listed on the AuditNexus marketplace."}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Branding */}
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-base">Branding</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-5 sm:flex-row sm:items-start sm:gap-8">
            <FileUpload
              variant="logo"
              accept="image/*"
              storageId={logoStorageId}
              onUpload={(id) => setLogoStorageId(id as Id<"_storage">)}
              onRemove={() => setLogoStorageId(undefined)}
            />
            <div className="flex flex-col gap-3 flex-1">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="firmName">Firm Name *</Label>
                <Input
                  id="firmName"
                  placeholder="e.g. Grant Thornton Botswana"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="firmWebsite">Website</Label>
                <div className="relative">
                  <Globe className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="firmWebsite"
                    type="url"
                    placeholder="https://www.yourfirm.co.bw"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    className="pl-9"
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Expertise */}
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-base">Expertise</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <Label>Industries Served *</Label>
              <p className="text-xs text-muted-foreground">Select at least one</p>
              <div className="flex flex-wrap gap-1.5">
                {ALL_INDUSTRIES.map((ind) => (
                  <Badge
                    key={ind}
                    variant={industries.includes(ind) ? "default" : "outline"}
                    className={
                      industries.includes(ind)
                        ? "bg-accent text-accent-foreground cursor-pointer hover:bg-accent/90"
                        : "cursor-pointer hover:border-accent/50"
                    }
                    onClick={() => toggleItem(industries, setIndustries, ind)}
                  >
                    {ind}
                    {industries.includes(ind) && <X className="ml-1 h-3 w-3" />}
                  </Badge>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Specializations</Label>
              <div className="flex flex-wrap gap-1.5">
                {ALL_SPECIALIZATIONS.map((spec) => (
                  <Badge
                    key={spec}
                    variant={specializations.includes(spec) ? "default" : "outline"}
                    className={
                      specializations.includes(spec)
                        ? "bg-accent text-accent-foreground cursor-pointer hover:bg-accent/90"
                        : "cursor-pointer hover:border-accent/50"
                    }
                    onClick={() =>
                      toggleItem(specializations, setSpecializations, spec)
                    }
                  >
                    {spec}
                    {specializations.includes(spec) && (
                      <X className="ml-1 h-3 w-3" />
                    )}
                  </Badge>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Describe your firm, its history, and expertise..."
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Contact Details */}
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-base">Contact Details</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="firmEmail">Email</Label>
                <Input
                  id="firmEmail"
                  type="email"
                  placeholder="info@firm.co.bw"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="firmPhone">Phone</Label>
                <Input
                  id="firmPhone"
                  type="tel"
                  placeholder="+267 XXX XXXX"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="firmAddress">Address</Label>
              <Input
                id="firmAddress"
                placeholder="Gaborone, Botswana"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Submit */}
        <div className="flex items-center gap-3">
          <Button
            type="submit"
            disabled={!name.trim() || industries.length === 0 || isSubmitting}
            className="bg-accent text-accent-foreground hover:bg-accent/90"
          >
            {isSubmitting
              ? "Saving..."
              : myFirm
                ? "Update Profile"
                : "Register Firm"}
          </Button>
          {saved && (
            <span className="flex items-center gap-1 text-sm text-success">
              <CheckCircle className="h-4 w-4" />
              Saved
            </span>
          )}
        </div>
      </form>
    </div>
  );
}
