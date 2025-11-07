import { storage } from "../storage.runtime.js";
import { sendSuccess, sendError } from "../utils/responseHandler.js";
import { createBookingSchema, createPaymentSchema, createComplaintSchema, updateComplaintSchema, createReminderSchema, updateReminderSchema } from "../validations/pgValidation.js";

/**
 * Get bookings by student
 */
export async function getStudentBookings(req, res) {
  try {
    const studentId = req.params.studentId;
    
    if (req.user.role !== "admin" && req.user.userId !== studentId) {
      return sendError(res, "Access denied", 403);
    }
    
    const bookings = await storage.getBookingsByStudent(studentId);
    return sendSuccess(res, bookings, "Student bookings retrieved successfully");
  } catch (error) {
    console.error("Student bookings fetch error:", error);
    return sendError(res, "Failed to fetch student bookings", 500);
  }
}

/**
 * Get bookings by owner
 */
export async function getOwnerBookings(req, res) {
  try {
    const ownerId = req.params.ownerId;
    
    if (req.user.role !== "admin" && req.user.userId !== ownerId) {
      return sendError(res, "Access denied", 403);
    }
    
    const bookings = await storage.getBookingsByOwner(ownerId);
    return sendSuccess(res, bookings, "Owner bookings retrieved successfully");
  } catch (error) {
    console.error("Owner bookings fetch error:", error);
    return sendError(res, "Failed to fetch owner bookings", 500);
  }
}

/**
 * Create booking (owner only)
 */
export async function createBooking(req, res) {
  try {
    const bookingData = createBookingSchema.parse(req.body);
    const booking = await storage.createBooking(bookingData);
    return sendSuccess(res, booking, "Booking created successfully", 201);
  } catch (error) {
    if (error.name === "ZodError") {
      return sendError(res, "Invalid booking data", 400, error.errors);
    }
    console.error("Booking creation error:", error);
    return sendError(res, "Failed to create booking", 500);
  }
}

/**
 * Get payments by student
 */
export async function getStudentPayments(req, res) {
  try {
    const studentId = req.params.studentId;
    
    if (req.user.role !== "admin" && req.user.userId !== studentId) {
      return sendError(res, "Access denied", 403);
    }
    
    const payments = await storage.getPaymentsByStudent(studentId);
    return sendSuccess(res, payments, "Student payments retrieved successfully");
  } catch (error) {
    console.error("Student payments fetch error:", error);
    return sendError(res, "Failed to fetch student payments", 500);
  }
}

/**
 * Get payments by owner
 */
export async function getOwnerPayments(req, res) {
  try {
    const ownerId = req.params.ownerId;
    
    if (req.user.role !== "admin" && req.user.userId !== ownerId) {
      return sendError(res, "Access denied", 403);
    }
    
    const payments = await storage.getPaymentsByOwner(ownerId);
    return sendSuccess(res, payments, "Owner payments retrieved successfully");
  } catch (error) {
    console.error("Owner payments fetch error:", error);
    return sendError(res, "Failed to fetch owner payments", 500);
  }
}

/**
 * Create payment (owner only)
 */
export async function createPayment(req, res) {
  try {
    const paymentData = createPaymentSchema.parse(req.body);
    const payment = await storage.createPayment(paymentData);
    return sendSuccess(res, payment, "Payment recorded successfully", 201);
  } catch (error) {
    if (error.name === "ZodError") {
      return sendError(res, "Invalid payment data", 400, error.errors);
    }
    console.error("Payment creation error:", error);
    return sendError(res, "Failed to record payment", 500);
  }
}

/**
 * Get complaints by student
 */
export async function getStudentComplaints(req, res) {
  try {
    const studentId = req.params.studentId;
    
    if (req.user.role !== "admin" && req.user.userId !== studentId) {
      return sendError(res, "Access denied", 403);
    }
    
    const complaints = await storage.getComplaintsByStudent(studentId);
    return sendSuccess(res, complaints, "Student complaints retrieved successfully");
  } catch (error) {
    console.error("Student complaints fetch error:", error);
    return sendError(res, "Failed to fetch student complaints", 500);
  }
}

/**
 * Get complaints by owner
 */
export async function getOwnerComplaints(req, res) {
  try {
    const ownerId = req.params.ownerId;
    
    if (req.user.role !== "admin" && req.user.userId !== ownerId) {
      return sendError(res, "Access denied", 403);
    }
    
    const complaints = await storage.getComplaintsByOwner(ownerId);
    return sendSuccess(res, complaints, "Owner complaints retrieved successfully");
  } catch (error) {
    console.error("Owner complaints fetch error:", error);
    return sendError(res, "Failed to fetch owner complaints", 500);
  }
}

/**
 * Get all complaints (admin only)
 */
export async function getAllComplaints(req, res) {
  try {
    const complaints = await storage.getAllComplaints();
    return sendSuccess(res, complaints, "All complaints retrieved successfully");
  } catch (error) {
    console.error("All complaints fetch error:", error);
    return sendError(res, "Failed to fetch complaints", 500);
  }
}

/**
 * Create complaint (student only)
 */
export async function createComplaint(req, res) {
  try {
    const complaintData = createComplaintSchema.parse({
      ...req.body,
      studentId: req.user.userId,
    });
    
    const complaint = await storage.createComplaint(complaintData);
    return sendSuccess(res, complaint, "Complaint filed successfully", 201);
  } catch (error) {
    if (error.name === "ZodError") {
      return sendError(res, "Invalid complaint data", 400, error.errors);
    }
    console.error("Complaint creation error:", error);
    return sendError(res, "Failed to file complaint", 500);
  }
}

/**
 * Update complaint
 */
export async function updateComplaint(req, res) {
  try {
    const complaintId = req.params.id;
    const updates = updateComplaintSchema.parse(req.body);
    
    const complaint = await storage.getComplaint(complaintId);
    if (!complaint) {
      return sendError(res, "Complaint not found", 404);
    }
    
    // Check access: owner can update their complaints, admin can update any
    if (req.user.role === "owner" && req.user.userId !== complaint.ownerId && req.user.role !== "admin") {
      return sendError(res, "Access denied", 403);
    }
    
    const updatedComplaint = await storage.updateComplaint(complaintId, updates);
    return sendSuccess(res, updatedComplaint, "Complaint updated successfully");
  } catch (error) {
    if (error.name === "ZodError") {
      return sendError(res, "Invalid complaint data", 400, error.errors);
    }
    console.error("Complaint update error:", error);
    return sendError(res, "Failed to update complaint", 500);
  }
}

/**
 * Get reminders by student
 */
export async function getStudentReminders(req, res) {
  try {
    const studentId = req.params.studentId;
    
    if (req.user.role !== "admin" && req.user.userId !== studentId) {
      return sendError(res, "Access denied", 403);
    }
    
    const reminders = await storage.getRemindersByStudent(studentId);
    return sendSuccess(res, reminders, "Student reminders retrieved successfully");
  } catch (error) {
    console.error("Student reminders fetch error:", error);
    return sendError(res, "Failed to fetch student reminders", 500);
  }
}

/**
 * Get reminders by owner
 */
export async function getOwnerReminders(req, res) {
  try {
    const ownerId = req.params.ownerId;
    
    if (req.user.role !== "admin" && req.user.userId !== ownerId) {
      return sendError(res, "Access denied", 403);
    }
    
    const reminders = await storage.getRemindersByOwner(ownerId);
    return sendSuccess(res, reminders, "Owner reminders retrieved successfully");
  } catch (error) {
    console.error("Owner reminders fetch error:", error);
    return sendError(res, "Failed to fetch owner reminders", 500);
  }
}

/**
 * Create reminder (owner only)
 */
export async function createReminder(req, res) {
  try {
    const reminderData = createReminderSchema.parse(req.body);
    const reminder = await storage.createReminder(reminderData);
    return sendSuccess(res, reminder, "Reminder created successfully", 201);
  } catch (error) {
    if (error.name === "ZodError") {
      return sendError(res, "Invalid reminder data", 400, error.errors);
    }
    console.error("Reminder creation error:", error);
    return sendError(res, "Failed to create reminder", 500);
  }
}

/**
 * Update reminder
 */
export async function updateReminder(req, res) {
  try {
    const reminderId = req.params.id;
    const updates = updateReminderSchema.parse(req.body);
    
    const reminder = await storage.getReminder(reminderId);
    if (!reminder) {
      return sendError(res, "Reminder not found", 404);
    }
    
    // Check access
    if (req.user.role === "owner" && req.user.userId !== reminder.ownerId && req.user.role !== "admin") {
      return sendError(res, "Access denied", 403);
    }
    
    const updatedReminder = await storage.updateReminder(reminderId, updates);
    return sendSuccess(res, updatedReminder, "Reminder updated successfully");
  } catch (error) {
    if (error.name === "ZodError") {
      return sendError(res, "Invalid reminder data", 400, error.errors);
    }
    console.error("Reminder update error:", error);
    return sendError(res, "Failed to update reminder", 500);
  }
}

