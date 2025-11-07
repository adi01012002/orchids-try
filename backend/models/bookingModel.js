import mongoose from "mongoose";
import { z } from "zod";

// ============================================
// Mongoose Model
// ============================================

const bookingSchema = new mongoose.Schema(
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
    roomNumber: {
      type: String,
      trim: true,
    },
    moveInDate: {
      type: Date,
      required: true,
    },
    monthlyRent: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: ["active", "terminated"],
      default: "active",
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for faster queries
bookingSchema.index({ studentId: 1 });
bookingSchema.index({ ownerId: 1 });
bookingSchema.index({ pgId: 1 });
bookingSchema.index({ status: 1 });
bookingSchema.index({ studentId: 1, status: 1 });
bookingSchema.index({ ownerId: 1, status: 1 });

export const Booking =
  mongoose.models.Booking || mongoose.model("Booking", bookingSchema);

// ============================================
// Zod Validation Schemas
// ============================================

const bookingZodSchema = z.object({
  id: z.string(),
  studentId: z.string(),
  ownerId: z.string(),
  pgId: z.string(),
  roomNumber: z.string().optional(),
  moveInDate: z
    .union([z.date(), z.string()])
    .transform((val) => (typeof val === "string" ? new Date(val) : val))
    .refine((val) => val instanceof Date && !isNaN(val.getTime()), {
      message: "Invalid move-in date",
    }),
  monthlyRent: z
    .union([z.string(), z.number()])
    .transform((val) => (typeof val === "string" ? parseFloat(val) : val))
    .refine((val) => !isNaN(val) && val >= 0, {
      message: "Monthly rent must be a positive number",
    }),
  status: z
    .enum(["active", "terminated"], {
      errorMap: () => ({ message: "Status must be active or terminated" }),
    })
    .default("active"),
  createdAt: z.date().or(z.string()),
});

// Insert schema
export const insertBookingSchema = bookingZodSchema.omit({
  id: true,
  createdAt: true,
});

// Update schema
export const updateBookingSchema = z.object({
  roomNumber: z.string().optional(),
  monthlyRent: z
    .union([z.string(), z.number()])
    .transform((val) => (typeof val === "string" ? parseFloat(val) : val))
    .optional(),
  status: z.enum(["active", "terminated"]).optional(),
});

// Export base schema
export const bookingSchemaZod = bookingZodSchema;
