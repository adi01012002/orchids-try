// ============================================
// Central Export for All Zod Schemas
// ============================================
// This file re-exports all Zod validation schemas from individual model files

// User schemas
export {
  insertUserSchema,
  updateUserSchema,
  userSchemaZod,
} from "./userModel.js";

// PG Listing schemas
export {
  insertPgListingSchema,
  updatePgListingSchema,
  pgListingFilterSchema,
  pgListingSchemaZod,
} from "./pgModel.js";

// Join Request schemas
export {
  insertRequestSchema,
  updateRequestSchema,
  requestSchemaZod,
} from "./joinRequestModel.js";

// Booking schemas
export {
  insertBookingSchema,
  updateBookingSchema,
  bookingSchemaZod,
} from "./bookingModel.js";

// Payment schemas
export {
  insertPaymentSchema,
  updatePaymentSchema,
  paymentSchemaZod,
} from "./paymentModel.js";

// Complaint schemas
export {
  insertComplaintSchema,
  updateComplaintSchema,
  complaintSchemaZod,
} from "./complaintModel.js";

// Reminder schemas
export {
  insertReminderSchema,
  updateReminderSchema,
  reminderSchemaZod,
} from "./reminderModel.js";

// ============================================
// Common Schemas
// ============================================
import { z } from "zod";

export const paginationSchema = z.object({
  page: z
    .union([z.string(), z.number()])
    .transform((val) => (typeof val === "string" ? parseInt(val, 10) : val))
    .refine((val) => !isNaN(val) && val >= 1, {
      message: "Page must be a positive integer",
    })
    .default(1),
  limit: z
    .union([z.string(), z.number()])
    .transform((val) => (typeof val === "string" ? parseInt(val, 10) : val))
    .refine((val) => !isNaN(val) && val >= 1 && val <= 100, {
      message: "Limit must be between 1 and 100",
    })
    .default(10),
});

// Login schema
export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

