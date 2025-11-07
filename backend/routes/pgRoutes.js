import express from "express";
import * as pgController from "../controllers/pgController.js";
import { authenticateToken } from "../middlewares/authMiddleware.js";
import { requireOwner, requireOwnerOrAdmin } from "../middlewares/roleMiddleware.js";

const router = express.Router();

// Public routes
router.get("/", pgController.getPgListings);
router.get("/:id", pgController.getPgListingById);

// Protected routes (owner only)
router.post("/", authenticateToken, requireOwner, pgController.createPgListing);
router.put("/:id", authenticateToken, requireOwnerOrAdmin, pgController.updatePgListing);
router.delete("/:id", authenticateToken, requireOwnerOrAdmin, pgController.deletePgListing);

// Owner-specific routes
router.get("/owners/:ownerId/listings", authenticateToken, pgController.getOwnerPgListings);

export default router;

