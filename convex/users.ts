import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

export const getCurrentUser = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();

    return user;
  },
});

export const ensureUser = mutation({
  args: {
    role: v.union(v.literal("admin"), v.literal("audit_firm"), v.literal("customer")),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const existing = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (existing) return existing._id;

    return await ctx.db.insert("users", {
      clerkId: identity.subject,
      name: identity.name ?? identity.email ?? "Unknown",
      email: identity.email ?? "",
      role: args.role,
      createdAt: Date.now(),
    });
  },
});

export const listAllUsers = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const currentUser = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!currentUser || currentUser.role !== "admin") {
      throw new Error("Only admins can list all users");
    }

    const users = await ctx.db.query("users").collect();

    const enriched = await Promise.all(
      users.map(async (user) => {
        // Get associated firm (if audit_firm role)
        const firm = await ctx.db
          .query("auditFirms")
          .withIndex("by_userId", (q) => q.eq("userId", user.clerkId))
          .unique();

        let firmLogoUrl: string | undefined;
        if (firm?.logoStorageId) {
          firmLogoUrl = (await ctx.storage.getUrl(firm.logoStorageId)) ?? undefined;
        }

        // Get associated customer profile (if customer role)
        const customer = await ctx.db
          .query("customers")
          .withIndex("by_userId", (q) => q.eq("userId", user.clerkId))
          .unique();

        let customerLogoUrl: string | undefined;
        if (customer?.logoStorageId) {
          customerLogoUrl = (await ctx.storage.getUrl(customer.logoStorageId)) ?? undefined;
        }

        return {
          ...user,
          firm: firm ? { ...firm, logoUrl: firmLogoUrl } : null,
          customer: customer ? { ...customer, logoUrl: customerLogoUrl } : null,
        };
      })
    );

    return enriched;
  },
});

export const updateUserRole = mutation({
  args: {
    userId: v.id("users"),
    role: v.union(v.literal("admin"), v.literal("audit_firm"), v.literal("customer")),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const currentUser = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!currentUser || currentUser.role !== "admin") {
      throw new Error("Only admins can update user roles");
    }

    await ctx.db.patch(args.userId, { role: args.role });
  },
});

export const deleteUser = mutation({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const currentUser = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!currentUser || currentUser.role !== "admin") {
      throw new Error("Only admins can delete users");
    }

    const targetUser = await ctx.db.get(args.userId);
    if (targetUser?.clerkId === identity.subject) {
      throw new Error("Cannot delete your own account");
    }

    await ctx.db.delete(args.userId);
  },
});

export const updateProfile = mutation({
  args: { name: v.string() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) throw new Error("User not found");

    await ctx.db.patch(user._id, { name: args.name.trim() });
  },
});
