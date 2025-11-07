import { sendSuccess, sendError } from "../utils/responseHandler.js";
import * as pgService from "../services/pgService.js";
import { createPgListingSchema, updatePgListingSchema } from "../validations/pgValidation.js";

/**
 * Get all PG listings (with optional filters)
 */
export async function getPgListings(req, res) {
  try {
    const filters = req.query;
    const listings = await pgService.searchPgListings(filters);
    return sendSuccess(res, listings, "PG listings retrieved successfully");
  } catch (error) {
    console.error("PG listings fetch error:", error);
    return sendError(res, "Failed to fetch PG listings", 500);
  }
}

/**
 * Get PG listing by ID
 */
export async function getPgListingById(req, res) {
  try {
    const listing = await pgService.getPgListingById(req.params.id);
    if (!listing) {
      return sendError(res, "PG listing not found", 404);
    }
    return sendSuccess(res, listing, "PG listing retrieved successfully");
  } catch (error) {
    console.error("PG listing fetch error:", error);
    return sendError(res, "Failed to fetch PG listing", 500);
  }
}

/**
 * Create PG listing (owner only)
 */
export async function createPgListing(req, res) {
  try {
    const listingData = createPgListingSchema.parse({
      ...req.body,
      ownerId: req.user.userId,
    });
    
    const listing = await pgService.createPgListing(listingData);
    return sendSuccess(res, listing, "PG listing created successfully", 201);
  } catch (error) {
    if (error.name === "ZodError") {
      return sendError(res, "Invalid listing data", 400, error.errors);
    }
    console.error("PG listing creation error:", error);
    return sendError(res, "Failed to create PG listing", 500);
  }
}

/**
 * Update PG listing (owner only)
 */
export async function updatePgListing(req, res) {
  try {
    const listingId = req.params.id;
    
    // Check if user owns the listing
    const isOwner = await pgService.isOwnerOfPgListing(req.user.userId, listingId);
    if (!isOwner && req.user.role !== "admin") {
      return sendError(res, "Access denied", 403);
    }
    
    const updates = updatePgListingSchema.parse(req.body);
    const updatedListing = await pgService.updatePgListing(listingId, updates);
    
    if (!updatedListing) {
      return sendError(res, "PG listing not found", 404);
    }
    
    return sendSuccess(res, updatedListing, "PG listing updated successfully");
  } catch (error) {
    if (error.name === "ZodError") {
      return sendError(res, "Invalid listing data", 400, error.errors);
    }
    console.error("PG listing update error:", error);
    return sendError(res, "Failed to update PG listing", 500);
  }
}

/**
 * Get PG listings by owner
 */
export async function getOwnerPgListings(req, res) {
  try {
    const ownerId = req.params.ownerId;
    
    // Check access: owner can only see their own listings, admin can see all
    if (req.user.role !== "admin" && req.user.userId !== ownerId) {
      return sendError(res, "Access denied", 403);
    }
    
    const listings = await pgService.getPgListingsByOwner(ownerId);
    return sendSuccess(res, listings, "Owner PG listings retrieved successfully");
  } catch (error) {
    console.error("Owner PG listings fetch error:", error);
    return sendError(res, "Failed to fetch owner PG listings", 500);
  }
}

/**
 * Delete PG listing (owner or admin only)
 */
export async function deletePgListing(req, res) {
  try {
    const listingId = req.params.id;
    
    // Check if user owns the listing
    const isOwner = await pgService.isOwnerOfPgListing(req.user.userId, listingId);
    if (!isOwner && req.user.role !== "admin") {
      return sendError(res, "Access denied", 403);
    }
    
    const deleted = await pgService.deletePgListing(listingId);
    if (!deleted) {
      return sendError(res, "PG listing not found", 404);
    }
    
    return sendSuccess(res, null, "PG listing deleted successfully");
  } catch (error) {
    console.error("Owner PG listings fetch error:", error);
    return sendError(res, "Failed to fetch owner's PG listings", 500);
  }
}

