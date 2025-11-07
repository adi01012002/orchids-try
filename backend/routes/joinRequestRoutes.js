import express from "express";
import * as requestController from "../controllers/joinRequestController.js";
import { authenticateToken } from "../middlewares/authMiddleware.js";
import { requireStudent, requireOwnerOrAdmin } from "../middlewares/roleMiddleware.js";

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Student routes
router.post("/", requireStudent, requestController.createJoinRequest);
router.get("/students/:studentId", requestController.getStudentRequests);

// Owner routes
router.get("/owners/:ownerId", requireOwnerOrAdmin, requestController.getOwnerRequests);
router.put("/:id", requireOwnerOrAdmin, requestController.updateRequestStatus);

export default router;

