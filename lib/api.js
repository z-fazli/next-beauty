// lib/api.js
import axios from "axios";

// ============================================
//  Constants
// ============================================

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

const API_TIMEOUT = 15000;

export const AUTH_EVENTS = {
  LOGOUT: "auth:logout",
  TOKEN_REFRESHED: "auth:token-refreshed",
  UNAUTHORIZED: "auth:unauthorized",
  FORBIDDEN: "auth:forbidden",
};

// ============================================
//  Helpers
// ============================================

/**
 * ساخت URL کامل برای تصاویر
 */
export const getImageUrl = (path) => {
  if (!path) return "/images/placeholder.png";

  // آدرس کامل
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }

  // تصاویر موجود در پوشه public/images فرانت‌اند
  if (path.startsWith("/images/")) {
    return path;
  }

  // تصاویر موجود در storage بک‌اند
  const baseUrl = API_BASE_URL.replace("/api", "");

  if (path.startsWith("/storage/")) {
    return `${baseUrl}${path}`;
  }

  return `${baseUrl}/storage/${path}`;
};

/**
 * آماده‌سازی FormData برای ارسال
 */
const prepareFormData = (data) => {
  const formData = new FormData();

  Object.entries(data).forEach(([key, value]) => {
    if (value === null || value === undefined) return;

    if (Array.isArray(value)) {
      value.forEach((item, index) => {
        if (item instanceof File || item instanceof Blob) {
          formData.append(`${key}[${index}]`, item);
        } else if (typeof item === "object") {
          formData.append(`${key}[${index}]`, JSON.stringify(item));
        } else {
          formData.append(`${key}[${index}]`, item);
        }
      });
    } else if (value instanceof File || value instanceof Blob) {
      formData.append(key, value);
    } else if (typeof value === "object") {
      formData.append(key, JSON.stringify(value));
    } else if (typeof value === "boolean") {
      formData.append(key, value ? "1" : "0");
    } else {
      formData.append(key, value);
    }
  });

  return formData;
};

// ============================================
//  Base Axios Instance
// ============================================
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    Accept: "application/json",
  },
  withCredentials: true,
  timeout: API_TIMEOUT,
});

// ============================================
//  Request Interceptor
// ============================================

api.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const token = sessionStorage.getItem("token");

      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }

    // حذف Content-Type برای FormData
    // تا مرورگر خودش Multipart Boundary را تنظیم کند
    if (config.data instanceof FormData) {
      delete config.headers["Content-Type"];
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// ============================================
//  Response Interceptor
// ============================================

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error.response?.status;
    const originalRequest = error.config;

    if (status === 401 && typeof window !== "undefined") {
      if (!originalRequest._retry) {
        originalRequest._retry = true;
        sessionStorage.removeItem("token");
        sessionStorage.removeItem("user");
        sessionStorage.removeItem("is_admin");
        window.dispatchEvent(new CustomEvent(AUTH_EVENTS.LOGOUT));
        if (window.location.pathname.startsWith("/admin")) {
          window.location.href = "/login";
        }
      }
    }

    if (status === 403 && typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent(AUTH_EVENTS.FORBIDDEN, {
          detail: { message: "شما به این بخش دسترسی ندارید" },
        })
      );
    }

    if (status === 419) console.warn("CSRF token mismatch - reload page");
    if (status === 422 && process.env.NODE_ENV === "development") {
      console.warn("Validation errors:", error.response.data.errors);
    }
    if (status === 500) console.error("🚨 Server error:", error.response.data);
    if (!error.response) console.error("🌐 Network error:", error.message);

    return Promise.reject(error);
  }
);

// ============================================
//  Auth APIs
// ============================================

export const authAPI = {
  register: (data) => api.post("/auth/register", data),
  login: (data) => api.post("/auth/login", data),
  logout: () => api.post("/auth/logout"),
  logoutAll: () => api.post("/auth/logout-all"),
  me: () => api.get("/auth/me"),
  updateProfile: (data) => api.put("/auth/profile", data),
  changePassword: (data) => api.put("/auth/password", data),
  forgotPassword: (phone) => api.post("/auth/forgot-password", { phone }),
  resetPassword: (data) => api.post("/auth/reset-password", data),
};

// ============================================
//  Public Products APIs
// ============================================

export const publicProductsAPI = {
  getAll: (filters) => api.get("/products", { params: filters }),
  getFeatured: (limit = 8) => api.get(`/products/featured?limit=${limit}`),
  getOne: (slug) => api.get(`/products/${slug}`),
};

// ============================================
//  Public Categories APIs ⭐ ترکیب بهترین‌ها
// ============================================

export const publicCategoriesAPI = {
  getAll: () => api.get("/categories"),
  getTree: () => api.get("/categories/tree"),
  getOne: (slug) => api.get(`/categories/${slug}`),
  getProducts: (slug, params) =>
    api.get(`/categories/${slug}/products`, { params }),
};

// ============================================
//  Public Brands APIs ⭐ ترکیب بهترین‌ها
// ============================================

export const publicBrandsAPI = {
  getAll: (params) => api.get("/brands", { params }),
  getOne: (slug) => api.get(`/brands/${slug}`),
  getProducts: (slug, params) =>
    api.get(`/brands/${slug}/products`, { params }),
};

// ============================================
//  Admin Products APIs ⭐ بهبود یافته
// ============================================

export const adminProductsAPI = {
  // لیست محصولات با فیلتر (پشتیبانی از params object)
  getAll: (params = {}) => api.get("/admin/products", { params }),

  // تک محصول
  getOne: (id) => api.get(`/admin/products/${id}`),
  getById: (id) => api.get(`/admin/products/${id}`),

  // ایجاد محصول
  create: (data) => {
    if (data instanceof FormData) {
      return api.post("/admin/products", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });
    }
    const formData = prepareFormData(data);
    return api.post("/admin/products", formData);
  },

  // ویرایش محصول
  update: (id, data) => {
    if (data instanceof FormData) {
      data.append("_method", "PUT");
      return api.post(`/admin/products/${id}`, data, {
        headers: { "Content-Type": "multipart/form-data" },
      });
    }
    const formData = prepareFormData(data);
    formData.append("_method", "PUT");
    return api.post(`/admin/products/${id}`, formData);
  },

  // حذف
  delete: (id) => api.delete(`/admin/products/${id}`),

  // تغییر وضعیت فعال (PATCH یا POST - هر دو پشتیبانی می‌شود)
  toggleActive: (id) =>
    api.post(`/admin/products/${id}/toggle-active`),

  // تغییر وضعیت ویژه
  toggleFeatured: (id) =>
    api.post(`/admin/products/${id}/toggle-featured`),

  // تغییر موجودی
 updateStock: (id, stock, operation = "set") =>
  api.post(`/admin/products/${id}/stock`, {
    stock,
    operation,
  }),

  // حذف گروهی
  bulkDelete: (ids) => api.post("/admin/products/bulk-delete", { ids }),

  // آپلود تصویر
  uploadImage: (formData) =>
    api.post("/admin/products/upload-image", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
};

// ============================================
//  Admin Categories APIs
// ============================================

export const adminCategoriesAPI = {
  getAll: () => api.get("/admin/categories"),
  getOne: (id) => api.get(`/admin/categories/${id}`),
  create: (data) => {
    const formData = prepareFormData(data);
    return api.post("/admin/categories", formData);
  },
  update: (id, data) => {
    const formData = data instanceof FormData ? data : prepareFormData(data);
    formData.append("_method", "PUT");
    return api.post(`/admin/categories/${id}`, formData);
  },
  delete: (id) => api.delete(`/admin/categories/${id}`),
};

// ============================================
//  Admin Brands APIs
// ============================================

export const adminBrandsAPI = {
  getAll: () => api.get("/admin/brands"),
  getOne: (id) => api.get(`/admin/brands/${id}`),
  create: (data) => {
    const formData = prepareFormData(data);
    return api.post("/admin/brands", formData);
  },
  update: (id, data) => {
    const formData = data instanceof FormData ? data : prepareFormData(data);
    formData.append("_method", "PUT");
    return api.post(`/admin/brands/${id}`, formData);
  },
  delete: (id) => api.delete(`/admin/brands/${id}`),
};

// ============================================
//  Admin Users APIs
// ============================================

export const adminUsersAPI = {
  getAll: (params) => api.get("/admin/users", { params }),
  getOne: (id) => api.get(`/admin/users/${id}`),
  create: (data) => api.post("/admin/users", data),
  update: (id, data) => api.put(`/admin/users/${id}`, data),
  delete: (id) => api.delete(`/admin/users/${id}`),
  toggleAdmin: (id) => api.post(`/admin/users/${id}/toggle-admin`),
};

// ============================================
//  Admin Dashboard
// ============================================

export const adminDashboardAPI = {
  getStats: () => api.get("/admin/dashboard"),
};

// ============================================
//  Orders APIs (Admin)
// ============================================

export const ordersAPI = {
  getAll: (params) => api.get("/admin/orders", { params }),
  getStatistics: () => api.get("/admin/orders/statistics"),
  getOne: (id) => api.get(`/admin/orders/${id}`),
  updateStatus: (id, status) =>
    api.patch(`/admin/orders/${id}/status`, { status }),
  delete: (id) => api.delete(`/admin/orders/${id}`),
};
export const checkoutAPI = {
  create: (data) => api.post("/orders", data),
};

// ============================================
//  Discounts APIs (Admin)
// ============================================

export const discountsAPI = {
  getAll: (params) => api.get("/admin/discounts", { params }),
  getOne: (id) => api.get(`/admin/discounts/${id}`),
  create: (data) => api.post("/admin/discounts", data),
  update: (id, data) => api.put(`/admin/discounts/${id}`, data),
  delete: (id) => api.delete(`/admin/discounts/${id}`),
  toggle: (id) => api.post(`/admin/discounts/${id}/toggle`),
};

// ============================================
//  Transactions APIs (Admin)
// ============================================

export const transactionsAPI = {
  getAll: (params) => api.get("/admin/transactions", { params }),
  getStatistics: () => api.get("/admin/transactions/statistics"),
  getOne: (id) => api.get(`/admin/transactions/${id}`),
  updateStatus: (id, status) =>
    api.patch(`/admin/transactions/${id}/status`, { status }),
  refund: (id, reason) =>
    api.post(`/admin/transactions/${id}/refund`, { reason }),
};
// ============================================
//  Contact APIs (Public)
// ============================================

export const contactAPI = {
  send: (data) => api.post("/contact", data),
};

// ============================================
//  Admin Messages APIs
// ============================================

export const adminMessagesAPI = {
  getAll: (params) => api.get("/admin/messages", { params }),
  getStatistics: () => api.get("/admin/messages/statistics"),
  getOne: (id) => api.get(`/admin/messages/${id}`),
  update: (id, data) => api.patch(`/admin/messages/${id}`, data),
  delete: (id) => api.delete(`/admin/messages/${id}`),
};


// ============================================
//  Admin Blogs APIs
// ============================================


// ============================================
//  Admin Blogs APIs
// ============================================

export const adminBlogsAPI = {
  // دریافت فهرست مقالات
  getAll: (params = {}) => api.get("/admin/blogs", { params }),

  // دریافت یک مقاله
  getOne: (id) => api.get(`/admin/blogs/${id}`),

  // ایجاد مقاله جدید
  create: (data) => {
    const formData =
      data instanceof FormData ? data : prepareFormData(data);

    return api.post("/admin/blogs", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  // ویرایش مقاله
  update: (id, data) => {
    const formData =
      data instanceof FormData ? data : prepareFormData(data);

    formData.append("_method", "PUT");

    return api.post(`/admin/blogs/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  // حذف مقاله
  delete: (id) => api.delete(`/admin/blogs/${id}`),

  // تغییر وضعیت انتشار
  togglePublished: (id) =>
    api.post(`/admin/blogs/${id}/toggle-published`),
};




export default api;