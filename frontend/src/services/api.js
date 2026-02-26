// API service for Seeker Adventure
const API_BASE_URL = process.env.REACT_APP_BACKEND_URL;

// Safe JSON parse - reads as text first, prevents "body stream already read"
const safeJson = async (response) => {
  const text = await response.text();
  try { return JSON.parse(text); } catch (e) { throw new Error(text || 'Server error'); }
};

// Helper for authenticated requests
const authFetch = async (url, options = {}) => {
  const token = localStorage.getItem('access_token');
  
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  const response = await fetch(`${API_BASE_URL}${url}`, {
    ...options,
    headers,
    credentials: 'include',
  });
  
  if (response.status === 401) {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
    window.location.href = '/profile';
    throw new Error('Session expired');
  }
  
  return response;
};

// Auth API
export const authAPI = {
  register: async (data) => {
    const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
      credentials: 'include',
    });
    const result = await safeJson(response);
    if (!response.ok) {
      throw new Error(result.detail || 'Registration failed');
    }
    return result;
  },
  
  login: async (data) => {
    const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
      credentials: 'include',
    });
    const result = await safeJson(response);
    if (!response.ok) {
      throw new Error(result.detail || 'Login failed');
    }
    return result;
  },
  
  processGoogleSession: async (sessionId) => {
    const response = await fetch(`${API_BASE_URL}/api/auth/session`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ session_id: sessionId }),
      credentials: 'include',
    });
    const result = await safeJson(response);
    if (!response.ok) {
      throw new Error(result.detail || 'Authentication failed');
    }
    return result;
  },
  
  getMe: async () => {
    const response = await authFetch('/api/auth/me');
    if (!response.ok) {
      throw new Error('Not authenticated');
    }
    return safeJson(response);
  },
  
  logout: async () => {
    await authFetch('/api/auth/logout', { method: 'POST' });
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
  },

  forgotPassword: async (email) => {
    const response = await fetch(`${API_BASE_URL}/api/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    const result = await safeJson(response);
    if (!response.ok) throw new Error(result.detail || 'Failed to send reset email');
    return result;
  },

  resetPassword: async (token, newPassword) => {
    const response = await fetch(`${API_BASE_URL}/api/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, new_password: newPassword }),
    });
    const result = await safeJson(response);
    if (!response.ok) throw new Error(result.detail || 'Failed to reset password');
    return result;
  },

  changePassword: async (currentPassword, newPassword) => {
    const response = await authFetch('/api/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ current_password: currentPassword, new_password: newPassword }),
    });
    const result = await safeJson(response);
    if (!response.ok) throw new Error(result.detail || 'Failed to change password');
    return result;
  },
};

// Users API
export const usersAPI = {
  getProfile: async () => {
    const response = await authFetch('/api/users/me');
    if (!response.ok) throw new Error('Failed to get profile');
    return safeJson(response);
  },
  
  updateProfile: async (data) => {
    const response = await authFetch('/api/users/me', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    const result = await safeJson(response);
    if (!response.ok) {
      throw new Error(result.detail || 'Failed to update profile');
    }
    return result;
  },
  
  uploadAvatar: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    
    const token = localStorage.getItem('access_token');
    const response = await fetch(`${API_BASE_URL}/api/users/me/avatar`, {
      method: 'POST',
      headers: token ? { 'Authorization': `Bearer ${token}` } : {},
      body: formData,
      credentials: 'include',
    });
    const result = await safeJson(response);
    if (!response.ok) {
      throw new Error(result.detail || 'Failed to upload avatar');
    }
    return result;
  },
  
  getByClientId: async (clientId) => {
    const response = await authFetch(`/api/users/client/${clientId}`);
    if (!response.ok) throw new Error('Client not found');
    return safeJson(response);
  },
};

// Trips API
export const tripsAPI = {
  getAll: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const response = await fetch(`${API_BASE_URL}/api/trips?${queryString}`);
    if (!response.ok) throw new Error('Failed to fetch trips');
    return safeJson(response);
  },
  
  getById: async (tripId) => {
    const response = await fetch(`${API_BASE_URL}/api/trips/${tripId}`);
    if (!response.ok) throw new Error('Trip not found');
    return safeJson(response);
  },

  getBySlug: async (slug) => {
    const response = await fetch(`${API_BASE_URL}/api/trips/by-slug/${slug}`);
    if (!response.ok) throw new Error('Trip not found');
    return safeJson(response);
  },
  
  create: async (data) => {
    const response = await authFetch('/api/trips', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    const result = await safeJson(response);
    if (!response.ok) {
      throw new Error(result.detail || 'Failed to create trip');
    }
    return result;
  },
  
  update: async (tripId, data) => {
    const response = await authFetch(`/api/trips/${tripId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    const result = await safeJson(response);
    if (!response.ok) {
      throw new Error(result.detail || 'Failed to update trip');
    }
    return result;
  },
  
  delete: async (tripId) => {
    const response = await authFetch(`/api/trips/${tripId}`, {
      method: 'DELETE',
    });
    if (!response.ok) throw new Error('Failed to delete trip');
    return safeJson(response);
  },
};

// Bookings API
export const bookingsAPI = {
  create: async (data) => {
    const response = await authFetch('/api/bookings', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    const result = await safeJson(response);
    if (!response.ok) {
      throw new Error(result.detail || 'Failed to create booking');
    }
    return result;
  },
  
  getMyBookings: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const response = await authFetch(`/api/bookings/my-bookings?${queryString}`);
    if (!response.ok) throw new Error('Failed to fetch bookings');
    return safeJson(response);
  },
  
  getById: async (bookingId) => {
    const response = await authFetch(`/api/bookings/${bookingId}`);
    if (!response.ok) throw new Error('Booking not found');
    return safeJson(response);
  },
  
  createPayment: async (bookingId, data) => {
    const response = await authFetch(`/api/bookings/${bookingId}/pay`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
    const result = await safeJson(response);
    if (!response.ok) {
      throw new Error(result.detail || 'Failed to create payment');
    }
    return result;
  },
  
  cancel: async (bookingId) => {
    const response = await authFetch(`/api/bookings/${bookingId}/cancel`, {
      method: 'PUT',
    });
    if (!response.ok) throw new Error('Failed to cancel booking');
    return safeJson(response);
  },

  checkStripeStatus: async (bookingId, sessionId) => {
    const response = await authFetch(`/api/bookings/${bookingId}/payment-status/${sessionId}`);
    if (!response.ok) throw new Error('Failed to check payment status');
    return safeJson(response);
  },

  checkPayment: async (bookingId) => {
    const response = await authFetch(`/api/bookings/${bookingId}/check-payment`);
    if (!response.ok) throw new Error('Failed to check payment');
    return safeJson(response);
  },
};

// Wishlist API
export const wishlistAPI = {
  getAll: async () => {
    const response = await authFetch('/api/wishlist');
    if (!response.ok) throw new Error('Failed to fetch wishlist');
    return safeJson(response);
  },
  
  add: async (tripId) => {
    const response = await authFetch('/api/wishlist', {
      method: 'POST',
      body: JSON.stringify({ trip_id: tripId }),
    });
    const result = await safeJson(response);
    if (!response.ok) {
      throw new Error(result.detail || 'Failed to add to wishlist');
    }
    return result;
  },
  
  remove: async (tripId) => {
    const response = await authFetch(`/api/wishlist/${tripId}`, {
      method: 'DELETE',
    });
    if (!response.ok) throw new Error('Failed to remove from wishlist');
    return safeJson(response);
  },
  
  check: async (tripId) => {
    const response = await authFetch(`/api/wishlist/check/${tripId}`);
    if (!response.ok) return { in_wishlist: false };
    return safeJson(response);
  },
};

// Host API
export const hostAPI = {
  apply: async (data) => {
    const response = await authFetch('/api/hosts/apply', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    const result = await safeJson(response);
    if (!response.ok) {
      throw new Error(result.detail || 'Failed to submit application');
    }
    return result;
  },

  getMyApplication: async () => {
    const response = await authFetch('/api/hosts/my-application');
    if (!response.ok) {
      if (response.status === 404) return null;
      throw new Error('Failed to fetch application');
    }
    return safeJson(response);
  },

  // Host Dashboard APIs
  getStats: async () => {
    const response = await authFetch('/api/host/stats');
    if (!response.ok) throw new Error('Failed to get host stats');
    return safeJson(response);
  },

  getMyTrips: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const response = await authFetch(`/api/host/my-trips?${queryString}`);
    if (!response.ok) throw new Error('Failed to get trips');
    return safeJson(response);
  },

  getMyBookings: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const response = await authFetch(`/api/host/my-bookings?${queryString}`);
    if (!response.ok) throw new Error('Failed to get bookings');
    return safeJson(response);
  },

  getUpcomingTrips: async () => {
    const response = await authFetch('/api/host/upcoming-trips');
    if (!response.ok) throw new Error('Failed to get upcoming trips');
    return safeJson(response);
  },

  getTripDateBookings: async (tripId, date) => {
    const response = await authFetch(`/api/host/trip-bookings/${tripId}/${date}`);
    if (!response.ok) throw new Error('Failed to get bookings');
    return safeJson(response);
  },

  exportBookings: async (tripId, date) => {
    const response = await authFetch(`/api/host/export/${tripId}/${date}`);
    if (!response.ok) throw new Error('Failed to export');
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bookings_${tripId}_${date}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  },
};


// Reviews API
export const reviewsAPI = {
  getByTrip: async (tripId, page = 1) => {
    const response = await fetch(`${API_BASE_URL}/api/reviews/trip/${tripId}?page=${page}&limit=10`);
    if (!response.ok) throw new Error('Failed to fetch reviews');
    return safeJson(response);
  },

  create: async (data) => {
    const response = await authFetch('/api/reviews', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    const result = await safeJson(response);
    if (!response.ok) {
      throw new Error(result.detail || 'Failed to submit review');
    }
    return result;
  },

  getMyReviews: async () => {
    const response = await authFetch('/api/reviews/my-reviews');
    if (!response.ok) throw new Error('Failed to fetch reviews');
    return safeJson(response);
  },

  delete: async (reviewId) => {
    const response = await authFetch(`/api/reviews/${reviewId}`, {
      method: 'DELETE',
    });
    if (!response.ok) throw new Error('Failed to delete review');
    return safeJson(response);
  },
};

// Content CMS API
export const contentAPI = {
  getAll: async () => {
    const response = await fetch(`${API_BASE_URL}/api/content`);
    if (!response.ok) throw new Error('Failed to fetch content');
    return safeJson(response);
  },

  getSection: async (section) => {
    const response = await fetch(`${API_BASE_URL}/api/content/${section}`);
    if (!response.ok) throw new Error('Failed to fetch content');
    return safeJson(response);
  },

  updateSection: async (section, data) => {
    const response = await authFetch(`/api/content/${section}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    const result = await safeJson(response);
    if (!response.ok) throw new Error(result.detail || 'Failed to update content');
    return result;
  },
};


// Admin API
export const adminAPI = {
  getStats: async () => {
    const response = await authFetch('/api/admin/stats');
    if (!response.ok) throw new Error('Access denied');
    return safeJson(response);
  },
  
  getUsers: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const response = await authFetch(`/api/admin/users?${queryString}`);
    if (!response.ok) throw new Error('Access denied');
    return safeJson(response);
  },
  
  getBookings: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const response = await authFetch(`/api/admin/bookings?${queryString}`);
    if (!response.ok) throw new Error('Access denied');
    return safeJson(response);
  },
  
  getHostApplications: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const response = await authFetch(`/api/hosts/applications?${queryString}`);
    if (!response.ok) throw new Error('Access denied');
    return safeJson(response);
  },
  
  updateHostStatus: async (hostId, data) => {
    const response = await authFetch(`/api/hosts/applications/${hostId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Failed to update status');
    return safeJson(response);
  },
  
  confirmPayment: async (bookingId, paymentId) => {
    const response = await authFetch(`/api/admin/bookings/${bookingId}/payment-confirm?payment_id=${paymentId}`, {
      method: 'PUT',
    });
    if (!response.ok) throw new Error('Failed to confirm payment');
    return safeJson(response);
  },

  updateBookingStatus: async (bookingId, status) => {
    const response = await authFetch(`/api/admin/bookings/${bookingId}/status?status=${status}`, {
      method: 'PUT',
    });
    if (!response.ok) throw new Error('Failed to update booking status');
    return safeJson(response);
  },

  getUpcomingTrips: async () => {
    const response = await authFetch('/api/admin/upcoming-trips');
    if (!response.ok) throw new Error('Failed to get upcoming trips');
    return safeJson(response);
  },

  getTripDateBookings: async (tripId, date) => {
    const response = await authFetch(`/api/admin/trip-bookings/${tripId}?date=${date || ''}`);
    if (!response.ok) throw new Error('Failed to get trip bookings');
    return safeJson(response);
  },

  toggleTripStatus: async (tripId) => {
    const response = await authFetch(`/api/admin/trips/${tripId}/toggle-status`, { method: 'PUT' });
    if (!response.ok) throw new Error('Failed to toggle trip status');
    return safeJson(response);
  },

  toggleTripFeatured: async (tripId) => {
    const response = await authFetch(`/api/admin/trips/${tripId}/toggle-featured`, { method: 'PUT' });
    if (!response.ok) throw new Error('Failed to toggle featured');
    return safeJson(response);
  },

  updateUserRole: async (userId, role) => {
    const response = await authFetch(`/api/admin/users/${userId}/role?role=${role}`, { method: 'PUT' });
    if (!response.ok) throw new Error('Failed to update user role');
    return safeJson(response);
  },

  getAllReviews: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const response = await authFetch(`/api/reviews/admin/all?${queryString}`);
    if (!response.ok) throw new Error('Failed to fetch reviews');
    return safeJson(response);
  },

  updateReview: async (reviewId, data) => {
    const response = await authFetch(`/api/reviews/admin/${reviewId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Failed to update review');
    return safeJson(response);
  },

  createReview: async (data) => {
    const response = await authFetch('/api/reviews/admin/create', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    const result = await safeJson(response);
    if (!response.ok) throw new Error(result.detail || 'Failed to create review');
    return result;
  },

  deleteReview: async (reviewId) => {
    const response = await authFetch(`/api/reviews/${reviewId}`, {
      method: 'DELETE',
    });
    if (!response.ok) throw new Error('Failed to delete review');
    return safeJson(response);
  },

  deleteUser: async (userId) => {
    const response = await authFetch(`/api/admin/users/${userId}`, { method: 'DELETE' });
    if (!response.ok) throw new Error('Failed to delete user');
    return safeJson(response);
  },

  deleteBooking: async (bookingId) => {
    const response = await authFetch(`/api/admin/bookings/${bookingId}`, { method: 'DELETE' });
    if (!response.ok) throw new Error('Failed to delete booking');
    return safeJson(response);
  },
};

// Helper to generate SEO-friendly trip URL
export const getTripUrl = (trip) => {
  if (!trip) return '/adventures';
  const slug = trip.slug || trip.title?.toLowerCase().replace(/[^a-z0-9\s-]/g, '').replace(/[\s]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
  return `/trip/${trip.activity_type || 'adventure'}/${slug}`;
};
