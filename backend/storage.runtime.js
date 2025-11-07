import { randomUUID } from "crypto";

export class MemStorage {
  users = new Map();
  pgListings = new Map();
  requests = new Map();
  bookings = new Map();
  payments = new Map();
  complaints = new Map();
  reminders = new Map();

  // User operations
  async getUser(id) {
    return this.users.get(id);
  }

  async getUserByEmail(email) {
    return Array.from(this.users.values()).find((user) => user.email === email);
  }

  async createUser(insertUser) {
    const id = randomUUID();
    const user = { ...insertUser, id, createdAt: new Date(), isActive: true };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id, updates) {
    const user = this.users.get(id);
    if (!user) return undefined;
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  // PG Listing operations
  async getPgListing(id) {
    return this.pgListings.get(id);
  }

  async getPgListingsByOwner(ownerId) {
    return Array.from(this.pgListings.values()).filter((l) => l.ownerId === ownerId);
  }

  async createPgListing(insertListing) {
    const id = randomUUID();
    const listing = { ...insertListing, id, createdAt: new Date(), isActive: true };
    this.pgListings.set(id, listing);
    return listing;
  }

  async updatePgListing(id, updates) {
    const listing = this.pgListings.get(id);
    if (!listing) return undefined;
    const updatedListing = { ...listing, ...updates };
    this.pgListings.set(id, updatedListing);
    return updatedListing;
  }

  async searchPgListings(filters = {}) {
    let listings = Array.from(this.pgListings.values()).filter((l) => l.isActive);

    if (filters.city) {
      listings = listings.filter((l) => l.city?.toLowerCase().includes(String(filters.city).toLowerCase()));
    }

    if (filters.minPrice || filters.maxPrice) {
      listings = listings.filter((l) => {
        const price = parseFloat(l.price);
        if (filters.minPrice && price < Number(filters.minPrice)) return false;
        if (filters.maxPrice && price > Number(filters.maxPrice)) return false;
        return true;
      });
    }

    if (filters.genderPolicy) {
      listings = listings.filter((l) => l.genderPolicy === filters.genderPolicy);
    }

    return listings;
  }

  // Request operations
  async getRequest(id) {
    return this.requests.get(id);
  }

  async getRequestsByStudent(studentId) {
    return Array.from(this.requests.values()).filter((r) => r.studentId === studentId);
  }

  async getRequestsByOwner(ownerId) {
    return Array.from(this.requests.values()).filter((r) => r.ownerId === ownerId);
  }

  async createRequest(insertRequest) {
    const id = randomUUID();
    const request = { ...insertRequest, id, createdAt: new Date() };
    this.requests.set(id, request);
    return request;
  }

  async updateRequest(id, updates) {
    const request = this.requests.get(id);
    if (!request) return undefined;
    const updatedRequest = { ...request, ...updates };
    this.requests.set(id, updatedRequest);
    return updatedRequest;
  }

  // Booking operations
  async getBooking(id) {
    return this.bookings.get(id);
  }

  async getBookingsByStudent(studentId) {
    return Array.from(this.bookings.values()).filter((b) => b.studentId === studentId);
  }

  async getBookingsByOwner(ownerId) {
    return Array.from(this.bookings.values()).filter((b) => b.ownerId === ownerId);
  }

  async createBooking(insertBooking) {
    const id = randomUUID();
    const booking = { ...insertBooking, id, createdAt: new Date() };
    this.bookings.set(id, booking);
    return booking;
  }

  async updateBooking(id, updates) {
    const booking = this.bookings.get(id);
    if (!booking) return undefined;
    const updatedBooking = { ...booking, ...updates };
    this.bookings.set(id, updatedBooking);
    return updatedBooking;
  }

  // Payment operations
  async getPayment(id) {
    return this.payments.get(id);
  }

  async getPaymentsByStudent(studentId) {
    return Array.from(this.payments.values()).filter((p) => p.studentId === studentId);
  }

  async getPaymentsByOwner(ownerId) {
    return Array.from(this.payments.values()).filter((p) => p.ownerId === ownerId);
  }

  async createPayment(insertPayment) {
    const id = randomUUID();
    const payment = { ...insertPayment, id, createdAt: new Date() };
    this.payments.set(id, payment);
    return payment;
  }

  // Complaint operations
  async getComplaint(id) {
    return this.complaints.get(id);
  }

  async getComplaintsByStudent(studentId) {
    return Array.from(this.complaints.values()).filter((c) => c.studentId === studentId);
  }

  async getComplaintsByOwner(ownerId) {
    return Array.from(this.complaints.values()).filter((c) => c.ownerId === ownerId);
  }

  async getAllComplaints() {
    return Array.from(this.complaints.values());
  }

  async createComplaint(insertComplaint) {
    const id = randomUUID();
    const complaint = { ...insertComplaint, id, createdAt: new Date(), updatedAt: new Date() };
    this.complaints.set(id, complaint);
    return complaint;
  }

  async updateComplaint(id, updates) {
    const complaint = this.complaints.get(id);
    if (!complaint) return undefined;
    const updatedComplaint = { ...complaint, ...updates, updatedAt: new Date() };
    this.complaints.set(id, updatedComplaint);
    return updatedComplaint;
  }

  // Reminder operations
  async getReminder(id) {
    return this.reminders.get(id);
  }

  async getRemindersByStudent(studentId) {
    return Array.from(this.reminders.values()).filter((r) => r.studentId === studentId);
  }

  async getRemindersByOwner(ownerId) {
    return Array.from(this.reminders.values()).filter((r) => r.ownerId === ownerId);
  }

  async createReminder(insertReminder) {
    const id = randomUUID();
    const reminder = { ...insertReminder, id, createdAt: new Date() };
    this.reminders.set(id, reminder);
    return reminder;
  }

  async updateReminder(id, updates) {
    const reminder = this.reminders.get(id);
    if (!reminder) return undefined;
    const updatedReminder = { ...reminder, ...updates };
    this.reminders.set(id, updatedReminder);
    return updatedReminder;
  }
}

export const storage = new MemStorage();
