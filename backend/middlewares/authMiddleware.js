import { verifyToken } from "../config/jwt.js";
import { sendError } from "../utils/responseHandler.js";

/**
 * Middleware to verify JWT token
 * Attaches user info to req.user if token is valid
 */
export function authenticateToken(req, res, next) {
  console.log(req)
  const authHeader = req.headers.authorization;
  console.log(authHeader)
  const token = authHeader && authHeader.split(" ")[1];
  console.log(token)

  if (!token) {
    return sendError(res, "Access token required", 401);
  }

  const decoded = verifyToken(token);
  if (!decoded) {
    return sendError(res, "Invalid or expired token", 403);
  }

  req.user = decoded;
  next();
}

