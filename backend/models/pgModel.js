import mongoose from "mongoose";
import { z } from "zod";

// ============================================
// Mongoose Model
// ============================================

const pgListingSchema = new mongoose.Schema(
  {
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
      trim: true,
    },
    location: {
      type: String,
      required: true,
      trim: true,
    },
    city: {
      type: String,
      required: true,
      trim: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    capacity: {
      type: Number,
      required: true,
      min: 1,
    },
    availableRooms: {
      type: Number,
      required: true,
      min: 0,
    },
    genderPolicy: {
      type: String,
      required: true,
      enum: ["male", "female", "coed", "male_only", "female_only", "co_ed"],
    },
    amenities: {
      type: [String],
      default: [],
    },
    images: {
      type: [String],
      default: [],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for faster queries
pgListingSchema.index({ ownerId: 1 });
pgListingSchema.index({ city: 1 });
pgListingSchema.index({ isActive: 1 });
pgListingSchema.index({ genderPolicy: 1 });
pgListingSchema.index({ price: 1 });
pgListingSchema.index({ city: 1, genderPolicy: 1, isActive: 1 }); // Compound index for search

export const PgListing =
  mongoose.models.PgListing || mongoose.model("PgListing", pgListingSchema);

// ============================================
// Zod Validation Schemas
// ============================================

const pgListingZodSchema = z.object({
  id: z.string(),
  ownerId: z.string(),
  title: z.string().min(1, "Title is required").trim(),
  description: z.string().optional(),
  location: z.string().min(1, "Location is required").trim(),
  city: z.string().min(1, "City is required").trim(),
  price: z
    .union([z.string(), z.number()])
    .transform((val) => (typeof val === "string" ? parseFloat(val) : val))
    .refine((val) => !isNaN(val) && val >= 0, {
      message: "Price must be a positive number",
    }),
  capacity: z
    .number()
    .int("Capacity must be an integer")
    .min(1, "Capacity must be at least 1"),
  availableRooms: z
    .number()
    .int("Available rooms must be an integer")
    .min(0, "Available rooms cannot be negative"),
  genderPolicy: z.enum(
    ["male", "female", "coed", "male_only", "female_only", "co_ed"],
    {
      errorMap: () => ({
        message:
          "Gender policy must be male, female, coed, male_only, female_only, or co_ed",
      }),
    }
  ),
  amenities: z.array(z.string()).optional().default([]),
  images: z.array(z.string().url("Invalid image URL")).optional().default([]),
  isActive: z.boolean().default(true),
  createdAt: z.date().or(z.string()),
});

// Insert schema
export const insertPgListingSchema = pgListingZodSchema.omit({
  id: true,
  createdAt: true,
});

// Update schema
export const updatePgListingSchema = insertPgListingSchema.partial();

// Filter schema
export const pgListingFilterSchema = z.object({
  city: z.string().optional(),
  minPrice: z
    .union([z.string(), z.number()])
    .transform((val) => (typeof val === "string" ? parseFloat(val) : val))
    .optional(),
  maxPrice: z
    .union([z.string(), z.number()])
    .transform((val) => (typeof val === "string" ? parseFloat(val) : val))
    .optional(),
  genderPolicy: z
    .enum(["male", "female", "coed", "male_only", "female_only", "co_ed"])
    .optional(),
  amenities: z.array(z.string()).optional(),
  isActive: z.boolean().optional(),
});

// Export base schema
export const pgListingSchemaZod = pgListingZodSchema;
