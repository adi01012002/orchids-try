import { sendSuccess, sendError } from "../utils/responseHandler.js";
import * as requestService from "../services/joinRequestService.js";
import { createRequestSchema, updateRequestSchema } from "../validations/pgValidation.js";

/**
 * Create join request (student only)
 */
export async function createJoinRequest(req, res) {
  try {
    const requestData = createRequestSchema.parse({
      ...req.body,
      studentId: req.user.userId,
    });
    
    const request = await requestService.createJoinRequest(requestData);
    return sendSuccess(res, request, "Join request created successfully", 201);
  } catch (error) {
    if (error.name === "ZodError") {
      return sendError(res, "Invalid request data", 400, error.errors);
    }
    console.error("Request creation error:", error);
    return sendError(res, "Failed to create join request", 500);
  }
}

/**
 * Get requests by student
 */
export async function getStudentRequests(req, res) {
  try {
    const studentId = req.params.studentId;
    
    // Check access
    if (req.user.role !== "admin" && req.user.userId !== studentId) {
      return sendError(res, "Access denied", 403);
    }
    
    const requests = await requestService.getRequestsByStudent(studentId);
    return sendSuccess(res, requests, "Student requests retrieved successfully");
  } catch (error) {
    console.error("Student requests fetch error:", error);
    return sendError(res, "Failed to fetch student requests", 500);
  }
}

/**
 * Get requests by owner
 */
export async function getOwnerRequests(req, res) {
  try {
    const ownerId = req.params.ownerId;
    
    // Check access
    if (req.user.role !== "admin" && req.user.userId !== ownerId) {
      return sendError(res, "Access denied", 403);
    }
    
    const requests = await requestService.getRequestsByOwner(ownerId);
    return sendSuccess(res, requests, "Owner requests retrieved successfully");
  } catch (error) {
    console.error("Owner requests fetch error:", error);
    return sendError(res, "Failed to fetch owner requests", 500);
  }
}

/**
 * Update request status (owner only)
 */
export async function updateRequestStatus(req, res) {
  try {
    const requestId = req.params.id;
    const { status } = updateRequestSchema.parse(req.body);
    
    const updatedRequest = await requestService.updateRequestStatus(
      requestId,
      status,
      req.user.userId
    );
    
    return sendSuccess(res, updatedRequest, "Request status updated successfully");
  } catch (error) {
    if (error.name === "ZodError") {
      return sendError(res, "Invalid request data", 400, error.errors);
    }
    if (error.message === "Request not found") {
      return sendError(res, error.message, 404);
    }
    if (error.message === "Access denied") {
      return sendError(res, error.message, 403);
    }
    console.error("Request update error:", error);
    return sendError(res, "Failed to update request", 500);
  }
}

