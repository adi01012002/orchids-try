import {
  insertPgListingSchema,
  insertRequestSchema,
  insertBookingSchema,
  insertPaymentSchema,
  insertComplaintSchema,
  insertReminderSchema,
  updatePgListingSchema,
  updateRequestSchema,
  updateBookingSchema,
  updatePaymentSchema,
  updateComplaintSchema,
  updateReminderSchema,
  pgListingFilterSchema,
  paginationSchema,
} from "../models/schemas.js";

// Create schemas (same as insert schemas)
export const createPgListingSchema = insertPgListingSchema;
export const createRequestSchema = insertRequestSchema;
export const createBookingSchema = insertBookingSchema;
export const createPaymentSchema = insertPaymentSchema;
export const createComplaintSchema = insertComplaintSchema;
export const createReminderSchema = insertReminderSchema;

// Update schemas (exported from models/schemas.js)
export {
  updatePgListingSchema,
  updateRequestSchema,
  updateBookingSchema,
  updatePaymentSchema,
  updateComplaintSchema,
  updateReminderSchema,
};

// Filter and pagination schemas
export { pgListingFilterSchema, paginationSchema };

