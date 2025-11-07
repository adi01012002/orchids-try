import mongoose from "mongoose";
import { z } from "zod";

// ============================================
// Mongoose Model
// ============================================

const joinRequestSchema = new mongoose.Schema(
  {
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
    pgId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PgListing",
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected"],
      default: "pending",
    },
    message: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for faster queries
joinRequestSchema.index({ studentId: 1 });
joinRequestSchema.index({ ownerId: 1 });
joinRequestSchema.index({ pgId: 1 });
joinRequestSchema.index({ status: 1 });
joinRequestSchema.index({ studentId: 1, status: 1 });
joinRequestSchema.index({ ownerId: 1, status: 1 });

export const JoinRequest =
  mongoose.models.JoinRequest ||
  mongoose.model("JoinRequest", joinRequestSchema);

// ============================================
// Zod Validation Schemas
// ============================================

const requestZodSchema = z.object({
  id: z.string(),
  studentId: z.string(),
  ownerId: z.string(),
  pgId: z.string(),
  status: z
    .enum(["pending", "accepted", "rejected"], {
      errorMap: () => ({
        message: "Status must be pending, accepted, or rejected",
      }),
    })
    .default("pending"),
  message: z
    .string()
    .max(500, "Message must be less than 500 characters")
    .optional(),
  createdAt: z.date().or(z.string()),
});

// Insert schema
export const insertRequestSchema = requestZodSchema.omit({
  id: true,
  createdAt: true,
});

// Update schema
export const updateRequestSchema = z.object({
  status: z.enum(["pending", "accepted", "rejected"]).optional(),
  message: z.string().max(500).optional(),
});

// Export base schema
export const requestSchemaZod = requestZodSchema;
