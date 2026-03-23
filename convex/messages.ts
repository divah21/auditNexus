import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

export const listByRequest = query({
  args: { serviceRequestId: v.id("serviceRequests") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    // Verify user is part of this request
    const request = await ctx.db.get(args.serviceRequestId);
    if (!request) return [];

    if (
      request.customerUserId !== identity.subject &&
      request.auditFirmUserId !== identity.subject
    ) {
      throw new Error("Not authorized to view these messages");
    }

    return await ctx.db
      .query("messages")
      .withIndex("by_serviceRequestId", (q) =>
        q.eq("serviceRequestId", args.serviceRequestId)
      )
      .order("asc")
      .collect();
  },
});

export const sendMessage = mutation({
  args: {
    serviceRequestId: v.id("serviceRequests"),
    body: v.string(),
    attachmentStorageId: v.optional(v.id("_storage")),
    attachmentFileName: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();
    if (!user) throw new Error("User not found");

    const request = await ctx.db.get(args.serviceRequestId);
    if (!request) throw new Error("Request not found");

    if (
      request.customerUserId !== identity.subject &&
      request.auditFirmUserId !== identity.subject
    ) {
      throw new Error("Not authorized");
    }

    const senderRole: "audit_firm" | "customer" =
      request.auditFirmUserId === identity.subject ? "audit_firm" : "customer";

    return await ctx.db.insert("messages", {
      serviceRequestId: args.serviceRequestId,
      senderUserId: identity.subject,
      senderName: user.name,
      senderRole,
      body: args.body.trim(),
      attachmentStorageId: args.attachmentStorageId,
      attachmentFileName: args.attachmentFileName,
      createdAt: Date.now(),
    });
  },
});

export const getUnreadCount = query({
  args: { serviceRequestId: v.id("serviceRequests") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return 0;

    const messages = await ctx.db
      .query("messages")
      .withIndex("by_serviceRequestId", (q) =>
        q.eq("serviceRequestId", args.serviceRequestId)
      )
      .collect();

    // Count messages not from current user
    return messages.filter((m) => m.senderUserId !== identity.subject).length;
  },
});
