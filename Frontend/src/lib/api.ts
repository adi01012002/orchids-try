const API_BASE_URL = '/api';

export async function apiRequest(endpoint: string, options: RequestInit = {}) {
  const token = localStorage.getItem('token');
  
  const headers = new Headers(options.headers);
  headers.set('Content-Type', 'application/json');
  
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
    credentials: 'include', // Include cookies for cross-origin requests
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || 'Something went wrong');
  }

  return response.json();
}

export const authApi = {
  login: (email: string, password: string) =>
    apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  register: (userData: any) =>
    apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    }),

  getProfile: () => apiRequest('/auth/me'),

  updateProfile: (data: any) =>
    apiRequest('/auth/me', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
};

export const studentApi = {
  // Bookings
  getBookings: (studentId: string) => 
    apiRequest(`/students/${studentId}/bookings`),
  
  getBooking: (studentId: string, bookingId: string) =>
    apiRequest(`/students/${studentId}/bookings/${bookingId}`),

  // Requests
  getRequests: (studentId: string) =>
    apiRequest(`/students/${studentId}/requests`),

  createRequest: (studentId: string, data: any) =>
    apiRequest(`/students/${studentId}/requests`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Payments
  getPayments: (studentId: string) =>
    apiRequest(`/students/${studentId}/payments`),

  createPayment: (studentId: string, data: any) =>
    apiRequest(`/students/${studentId}/payments`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Complaints
  getComplaints: (studentId: string) =>
    apiRequest(`/students/${studentId}/complaints`),

  createComplaint: (studentId: string, data: any) =>
    apiRequest(`/students/${studentId}/complaints`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Reminders
  getReminders: (studentId: string) =>
    apiRequest(`/students/${studentId}/reminders`),
};
