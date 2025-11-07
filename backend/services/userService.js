import { storage } from "../storage.runtime.js";
import bcrypt from "bcrypt";

/**
 * Get user by ID
 */
export async function getUserById(userId) {
  return await storage.getUser(userId);
}

/**
 * Get user by email
 */
export async function getUserByEmail(email) {
  return await storage.getUserByEmail(email);
}

/**
 * Create new user
 */
export async function createUser(userData) {
  // Hash password
  const hashedPassword = await bcrypt.hash(userData.password, 10);
  
  const user = await storage.createUser({
    ...userData,
    password: hashedPassword,
  });
  
  return user;
}

/**
 * Update user
 */
export async function updateUser(userId, updates) {
  // If password is being updated, hash it
  if (updates.password) {
    updates.password = await bcrypt.hash(updates.password, 10);
  }
  
  return await storage.updateUser(userId, updates);
}

/**
 * Verify user password
 */
export async function verifyPassword(user, password) {
  return await bcrypt.compare(password, user.password);
}

/**
 * Get user profile (without sensitive data)
 */
export function getUserProfile(user) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    phone: user.phone,
    role: user.role,
    profileData: user.profileData,
  };
}

