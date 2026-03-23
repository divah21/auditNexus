import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

export const getMyFirm = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    return await ctx.db
      .query("auditFirms")
      .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
      .unique();
  },
});

export const getFirmById = query({
  args: { firmId: v.id("auditFirms") },
  handler: async (ctx, args) => {
    const firm = await ctx.db.get(args.firmId);
    if (!firm) return null;

    let logoUrl: string | undefined;
    if (firm.logoStorageId) {
      logoUrl = (await ctx.storage.getUrl(firm.logoStorageId)) ?? undefined;
    }

    const services = await ctx.db
      .query("services")
      .withIndex("by_auditFirmId", (q) => q.eq("auditFirmId", args.firmId))
      .collect();

    const activeServices = services.filter((s) => s.active);

    return { ...firm, logoUrl, services: activeServices };
  },
});

export const listApprovedFirms = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("auditFirms")
      .withIndex("by_approvalStatus", (q) => q.eq("approvalStatus", "approved"))
      .collect();
  },
});

export const listAllFirms = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user || user.role !== "admin") throw new Error("Admin only");

    const firms = await ctx.db.query("auditFirms").order("desc").collect();

    const enriched = await Promise.all(
      firms.map(async (firm) => {
        // Get logo URL
        let logoUrl: string | undefined;
        if (firm.logoStorageId) {
          logoUrl = (await ctx.storage.getUrl(firm.logoStorageId)) ?? undefined;
        }

        // Get associated user
        const associatedUser = await ctx.db
          .query("users")
          .withIndex("by_clerkId", (q) => q.eq("clerkId", firm.userId))
          .unique();

        // Get services count
        const services = await ctx.db
          .query("services")
          .withIndex("by_auditFirmId", (q) => q.eq("auditFirmId", firm._id))
          .collect();

        // Get requests count
        const requests = await ctx.db
          .query("serviceRequests")
          .withIndex("by_auditFirmId", (q) => q.eq("auditFirmId", firm._id))
          .collect();

        return {
          ...firm,
          logoUrl,
          associatedUser: associatedUser
            ? { _id: associatedUser._id, name: associatedUser.name, email: associatedUser.email, role: associatedUser.role, createdAt: associatedUser.createdAt }
            : null,
          servicesCount: services.length,
          activeServicesCount: services.filter((s) => s.active).length,
          requestsCount: requests.length,
          completedRequestsCount: requests.filter((r) => r.status === "completed").length,
        };
      })
    );

    return enriched;
  },
});

export const listPendingFirms = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user || user.role !== "admin") throw new Error("Admin only");

    return await ctx.db
      .query("auditFirms")
      .withIndex("by_approvalStatus", (q) => q.eq("approvalStatus", "pending"))
      .collect();
  },
});

export const createFirm = mutation({
  args: {
    name: v.string(),
    industries: v.array(v.string()),
    specializations: v.array(v.string()),
    description: v.optional(v.string()),
    contactEmail: v.optional(v.string()),
    contactPhone: v.optional(v.string()),
    address: v.optional(v.string()),
    websiteUrl: v.optional(v.string()),
    logoStorageId: v.optional(v.id("_storage")),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const existing = await ctx.db
      .query("auditFirms")
      .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
      .unique();

    if (existing) throw new Error("You already have a registered firm");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) {
      await ctx.db.insert("users", {
        clerkId: identity.subject,
        name: identity.name ?? identity.email ?? "Unknown",
        email: identity.email ?? "",
        role: "audit_firm",
        createdAt: Date.now(),
      });
    }

    let logoUrl: string | undefined;
    if (args.logoStorageId) {
      logoUrl = (await ctx.storage.getUrl(args.logoStorageId)) ?? undefined;
    }

    return await ctx.db.insert("auditFirms", {
      userId: identity.subject,
      name: args.name,
      industries: args.industries,
      specializations: args.specializations,
      description: args.description,
      contactEmail: args.contactEmail,
      contactPhone: args.contactPhone,
      address: args.address,
      websiteUrl: args.websiteUrl,
      logoStorageId: args.logoStorageId,
      logo: logoUrl,
      approvalStatus: "pending",
      rating: 0,
      reviewCount: 0,
      createdAt: Date.now(),
    });
  },
});

export const updateFirm = mutation({
  args: {
    firmId: v.id("auditFirms"),
    name: v.optional(v.string()),
    industries: v.optional(v.array(v.string())),
    specializations: v.optional(v.array(v.string())),
    description: v.optional(v.string()),
    contactEmail: v.optional(v.string()),
    contactPhone: v.optional(v.string()),
    address: v.optional(v.string()),
    websiteUrl: v.optional(v.string()),
    logoStorageId: v.optional(v.id("_storage")),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const firm = await ctx.db.get(args.firmId);
    if (!firm || firm.userId !== identity.subject) {
      throw new Error("Not authorized");
    }

    const updates: Record<string, unknown> = {};
    if (args.name !== undefined) updates.name = args.name;
    if (args.industries !== undefined) updates.industries = args.industries;
    if (args.specializations !== undefined) updates.specializations = args.specializations;
    if (args.description !== undefined) updates.description = args.description;
    if (args.contactEmail !== undefined) updates.contactEmail = args.contactEmail;
    if (args.contactPhone !== undefined) updates.contactPhone = args.contactPhone;
    if (args.address !== undefined) updates.address = args.address;
    if (args.websiteUrl !== undefined) updates.websiteUrl = args.websiteUrl;
    if (args.logoStorageId !== undefined) {
      updates.logoStorageId = args.logoStorageId;
      const url = await ctx.storage.getUrl(args.logoStorageId);
      updates.logo = url ?? undefined;
    }

    await ctx.db.patch(args.firmId, updates);
  },
});

export const updateApprovalStatus = mutation({
  args: {
    firmId: v.id("auditFirms"),
    status: v.union(
      v.literal("approved"),
      v.literal("rejected"),
      v.literal("suspended")
    ),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user || user.role !== "admin") {
      throw new Error("Only admin can change approval status");
    }

    await ctx.db.patch(args.firmId, { approvalStatus: args.status });
  },
});
