import { sendError } from "../utils/responseHandler.js";

export function errorHandler(err, _req, res, _next) {
  const status = err.status || err.statusCode || 500;
  const message = err.message || "Internal Server Error";
  
  // Log error for debugging
  if (status >= 500) {
    console.error("Server error:", err);
  }
  
  return sendError(res, message, status);
}
