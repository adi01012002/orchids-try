import express from "express";
import * as studentController from "../controllers/studentController.js";
import { authenticateToken } from "../middlewares/authMiddleware.js";
import { requireOwner, requireStudent, requireAdmin, requireOwnerOrAdmin } from "../middlewares/roleMiddleware.js";

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Booking routes
router.get("/:studentId/bookings", studentController.getStudentBookings);
router.get("/owners/:ownerId/bookings", requireOwnerOrAdmin, studentController.getOwnerBookings);
router.post("/bookings", requireOwner, studentController.createBooking);

// Payment routes
router.get("/:studentId/payments", studentController.getStudentPayments);
router.get("/owners/:ownerId/payments", requireOwnerOrAdmin, studentController.getOwnerPayments);
router.post("/payments", requireOwner, studentController.createPayment);

// Complaint routes
router.get("/:studentId/complaints", studentController.getStudentComplaints);
router.get("/owners/:ownerId/complaints", requireOwnerOrAdmin, studentController.getOwnerComplaints);
router.get("/complaints/all", requireAdmin, studentController.getAllComplaints);
router.post("/complaints", requireStudent, studentController.createComplaint);
router.put("/complaints/:id", studentController.updateComplaint);

// Reminder routes
router.get("/:studentId/reminders", studentController.getStudentReminders);
router.get("/owners/:ownerId/reminders", requireOwnerOrAdmin, studentController.getOwnerReminders);
router.post("/reminders", requireOwner, studentController.createReminder);
router.put("/reminders/:id", requireOwnerOrAdmin, studentController.updateReminder);

export default router;

