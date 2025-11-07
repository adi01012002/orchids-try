import mongoose from "mongoose";
import { z } from "zod";

// ============================================
// Mongoose Model
// ============================================

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    role: {
      type: String,
      required: true,
      enum: ["student", "owner", "admin"],
      default: "student",
    },
    profileData: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt automatically
  }
);

// Index for faster queries
userSchema.index({ email: 1 });
userSchema.index({ role: 1 });
userSchema.index({ isActive: 1 });

// Remove password from JSON output
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

export const User = mongoose.models.User || mongoose.model("User", userSchema);

// ============================================
// Zod Validation Schemas
// ============================================

const userZodSchema = z.object({
  id: z.string(),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  name: z.string().min(1, "Name is required").trim(),
  phone: z.string().min(10, "Phone number must be at least 10 digits").trim(),
  role: z.enum(["student", "owner", "admin"], {
    errorMap: () => ({ message: "Role must be student, owner, or admin" }),
  }),
  profileData: z.any().optional(),
  isActive: z.boolean().default(true),
  createdAt: z.date().or(z.string()),
});

// Insert schema (for creating new records)
export const insertUserSchema = userZodSchema.omit({
  id: true,
  createdAt: true,
});

// Update schema (for partial updates)
export const updateUserSchema = insertUserSchema.partial().omit({
  password: true, // Password updates should be handled separately
});

// Export base schema
export const userSchemaZod = userZodSchema;
