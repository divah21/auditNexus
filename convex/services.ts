import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

export const listByFirm = query({
  args: { auditFirmId: v.id("auditFirms") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("services")
      .withIndex("by_auditFirmId", (q) => q.eq("auditFirmId", args.auditFirmId))
      .collect();
  },
});

export const listMyServices = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    const firm = await ctx.db
      .query("auditFirms")
      .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
      .unique();

    if (!firm) return [];

    return await ctx.db
      .query("services")
      .withIndex("by_auditFirmId", (q) => q.eq("auditFirmId", firm._id))
      .collect();
  },
});

export const listPublicServices = query({
  args: {
    industry: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const approvedFirms = await ctx.db
      .query("auditFirms")
      .withIndex("by_approvalStatus", (q) => q.eq("approvalStatus", "approved"))
      .collect();

    const firmIds = new Set(approvedFirms.map((f) => f._id));
    const firmMap = new Map(approvedFirms.map((f) => [f._id, f]));

    let allServices = await ctx.db
      .query("services")
      .withIndex("by_createdAt")
      .order("desc")
      .collect();

    allServices = allServices.filter(
      (s) => s.active && firmIds.has(s.auditFirmId)
    );

    if (args.industry) {
      allServices = allServices.filter(
        (s) => s.industryCategory === args.industry
      );
    }

    // Get all service requests to count proposals per service
    const allRequests = await ctx.db.query("serviceRequests").collect();
    const proposalCounts = new Map<string, number>();
    for (const req of allRequests) {
      const id = req.serviceId as string;
      proposalCounts.set(id, (proposalCounts.get(id) ?? 0) + 1);
    }

    const results = await Promise.all(
      allServices.map(async (s) => {
        const firm = firmMap.get(s.auditFirmId) ?? null;
        let logoUrl: string | null = null;
        if (firm?.logoStorageId) {
          logoUrl = await ctx.storage.getUrl(firm.logoStorageId);
        }
        return {
          ...s,
          proposalCount: proposalCounts.get(s._id as string) ?? 0,
          firm: firm
            ? { ...firm, logoUrl: logoUrl ?? undefined }
            : null,
        };
      })
    );
    return results;
  },
});

export const getService = query({
  args: { serviceId: v.id("services") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.serviceId);
  },
});

export const createService = mutation({
  args: {
    title: v.string(),
    description: v.string(),
    industryCategory: v.string(),
    pricingType: v.union(v.literal("fixed"), v.literal("range"), v.literal("custom")),
    priceMin: v.optional(v.number()),
    priceMax: v.optional(v.number()),
    duration: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const firm = await ctx.db
      .query("auditFirms")
      .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
      .unique();

    if (!firm) throw new Error("You must register a firm first");

    return await ctx.db.insert("services", {
      auditFirmId: firm._id,
      title: args.title,
      description: args.description,
      industryCategory: args.industryCategory,
      pricingType: args.pricingType,
      priceMin: args.priceMin,
      priceMax: args.priceMax,
      duration: args.duration,
      active: true,
      createdAt: Date.now(),
    });
  },
});

export const updateService = mutation({
  args: {
    serviceId: v.id("services"),
    title: v.optional(v.string()),
    description: v.optional(v.string()),
    industryCategory: v.optional(v.string()),
    pricingType: v.optional(
      v.union(v.literal("fixed"), v.literal("range"), v.literal("custom"))
    ),
    priceMin: v.optional(v.number()),
    priceMax: v.optional(v.number()),
    duration: v.optional(v.string()),
    active: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const service = await ctx.db.get(args.serviceId);
    if (!service) throw new Error("Service not found");

    const firm = await ctx.db.get(service.auditFirmId);
    if (!firm || firm.userId !== identity.subject) {
      throw new Error("Not authorized");
    }

    const updates: Record<string, unknown> = {};
    if (args.title !== undefined) updates.title = args.title;
    if (args.description !== undefined) updates.description = args.description;
    if (args.industryCategory !== undefined) updates.industryCategory = args.industryCategory;
    if (args.pricingType !== undefined) updates.pricingType = args.pricingType;
    if (args.priceMin !== undefined) updates.priceMin = args.priceMin;
    if (args.priceMax !== undefined) updates.priceMax = args.priceMax;
    if (args.duration !== undefined) updates.duration = args.duration;
    if (args.active !== undefined) updates.active = args.active;

    await ctx.db.patch(args.serviceId, updates);
  },
});

export const deleteService = mutation({
  args: { serviceId: v.id("services") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const service = await ctx.db.get(args.serviceId);
    if (!service) throw new Error("Service not found");

    const firm = await ctx.db.get(service.auditFirmId);
    if (!firm || firm.userId !== identity.subject) {
      throw new Error("Not authorized");
    }

    await ctx.db.delete(args.serviceId);
  },
});
