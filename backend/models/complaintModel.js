import mongoose from "mongoose";
import { z } from "zod";

// ============================================
// Mongoose Model
// ============================================

const complaintSchema = new mongoose.Schema(
  {
    pgId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PgListing",
      required: true,
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      enum: [
        "water",
        "electricity",
        "cleanliness",
        "food",
        "internet",
        "maintenance",
        "security",
        "other",
      ],
      required: true,
    },
    priority: {
      type: String,
      enum: ["normal", "high", "urgent"],
      default: "normal",
    },
    status: {
      type: String,
      enum: ["pending", "in_progress", "resolved"],
      default: "pending",
    },
    ownerResponse: {
      type: String,
      trim: true,
    },
    imageUrl: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true, // createdAt and updatedAt
  }
);

// Indexes for faster queries
complaintSchema.index({ studentId: 1 });
complaintSchema.index({ ownerId: 1 });
complaintSchema.index({ pgId: 1 });
complaintSchema.index({ status: 1 });
complaintSchema.index({ priority: 1 });
complaintSchema.index({ category: 1 });
complaintSchema.index({ studentId: 1, status: 1 });
complaintSchema.index({ ownerId: 1, status: 1 });
complaintSchema.index({ status: 1, priority: 1 }); // For admin dashboard

export const Complaint =
  mongoose.models.Complaint || mongoose.model("Complaint", complaintSchema);

// ============================================
// Zod Validation Schemas
// ============================================

const complaintZodSchema = z.object({
  id: z.string(),
  pgId: z.string(),
  studentId: z.string(),
  ownerId: z.string(),
  title: z
    .string()
    .min(1, "Title is required")
    .max(100, "Title too long")
    .trim(),
  description: z
    .string()
    .min(10, "Description must be at least 10 characters")
    .max(1000, "Description too long")
    .trim(),
  category: z.enum(
    [
      "water",
      "electricity",
      "cleanliness",
      "food",
      "internet",
      "maintenance",
      "security",
      "other",
    ],
    {
      errorMap: () => ({
        message:
          "Category must be water, electricity, cleanliness, food, internet, maintenance, security, or other",
      }),
    }
  ),
  priority: z
    .enum(["normal", "high", "urgent"], {
      errorMap: () => ({
        message: "Priority must be normal, high, or urgent",
      }),
    })
    .default("normal"),
  status: z
    .enum(["pending", "in_progress", "resolved"], {
      errorMap: () => ({
        message: "Status must be pending, in_progress, or resolved",
      }),
    })
    .default("pending"),
  ownerResponse: z.string().max(500, "Response too long").optional(),
  imageUrl: z.string().url("Invalid image URL").optional(),
  createdAt: z.date().or(z.string()),
  updatedAt: z.date().or(z.string()),
});

// Insert schema
export const insertComplaintSchema = complaintZodSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Update schema
export const updateComplaintSchema = z.object({
  title: z.string().min(1).max(100).optional(),
  description: z.string().min(10).max(1000).optional(),
  category: z
    .enum([
      "water",
      "electricity",
      "cleanliness",
      "food",
      "internet",
      "maintenance",
      "security",
      "other",
    ])
    .optional(),
  priority: z.enum(["normal", "high", "urgent"]).optional(),
  status: z.enum(["pending", "in_progress", "resolved"]).optional(),
  ownerResponse: z.string().max(500).optional(),
  imageUrl: z.string().url().optional(),
});

// Export base schema
export const complaintSchemaZod = complaintZodSchema;
