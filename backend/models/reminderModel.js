import mongoose from "mongoose";
import { z } from "zod";

// ============================================
// Mongoose Model
// ============================================

const reminderSchema = new mongoose.Schema(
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
    bookingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
      required: true,
    },
    dueDate: {
      type: Date,
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: ["pending", "paid", "overdue"],
      default: "pending",
    },
    reminderSent: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for faster queries
reminderSchema.index({ studentId: 1 });
reminderSchema.index({ ownerId: 1 });
reminderSchema.index({ bookingId: 1 });
reminderSchema.index({ status: 1 });
reminderSchema.index({ dueDate: 1 });
reminderSchema.index({ studentId: 1, status: 1 });
reminderSchema.index({ ownerId: 1, status: 1 });
reminderSchema.index({ dueDate: 1, status: 1 }); // For finding overdue reminders

export const Reminder =
  mongoose.models.Reminder || mongoose.model("Reminder", reminderSchema);

// ============================================
// Zod Validation Schemas
// ============================================

const reminderZodSchema = z.object({
  id: z.string(),
  studentId: z.string(),
  ownerId: z.string(),
  pgId: z.string(),
  bookingId: z.string(),
  dueDate: z
    .union([z.date(), z.string()])
    .transform((val) => (typeof val === "string" ? new Date(val) : val))
    .refine((val) => val instanceof Date && !isNaN(val.getTime()), {
      message: "Invalid due date",
    }),
  amount: z
    .union([z.string(), z.number()])
    .transform((val) => (typeof val === "string" ? parseFloat(val) : val))
    .refine((val) => !isNaN(val) && val > 0, {
      message: "Amount must be a positive number",
    }),
  status: z
    .enum(["pending", "paid", "overdue"], {
      errorMap: () => ({
        message: "Status must be pending, paid, or overdue",
      }),
    })
    .default("pending"),
  reminderSent: z.boolean().default(false),
  createdAt: z.date().or(z.string()),
});

// Insert schema
export const insertReminderSchema = reminderZodSchema.omit({
  id: true,
  createdAt: true,
});

// Update schema
export const updateReminderSchema = z.object({
  dueDate: z
    .union([z.date(), z.string()])
    .transform((val) => (typeof val === "string" ? new Date(val) : val))
    .optional(),
  amount: z
    .union([z.string(), z.number()])
    .transform((val) => (typeof val === "string" ? parseFloat(val) : val))
    .optional(),
  status: z.enum(["pending", "paid", "overdue"]).optional(),
  reminderSent: z.boolean().optional(),
});

// Export base schema
export const reminderSchemaZod = reminderZodSchema;
