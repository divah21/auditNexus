import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

export const listByFirm = query({
  args: { auditFirmId: v.id("auditFirms") },
  handler: async (ctx, args) => {
    const reviews = await ctx.db
      .query("reviews")
      .withIndex("by_auditFirmId", (q) => q.eq("auditFirmId", args.auditFirmId))
      .order("desc")
      .collect();

    const enriched = await Promise.all(
      reviews.map(async (review) => {
        const customer = await ctx.db.get(review.customerId);
        return {
          ...review,
          customerName: customer?.companyName ?? "Anonymous",
        };
      })
    );

    return enriched;
  },
});

export const getByServiceRequest = query({
  args: { serviceRequestId: v.id("serviceRequests") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("reviews")
      .withIndex("by_serviceRequestId", (q) =>
        q.eq("serviceRequestId", args.serviceRequestId)
      )
      .unique();
  },
});

export const createReview = mutation({
  args: {
    serviceRequestId: v.id("serviceRequests"),
    rating: v.number(),
    comment: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();
    if (!user || user.role !== "customer") {
      throw new Error("Only customers can leave reviews");
    }

    const customer = await ctx.db
      .query("customers")
      .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
      .unique();
    if (!customer) throw new Error("Customer profile not found");

    const request = await ctx.db.get(args.serviceRequestId);
    if (!request) throw new Error("Service request not found");
    if (request.customerUserId !== identity.subject) {
      throw new Error("Not your request");
    }
    if (request.status !== "completed") {
      throw new Error("Can only review completed engagements");
    }

    // Prevent duplicate reviews
    const existingReview = await ctx.db
      .query("reviews")
      .withIndex("by_serviceRequestId", (q) =>
        q.eq("serviceRequestId", args.serviceRequestId)
      )
      .unique();
    if (existingReview) throw new Error("You already reviewed this engagement");

    if (args.rating < 1 || args.rating > 5) {
      throw new Error("Rating must be between 1 and 5");
    }

    const reviewId = await ctx.db.insert("reviews", {
      auditFirmId: request.auditFirmId,
      customerId: customer._id,
      customerUserId: identity.subject,
      serviceRequestId: args.serviceRequestId,
      rating: args.rating,
      comment: args.comment,
      createdAt: Date.now(),
    });

    // Recalculate firm rating
    const allReviews = await ctx.db
      .query("reviews")
      .withIndex("by_auditFirmId", (q) =>
        q.eq("auditFirmId", request.auditFirmId)
      )
      .collect();

    const totalRating = allReviews.reduce((sum, r) => sum + r.rating, 0);
    const avgRating = allReviews.length > 0 ? totalRating / allReviews.length : 0;

    await ctx.db.patch(request.auditFirmId, {
      rating: Math.round(avgRating * 10) / 10,
      reviewCount: allReviews.length,
    });

    return reviewId;
  },
});
