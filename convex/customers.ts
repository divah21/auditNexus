import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

export const getMyProfile = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    const customer = await ctx.db
      .query("customers")
      .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
      .unique();

    if (!customer) return null;

    let logoUrl: string | null = null;
    if (customer.logoStorageId) {
      logoUrl = await ctx.storage.getUrl(customer.logoStorageId);
    }

    return { ...customer, logoUrl: logoUrl ?? undefined };
  },
});

export const getCustomerById = query({
  args: { customerId: v.id("customers") },
  handler: async (ctx, args) => {
    const customer = await ctx.db.get(args.customerId);
    if (!customer) return null;

    let logoUrl: string | null = null;
    if (customer.logoStorageId) {
      logoUrl = await ctx.storage.getUrl(customer.logoStorageId);
    }

    return { ...customer, logoUrl: logoUrl ?? undefined };
  },
});

export const createProfile = mutation({
  args: {
    companyName: v.string(),
    industry: v.string(),
    size: v.string(),
    description: v.optional(v.string()),
    address: v.optional(v.string()),
    contactEmail: v.optional(v.string()),
    contactPhone: v.optional(v.string()),
    websiteUrl: v.optional(v.string()),
    logoStorageId: v.optional(v.id("_storage")),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const existing = await ctx.db
      .query("customers")
      .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
      .unique();

    if (existing) throw new Error("Profile already exists");

    // Ensure user exists
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) {
      await ctx.db.insert("users", {
        clerkId: identity.subject,
        name: identity.name ?? identity.email ?? "Unknown",
        email: identity.email ?? "",
        role: "customer",
        createdAt: Date.now(),
      });
    }

    return await ctx.db.insert("customers", {
      userId: identity.subject,
      companyName: args.companyName,
      industry: args.industry,
      size: args.size,
      description: args.description,
      address: args.address,
      contactEmail: args.contactEmail,
      contactPhone: args.contactPhone,
      websiteUrl: args.websiteUrl,
      logoStorageId: args.logoStorageId,
      createdAt: Date.now(),
    });
  },
});

export const updateProfile = mutation({
  args: {
    customerId: v.id("customers"),
    companyName: v.optional(v.string()),
    industry: v.optional(v.string()),
    size: v.optional(v.string()),
    description: v.optional(v.string()),
    address: v.optional(v.string()),
    contactEmail: v.optional(v.string()),
    contactPhone: v.optional(v.string()),
    websiteUrl: v.optional(v.string()),
    logoStorageId: v.optional(v.id("_storage")),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const customer = await ctx.db.get(args.customerId);
    if (!customer || customer.userId !== identity.subject) {
      throw new Error("Not authorized");
    }

    const updates: Record<string, unknown> = {};
    if (args.companyName !== undefined) updates.companyName = args.companyName;
    if (args.industry !== undefined) updates.industry = args.industry;
    if (args.size !== undefined) updates.size = args.size;
    if (args.description !== undefined) updates.description = args.description;
    if (args.address !== undefined) updates.address = args.address;
    if (args.contactEmail !== undefined) updates.contactEmail = args.contactEmail;
    if (args.contactPhone !== undefined) updates.contactPhone = args.contactPhone;
    if (args.websiteUrl !== undefined) updates.websiteUrl = args.websiteUrl;
    if (args.logoStorageId !== undefined) updates.logoStorageId = args.logoStorageId;

    await ctx.db.patch(args.customerId, updates);
  },
});
