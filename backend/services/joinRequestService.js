import { storage } from "../storage.runtime.js";
import { JOIN_REQUEST_STATUS } from "../constants/status.js";

/**
 * Get request by ID
 */
export async function getRequestById(requestId) {
  return await storage.getRequest(requestId);
}

/**
 * Get requests by student
 */
export async function getRequestsByStudent(studentId) {
  return await storage.getRequestsByStudent(studentId);
}

/**
 * Get requests by owner
 */
export async function getRequestsByOwner(ownerId) {
  return await storage.getRequestsByOwner(ownerId);
}

/**
 * Create join request
 */
export async function createJoinRequest(requestData) {
  return await storage.createRequest({
    ...requestData,
    status: JOIN_REQUEST_STATUS.PENDING,
  });
}

/**
 * Update request status
 */
export async function updateRequestStatus(requestId, status, userId) {
  const request = await getRequestById(requestId);
  
  if (!request) {
    throw new Error("Request not found");
  }
  
  // Verify user has permission (owner of the PG)
  if (request.ownerId !== userId) {
    throw new Error("Access denied");
  }
  
  return await storage.updateRequest(requestId, { status });
}

/**
 * Check if user can access request
 */
export async function canAccessRequest(userId, role, requestId) {
  const request = await getRequestById(requestId);
  
  if (!request) {
    return false;
  }
  
  if (role === "admin") {
    return true;
  }
  
  if (role === "student" && request.studentId === userId) {
    return true;
  }
  
  if (role === "owner" && request.ownerId === userId) {
    return true;
  }
  
  return false;
}

