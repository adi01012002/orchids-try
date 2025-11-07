// Shared types for frontend
// These types match the backend schema

export interface User {
  id: string;
  email: string;
  name: string;
  phone: string;
  role: "student" | "owner" | "admin";
  profileData?: any;
  isActive?: boolean;
  createdAt: Date | string;
}

export interface PgListing {
  id: string;
  ownerId: string;
  title: string;
  description?: string;
  location: string;
  city: string;
  price: string | number;
  capacity: number;
  availableRooms: number;
  genderPolicy: "male" | "female" | "coed" | "male_only" | "female_only" | "co_ed";
  amenities?: string[];
  images?: string[];
  isActive?: boolean;
  createdAt: Date | string;
  // Additional fields that might be used in frontend
  area?: string;
  rent?: number;
}

export interface Request {
  id: string;
  studentId: string;
  ownerId: string;
  pgId: string;
  status: "pending" | "accepted" | "rejected";
  message?: string;
  createdAt: Date | string;
}

export interface Booking {
  id: string;
  studentId: string;
  ownerId: string;
  pgId: string;
  roomNumber?: string;
  moveInDate: Date | string;
  monthlyRent: string | number;
  status: "active" | "terminated";
  createdAt: Date | string;
}

export interface Payment {
  id: string;
  bookingId: string;
  studentId: string;
  ownerId: string;
  amount: string | number;
  paymentMode: "cash" | "upi" | "bank_transfer" | "other";
  paymentDate: Date | string;
  status: "paid" | "pending";
  receiptUrl?: string;
  createdAt: Date | string;
}

export interface Complaint {
  id: string;
  pgId: string;
  studentId: string;
  ownerId: string;
  title: string;
  description: string;
  category: "water" | "electricity" | "cleanliness" | "food" | "internet" | "maintenance" | "security" | "other";
  priority: "normal" | "high" | "urgent";
  status: "pending" | "in_progress" | "resolved";
  ownerResponse?: string;
  imageUrl?: string;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface Reminder {
  id: string;
  studentId: string;
  ownerId: string;
  pgId: string;
  bookingId: string;
  dueDate: Date | string;
  amount: string | number;
  status: "pending" | "paid" | "overdue";
  reminderSent?: boolean;
  createdAt: Date | string;
}

