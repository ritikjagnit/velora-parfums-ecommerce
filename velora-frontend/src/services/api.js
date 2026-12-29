import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('velora_access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) prom.reject(error);
    else prom.resolve(token);
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry && !originalRequest.url?.includes('/auth/')) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;
      const refreshToken = localStorage.getItem('velora_refresh_token');

      if (!refreshToken) {
        isRefreshing = false;
        return Promise.reject(error);
      }

      try {
        const res = await axios.post(`${API_BASE_URL}/auth/refresh`, { refreshToken });
        const { accessToken, refreshToken: newRefresh } = res.data;
        localStorage.setItem('velora_access_token', accessToken);
        localStorage.setItem('velora_refresh_token', newRefresh);
        api.defaults.headers.common.Authorization = `Bearer ${accessToken}`;
        processQueue(null, accessToken);
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        localStorage.removeItem('velora_access_token');
        localStorage.removeItem('velora_refresh_token');
        localStorage.removeItem('velora_user');
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: (refreshToken) => api.post('/auth/logout', { refreshToken }),
  me: () => api.get('/auth/me'),
};

export const productApi = {
  getAll: (params) => api.get('/products', { params }),
  getFeatured: () => api.get('/products/featured'),
  getBySlug: (slug) => api.get(`/products/slug/${slug}`),
  getById: (id) => api.get(`/products/${id}`),
  search: (q, page = 0, size = 12) => api.get('/products/search', { params: { q, page, size } }),
  getCategories: () => api.get('/categories'),
  getReviews: (productId) => api.get(`/products/${productId}/reviews`),
  addReview: (productId, data) => api.post(`/products/${productId}/reviews`, data),
};

export const cartApi = {
  get: () => api.get('/cart'),
  addItem: (data) => api.post('/cart/items', data),
  updateItem: (id, quantity) => api.put(`/cart/items/${id}`, { quantity }),
  removeItem: (id) => api.delete(`/cart/items/${id}`),
  applyCoupon: (code) => api.post('/cart/coupon', { code }),
  removeCoupon: () => api.delete('/cart/coupon'),
};

export const orderApi = {
  create: (data, idempotencyKey) =>
    api.post('/orders', data, {
      headers: idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {},
    }),
  getMyOrders: () => api.get('/orders/my-orders'),
  getById: (id) => api.get(`/orders/${id}`),
  track: (orderNumber) => api.get(`/orders/track/${orderNumber}`),
};

export const paymentApi = {
  create: (orderId) => api.post('/payments/create', { orderId }),
  verify: (data) => api.post('/payments/verify', data),
};

export const customerApi = {
  getWishlist: () => api.get('/wishlist'),
  toggleWishlist: (productId) => api.post(`/wishlist/${productId}`),
  getAddresses: () => api.get('/addresses'),
  addAddress: (data) => api.post('/addresses', data),
  deleteAddress: (id) => api.delete(`/addresses/${id}`),
  subscribeNewsletter: (email) => api.post('/newsletter/subscribe', { email }),
  checkPincode: (pincode) => api.post('/pincode/check', { pincode }),
  getBanners: () => api.get('/banners'),
};

export const adminApi = {
  getDashboard: () => api.get('/admin/dashboard'),
  getOrders: (page = 0, size = 20) => api.get('/admin/orders', { params: { page, size } }),
  updateOrderStatus: (id, data) => api.put(`/admin/orders/${id}/status`, data),
  createProduct: (data) => api.post('/admin/products', data),
  updateProduct: (id, data) => api.put(`/admin/products/${id}`, data),
  deleteProduct: (id) => api.delete(`/admin/products/${id}`),
  getCustomers: () => api.get('/admin/customers'),
  toggleCustomerStatus: (id) => api.put(`/admin/customers/${id}/toggle-status`),
  getCoupons: () => api.get('/admin/coupons'),
  createCoupon: (data) => api.post('/admin/coupons', data),
  getReviews: () => api.get('/admin/reviews'),
  toggleReview: (id) => api.put(`/admin/reviews/${id}/toggle`),
  getSubscribers: () => api.get('/admin/subscribers'),
  getBanners: () => api.get('/admin/banners'),
  saveBanner: (data) => api.post('/admin/banners', data),
};

export default api;
