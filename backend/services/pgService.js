import { storage } from "../storage.runtime.js";

/**
 * Get PG listing by ID
 */
export async function getPgListingById(listingId) {
  return await storage.getPgListing(listingId);
}

/**
 * Get PG listings by owner
 */
export async function getPgListingsByOwner(ownerId) {
  return await storage.getPgListingsByOwner(ownerId);
}

/**
 * Create PG listing
 */
export async function createPgListing(listingData) {
  return await storage.createPgListing(listingData);
}

/**
 * Update PG listing
 */
export async function updatePgListing(listingId, updates) {
  return await storage.updatePgListing(listingId, updates);
}

/**
 * Search PG listings with filters
 */
export async function searchPgListings(filters) {
  return await storage.searchPgListings(filters);
}

/**
 * Check if user owns the PG listing
 */
export async function isOwnerOfPgListing(userId, listingId) {
  const listing = await getPgListingById(listingId);
  return listing && listing.ownerId === userId;
}

/**
 * Delete PG listing
 */
export async function deletePgListing(listingId) {
  return await storage.deletePgListing(listingId);
}

