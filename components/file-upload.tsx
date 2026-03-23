"use client";

import { useState, useRef } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Upload, X, Loader2, ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Id } from "../convex/_generated/dataModel";

interface FileUploadProps {
  onUpload: (storageId: string) => void;
  onRemove?: () => void;
  storageId?: Id<"_storage">;
  accept?: string;
  label?: string;
  variant?: "logo" | "file";
}

export function FileUpload({
  onUpload,
  onRemove,
  storageId,
  accept = "image/*",
  label = "Upload Logo",
  variant = "logo",
}: FileUploadProps) {
  const generateUploadUrl = useMutation(api.files.generateUploadUrl);
  const existingUrl = useQuery(
    api.files.getFileUrl,
    storageId ? { storageId } : "skip"
  );
  const [uploading, setUploading] = useState(false);
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [removed, setRemoved] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const preview = removed ? null : (localPreview ?? existingUrl ?? null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Show instant local preview for images
    if (file.type.startsWith("image/")) {
      const url = URL.createObjectURL(file);
      setLocalPreview(url);
    }

    setRemoved(false);
    setUploading(true);
    try {
      const uploadUrl = await generateUploadUrl();
      const result = await fetch(uploadUrl, {
        method: "POST",
        headers: { "Content-Type": file.type },
        body: file,
      });
      const { storageId: newId } = await result.json();
      onUpload(newId);
    } catch (err) {
      console.error("Upload failed:", err);
      setLocalPreview(null);
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = () => {
    setLocalPreview(null);
    setRemoved(true);
    if (fileInputRef.current) fileInputRef.current.value = "";
    onRemove?.();
  };

  if (variant === "logo") {
    return (
      <div className="flex flex-col gap-3">
        <div
          className={cn(
            "relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-border bg-muted/30 transition-colors",
            !uploading && "cursor-pointer hover:border-accent/50 hover:bg-muted/50"
          )}
          onClick={() => !uploading && fileInputRef.current?.click()}
        >
          {uploading ? (
            <Loader2 className="h-6 w-6 animate-spin text-accent" />
          ) : preview ? (
            <>
              <img
                src={preview}
                alt="Logo preview"
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemove();
                }}
                className="absolute -right-1 -top-1 rounded-full bg-destructive p-1 text-white shadow-sm hover:bg-destructive/90"
              >
                <X className="h-3 w-3" />
              </button>
            </>
          ) : (
            <div className="flex flex-col items-center gap-1">
              <ImageIcon className="h-6 w-6 text-muted-foreground/50" />
              <span className="text-[10px] text-muted-foreground">
                {label}
              </span>
            </div>
          )}
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          className="hidden"
          onChange={handleUpload}
        />
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={handleUpload}
      />
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={uploading}
        onClick={() => fileInputRef.current?.click()}
      >
        {uploading ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Upload className="mr-2 h-4 w-4" />
        )}
        {uploading ? "Uploading..." : label}
      </Button>
    </div>
  );
}
