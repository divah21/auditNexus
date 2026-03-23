import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

export const listByCustomer = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    const requests = await ctx.db
      .query("serviceRequests")
      .withIndex("by_customerUserId", (q) => q.eq("customerUserId", identity.subject))
      .order("desc")
      .collect();

    const enriched = await Promise.all(
      requests.map(async (req) => {
        const service = await ctx.db.get(req.serviceId);
        const firm = await ctx.db.get(req.auditFirmId);
        let firmLogoUrl: string | null = null;
        if (firm?.logoStorageId) {
          firmLogoUrl = await ctx.storage.getUrl(firm.logoStorageId);
        }
        return {
          ...req,
          service,
          firm: firm ? { ...firm, logoUrl: firmLogoUrl ?? undefined } : null,
        };
      })
    );

    return enriched;
  },
});

export const listByFirm = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    const requests = await ctx.db
      .query("serviceRequests")
      .withIndex("by_auditFirmUserId", (q) => q.eq("auditFirmUserId", identity.subject))
      .order("desc")
      .collect();

    const enriched = await Promise.all(
      requests.map(async (req) => {
        const service = await ctx.db.get(req.serviceId);
        const customer = await ctx.db.get(req.customerId);
        let customerLogoUrl: string | undefined;
        if (customer?.logoStorageId) {
          customerLogoUrl = (await ctx.storage.getUrl(customer.logoStorageId)) ?? undefined;
        }
        return {
          ...req,
          service,
          customer: customer ? { ...customer, logoUrl: customerLogoUrl } : null,
        };
      })
    );

    return enriched;
  },
});

export const listAll = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user || user.role !== "admin") throw new Error("Admin only");

    const requests = await ctx.db
      .query("serviceRequests")
      .withIndex("by_createdAt")
      .order("desc")
      .collect();

    const enriched = await Promise.all(
      requests.map(async (req) => {
        const service = await ctx.db.get(req.serviceId);
        const firm = await ctx.db.get(req.auditFirmId);
        const customer = await ctx.db.get(req.customerId);
        let firmLogoUrl: string | null = null;
        if (firm?.logoStorageId) {
          firmLogoUrl = await ctx.storage.getUrl(firm.logoStorageId);
        }
        return {
          ...req,
          service,
          firm: firm ? { ...firm, logoUrl: firmLogoUrl ?? undefined } : null,
          customer,
        };
      })
    );

    return enriched;
  },
});

export const createRequest = mutation({
  args: {
    serviceId: v.id("services"),
    projectDescription: v.optional(v.string()),
    budget: v.optional(v.number()),
    deadline: v.optional(v.string()),
    message: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user || user.role !== "customer") {
      throw new Error("Only customers can create requests");
    }

    const customer = await ctx.db
      .query("customers")
      .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
      .unique();

    if (!customer) throw new Error("Create a company profile first");

    const service = await ctx.db.get(args.serviceId);
    if (!service) throw new Error("Service not found");

    const firm = await ctx.db.get(service.auditFirmId);
    if (!firm || firm.approvalStatus !== "approved") {
      throw new Error("This firm is not available");
    }

    return await ctx.db.insert("serviceRequests", {
      serviceId: args.serviceId,
      auditFirmId: service.auditFirmId,
      customerId: customer._id,
      customerUserId: identity.subject,
      auditFirmUserId: firm.userId,
      proposedPrice: args.budget,
      status: "pending",
      message: args.message,
      projectDescription: args.projectDescription,
      budget: args.budget,
      deadline: args.deadline,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
  },
});

export const respondToRequest = mutation({
  args: {
    requestId: v.id("serviceRequests"),
    action: v.union(
      v.literal("accept"),
      v.literal("reject"),
      v.literal("counter")
    ),
    counterPrice: v.optional(v.number()),
    message: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const request = await ctx.db.get(args.requestId);
    if (!request) throw new Error("Request not found");

    if (request.auditFirmUserId !== identity.subject) {
      throw new Error("Only the firm can respond to this request");
    }

    if (request.status !== "pending") {
      throw new Error("Can only respond to pending requests");
    }

    const updates: Record<string, unknown> = { updatedAt: Date.now() };

    if (args.action === "accept") {
      updates.status = "accepted";
    } else if (args.action === "reject") {
      updates.status = "rejected";
    } else if (args.action === "counter") {
      updates.status = "countered";
      updates.counterPrice = args.counterPrice;
    }

    if (args.message) updates.message = args.message;

    await ctx.db.patch(args.requestId, updates);
  },
});

export const respondToCounter = mutation({
  args: {
    requestId: v.id("serviceRequests"),
    action: v.union(v.literal("accept"), v.literal("reject")),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const request = await ctx.db.get(args.requestId);
    if (!request) throw new Error("Request not found");

    if (request.customerUserId !== identity.subject) {
      throw new Error("Only the customer can respond to a counter");
    }

    if (request.status !== "countered") {
      throw new Error("Can only respond to countered requests");
    }

    const updates: Record<string, unknown> = { updatedAt: Date.now() };

    if (args.action === "accept") {
      updates.status = "accepted";
      updates.proposedPrice = request.counterPrice;
    } else {
      updates.status = "rejected";
    }

    await ctx.db.patch(args.requestId, updates);
  },
});

export const updateStatus = mutation({
  args: {
    requestId: v.id("serviceRequests"),
    status: v.union(v.literal("in_progress"), v.literal("completed")),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const request = await ctx.db.get(args.requestId);
    if (!request) throw new Error("Request not found");

    if (request.auditFirmUserId !== identity.subject) {
      throw new Error("Only the firm can update status");
    }

    await ctx.db.patch(args.requestId, {
      status: args.status,
      updatedAt: Date.now(),
    });
  },
});

export const getStats = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user || user.role !== "admin") throw new Error("Admin only");

    const allRequests = await ctx.db.query("serviceRequests").collect();
    const allFirms = await ctx.db.query("auditFirms").collect();
    const allUsers = await ctx.db.query("users").collect();
    const allServices = await ctx.db.query("services").collect();

    const pendingFirms = allFirms.filter((f) => f.approvalStatus === "pending").length;
    const approvedFirms = allFirms.filter((f) => f.approvalStatus === "approved").length;
    const activeRequests = allRequests.filter(
      (r) => r.status === "pending" || r.status === "accepted" || r.status === "in_progress" || r.status === "countered"
    ).length;
    const completedAudits = allRequests.filter((r) => r.status === "completed").length;

    const statusCounts: Record<string, number> = {};
    for (const req of allRequests) {
      statusCounts[req.status] = (statusCounts[req.status] || 0) + 1;
    }

    return {
      totalUsers: allUsers.length,
      totalFirms: allFirms.length,
      pendingFirms,
      approvedFirms,
      totalServices: allServices.length,
      activeRequests,
      completedAudits,
      totalRequests: allRequests.length,
      statusCounts,
    };
  },
});
