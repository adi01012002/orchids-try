import mongoose from "mongoose";
import { z } from "zod";

// ============================================
// Mongoose Model
// ============================================

const paymentSchema = new mongoose.Schema(
  {
    bookingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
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
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    paymentMode: {
      type: String,
      enum: ["cash", "upi", "bank_transfer", "other"],
      required: true,
    },
    paymentDate: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ["paid", "pending"],
      default: "paid",
    },
    receiptUrl: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for faster queries
paymentSchema.index({ bookingId: 1 });
paymentSchema.index({ studentId: 1 });
paymentSchema.index({ ownerId: 1 });
paymentSchema.index({ status: 1 });
paymentSchema.index({ paymentDate: 1 });
paymentSchema.index({ studentId: 1, status: 1 });
paymentSchema.index({ ownerId: 1, status: 1 });

export const Payment =
  mongoose.models.Payment || mongoose.model("Payment", paymentSchema);

// ============================================
// Zod Validation Schemas
// ============================================

const paymentZodSchema = z.object({
  id: z.string(),
  bookingId: z.string(),
  studentId: z.string(),
  ownerId: z.string(),
  amount: z
    .union([z.string(), z.number()])
    .transform((val) => (typeof val === "string" ? parseFloat(val) : val))
    .refine((val) => !isNaN(val) && val > 0, {
      message: "Amount must be a positive number",
    }),
  paymentMode: z.enum(["cash", "upi", "bank_transfer", "other"], {
    errorMap: () => ({
      message: "Payment mode must be cash, upi, bank_transfer, or other",
    }),
  }),
  paymentDate: z
    .union([z.date(), z.string()])
    .transform((val) => (typeof val === "string" ? new Date(val) : val))
    .refine((val) => val instanceof Date && !isNaN(val.getTime()), {
      message: "Invalid payment date",
    }),
  status: z
    .enum(["paid", "pending"], {
      errorMap: () => ({ message: "Status must be paid or pending" }),
    })
    .default("paid"),
  receiptUrl: z.string().url("Invalid receipt URL").optional(),
  createdAt: z.date().or(z.string()),
});

// Insert schema
export const insertPaymentSchema = paymentZodSchema.omit({
  id: true,
  createdAt: true,
});

// Update schema
export const updatePaymentSchema = z.object({
  amount: z
    .union([z.string(), z.number()])
    .transform((val) => (typeof val === "string" ? parseFloat(val) : val))
    .optional(),
  paymentMode: z.enum(["cash", "upi", "bank_transfer", "other"]).optional(),
  paymentDate: z
    .union([z.date(), z.string()])
    .transform((val) => (typeof val === "string" ? new Date(val) : val))
    .optional(),
  status: z.enum(["paid", "pending"]).optional(),
  receiptUrl: z.string().url().optional(),
});

// Export base schema
export const paymentSchemaZod = paymentZodSchema;
