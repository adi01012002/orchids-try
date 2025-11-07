import { ROLES } from "../constants/roles.js";
import { sendError } from "../utils/responseHandler.js";

/**
 * Middleware to check if user has required role(s)
 * @param {...string} allowedRoles - Roles allowed to access the route
 * @returns {Function} Express middleware function
 */
export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, "Authentication required", 401);
    }

    if (!allowedRoles.includes(req.user.role)) {
      return sendError(
        res,
        `Access denied. Required role: ${allowedRoles.join(" or ")}`,
        403
      );
    }

    next();
  };
}

/**
 * Middleware to check if user is owner
 */
export const requireOwner = requireRole(ROLES.OWNER);

/**
 * Middleware to check if user is student
 */
export const requireStudent = requireRole(ROLES.STUDENT);

/**
 * Middleware to check if user is admin
 */
export const requireAdmin = requireRole(ROLES.ADMIN);

/**
 * Middleware to check if user is owner or admin
 */
export const requireOwnerOrAdmin = requireRole(ROLES.OWNER, ROLES.ADMIN);

/**
 * Middleware to check if user is student or admin
 */
export const requireStudentOrAdmin = requireRole(ROLES.STUDENT, ROLES.ADMIN);

