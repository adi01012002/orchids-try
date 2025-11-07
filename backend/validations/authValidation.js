import {
  insertUserSchema,
  updateUserSchema,
  loginSchema,
} from "../models/schemas.js";
import { z } from "zod";

export const registerSchema = insertUserSchema;

export { loginSchema };

export const updateProfileSchema = updateUserSchema.extend({
  // Allow profileData updates
  profileData: z.any().optional(),
});

