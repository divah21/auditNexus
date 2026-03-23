import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    clerkId: v.string(),
    name: v.string(),
    email: v.string(),
    role: v.union(v.literal("admin"), v.literal("audit_firm"), v.literal("customer")),
    createdAt: v.number(),
  }).index("by_clerkId", ["clerkId"]),

  auditFirms: defineTable({
    userId: v.string(),
    name: v.string(),
    logo: v.optional(v.string()),
    logoStorageId: v.optional(v.id("_storage")),
    websiteUrl: v.optional(v.string()),
    industries: v.array(v.string()),
    specializations: v.array(v.string()),
    approvalStatus: v.union(
      v.literal("pending"),
      v.literal("approved"),
      v.literal("rejected"),
      v.literal("suspended")
    ),
    rating: v.number(),
    reviewCount: v.number(),
    description: v.optional(v.string()),
    contactEmail: v.optional(v.string()),
    contactPhone: v.optional(v.string()),
    address: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_userId", ["userId"])
    .index("by_approvalStatus", ["approvalStatus"])
    .index("by_createdAt", ["createdAt"]),

  services: defineTable({
    auditFirmId: v.id("auditFirms"),
    title: v.string(),
    description: v.string(),
    industryCategory: v.string(),
    pricingType: v.union(
      v.literal("fixed"),
      v.literal("range"),
      v.literal("custom")
    ),
    priceMin: v.optional(v.number()),
    priceMax: v.optional(v.number()),
    duration: v.optional(v.string()),
    active: v.boolean(),
    createdAt: v.number(),
  })
    .index("by_auditFirmId", ["auditFirmId"])
    .index("by_industryCategory", ["industryCategory"])
    .index("by_active", ["active"])
    .index("by_createdAt", ["createdAt"]),

  customers: defineTable({
    userId: v.string(),
    companyName: v.string(),
    industry: v.string(),
    size: v.string(),
    description: v.optional(v.string()),
    address: v.optional(v.string()),
    contactEmail: v.optional(v.string()),
    contactPhone: v.optional(v.string()),
    websiteUrl: v.optional(v.string()),
    logoStorageId: v.optional(v.id("_storage")),
    createdAt: v.number(),
  })
    .index("by_userId", ["userId"])
    .index("by_createdAt", ["createdAt"]),

  serviceRequests: defineTable({
    serviceId: v.id("services"),
    auditFirmId: v.id("auditFirms"),
    customerId: v.id("customers"),
    customerUserId: v.string(),
    auditFirmUserId: v.string(),
    proposedPrice: v.optional(v.number()),
    counterPrice: v.optional(v.number()),
    status: v.union(
      v.literal("pending"),
      v.literal("accepted"),
      v.literal("rejected"),
      v.literal("countered"),
      v.literal("in_progress"),
      v.literal("completed")
    ),
    message: v.optional(v.string()),
    projectDescription: v.optional(v.string()),
    budget: v.optional(v.number()),
    deadline: v.optional(v.string()),
    attachments: v.optional(v.array(v.object({
      storageId: v.id("_storage"),
      fileName: v.string(),
      fileType: v.string(),
    }))),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_customerId", ["customerId"])
    .index("by_auditFirmId", ["auditFirmId"])
    .index("by_status", ["status"])
    .index("by_customerUserId", ["customerUserId"])
    .index("by_auditFirmUserId", ["auditFirmUserId"])
    .index("by_createdAt", ["createdAt"]),

  reviews: defineTable({
    auditFirmId: v.id("auditFirms"),
    customerId: v.id("customers"),
    customerUserId: v.string(),
    serviceRequestId: v.id("serviceRequests"),
    rating: v.number(),
    comment: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_auditFirmId", ["auditFirmId"])
    .index("by_customerId", ["customerId"])
    .index("by_serviceRequestId", ["serviceRequestId"]),

  messages: defineTable({
    serviceRequestId: v.id("serviceRequests"),
    senderUserId: v.string(),
    senderName: v.string(),
    senderRole: v.union(v.literal("audit_firm"), v.literal("customer")),
    body: v.string(),
    attachmentStorageId: v.optional(v.id("_storage")),
    attachmentFileName: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_serviceRequestId", ["serviceRequestId"])
    .index("by_createdAt", ["createdAt"]),
});
