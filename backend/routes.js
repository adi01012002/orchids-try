import { createServer } from "http";
import authRoutes from "./routes/authRoutes.js";
import pgRoutes from "./routes/pgRoutes.js";
import joinRequestRoutes from "./routes/joinRequestRoutes.js";
import studentRoutes from "./routes/studentRoutes.js";

/**
 * Register all routes
 * @param {express.Application} app - Express app instance
 * @returns {Promise<http.Server>} HTTP server instance
 */
export async function registerRoutes(app) {
  // API routes
  app.use("/api/auth", authRoutes);
  app.use("/api/pg-listings", pgRoutes);
  app.use("/api/requests", joinRequestRoutes);
  app.use("/api/students", studentRoutes);

  // Create HTTP server
  const httpServer = createServer(app);
  return httpServer;
}
