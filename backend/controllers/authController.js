import { generateToken } from "../config/jwt.js";
import { sendSuccess, sendError } from "../utils/responseHandler.js";
import * as userService from "../services/userService.js";
import { registerSchema, loginSchema, updateProfileSchema } from "../validations/authValidation.js";

/**
 * Register new user
 */
export async function register(req, res) {
  try {
    const userData = registerSchema.parse(req.body);
    
    // Check if user already exists  auth-storage
    const existingUser = await userService.getUserByEmail(userData.email);
    if (existingUser) {
      return sendError(res, "User already exists", 400);
    }
    
    // Create user
    const user = await userService.createUser(userData);
    
    // Generate token
    const token = generateToken({ userId: user.id, role: user.role });
    
    return sendSuccess(res, {
      user: userService.getUserProfile(user),
      token,
    }, "User registered successfully", 201);
  } catch (error) {
    if (error.name === "ZodError") {
      return sendError(res, "Invalid user data", 400, error.errors);
    }
    console.error("Registration error:", error);
    return sendError(res, "Registration failed", 500);
  }
}

/**
 * Login user
 */
export async function login(req, res) {
  try {
    const { email, password } = loginSchema.parse(req.body);
    
    // Get user by email
    const user = await userService.getUserByEmail(email);
    if (!user) {
      return sendError(res, "Invalid credentials", 401);
    }
    
    // Verify password
    const isValidPassword = await userService.verifyPassword(user, password);
    if (!isValidPassword) {
      return sendError(res, "Invalid credentials", 401);
    }
    
    // Generate token
    const token = generateToken({ userId: user.id, role: user.role });
    
    return sendSuccess(res, {
      user: userService.getUserProfile(user),
      token,
    }, "Login successful");
  } catch (error) {
    if (error.name === "ZodError") {
      return sendError(res, "Invalid login data", 400, error.errors);
    }
    console.error("Login error:", error);
    return sendError(res, "Login failed", 500);
  }
}

/**
 * Get user profile
 */
export async function getProfile(req, res) {
  try {
    const user = await userService.getUserById(req.user.userId);
    if (!user) {
      return sendError(res, "User not found", 404);
    }
    
    return sendSuccess(res, userService.getUserProfile(user), "Profile retrieved successfully");
  } catch (error) {
    console.error("Profile fetch error:", error);
    return sendError(res, "Failed to fetch profile", 500);
  }
}

/**
 * Update user profile
 */
export async function updateProfile(req, res) {
  try {
    const updates = updateProfileSchema.parse(req.body);
    const updatedUser = await userService.updateUser(req.user.userId, updates);
    
    if (!updatedUser) {
      return sendError(res, "User not found", 404);
    }
    
    return sendSuccess(res, userService.getUserProfile(updatedUser), "Profile updated successfully");
  } catch (error) {
    if (error.name === "ZodError") {
      return sendError(res, "Invalid profile data", 400, error.errors);
    }
    console.error("Profile update error:", error);
    return sendError(res, "Failed to update profile", 500);
  }
}

