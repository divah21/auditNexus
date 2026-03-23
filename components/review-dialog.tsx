"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { StarRating } from "@/components/star-rating";
import type { Id } from "../convex/_generated/dataModel";
import { toast } from "sonner";

interface ReviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  serviceRequestId: Id<"serviceRequests">;
  serviceName: string;
  firmName: string;
}

export function ReviewDialog({
  open,
  onOpenChange,
  serviceRequestId,
  serviceName,
  firmName,
}: ReviewDialogProps) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const createReview = useMutation(api.reviews.createReview);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) return;

    setSubmitting(true);
    try {
      await createReview({
        serviceRequestId,
        rating,
        comment: comment.trim() || undefined,
      });
      toast.success("Review submitted! Thank you for your feedback.");
      onOpenChange(false);
      setRating(0);
      setComment("");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to submit review"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Rate Your Experience</DialogTitle>
          <DialogDescription>
            Review &quot;{serviceName}&quot; by {firmName}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 pt-2">
          <div className="flex flex-col gap-2">
            <Label>Rating *</Label>
            <StarRating value={rating} onChange={setRating} size="lg" />
            {rating === 0 && (
              <p className="text-xs text-muted-foreground">
                Click a star to rate
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="reviewComment">
              Comment{" "}
              <span className="text-muted-foreground">(optional)</span>
            </Label>
            <Textarea
              id="reviewComment"
              placeholder="Share your experience with this audit firm..."
              rows={4}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
          </div>

          <Button
            type="submit"
            disabled={rating === 0 || submitting}
            className="bg-accent text-accent-foreground hover:bg-accent/90"
          >
            {submitting ? "Submitting..." : "Submit Review"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
