"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo,
  useRef,
} from "react";
import { authAPI } from "@/lib/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [authenticating, setAuthenticating] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // ===== پاک‌سازی کامل =====
  const clearAuthState = useCallback(() => {
    if (typeof window !== "undefined") {
      sessionStorage.removeItem("token");      // ← تغییر
      sessionStorage.removeItem("user");       // ← تغییر
      sessionStorage.removeItem("is_admin");   // ← تغییر
    }
    setUser(null);
    setToken(null);
    setIsAdmin(false);
    setIsAuthenticated(false);
  }, []);

  // ===== بارگذاری اولیه =====
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof window === "undefined") {
          setLoading(false);
          return;
        }

        const storedToken = sessionStorage.getItem("token"); // ← تغییر

        if (!storedToken) {
          if (mountedRef.current) setLoading(false);
          return;
        }

        try {
          const res = await authAPI.me();
          if (mountedRef.current) {
            const freshUser = res.data?.data || res.data;
            setUser(freshUser);
            setToken(storedToken);
            setIsAuthenticated(true);

            const adminFromServer =
              freshUser?.is_admin === true || freshUser?.role === "admin";
            setIsAdmin(adminFromServer);

            sessionStorage.setItem("user", JSON.stringify(freshUser));       // ← تغییر
            sessionStorage.setItem("is_admin", String(adminFromServer));     // ← تغییر
          }
        } catch (err) {
          console.warn("⚠️ توکن نامعتبر - پاکسازی:", err.message);
          if (mountedRef.current) {
            clearAuthState();
          }
        }
      } catch (e) {
        console.error("خطا در مقداردهی اولیه Auth:", e);
      } finally {
        if (mountedRef.current) {
          setLoading(false);
        }
      }
    };

    initAuth();
  }, [clearAuthState]);

  // ===== Login =====
  const login = useCallback(async (phone, password) => {
    setAuthenticating(true);
    try {
      const res = await authAPI.login({ phone, password });
      const { user: userData, token: newToken, is_admin } = res.data.data;

      sessionStorage.setItem("token", newToken);           // ← تغییر
      sessionStorage.setItem("user", JSON.stringify(userData));  // ← تغییر
      sessionStorage.setItem("is_admin", String(is_admin || false)); // ← تغییر

      setUser(userData);
      setToken(newToken);
      setIsAdmin(Boolean(is_admin));
      setIsAuthenticated(true);

      return { success: true, user: userData, isAdmin: Boolean(is_admin) };
    } catch (error) {
      const message =
        error.response?.data?.message || "خطا در ورود، لطفاً دوباره تلاش کنید";
      return { success: false, message };
    } finally {
      if (mountedRef.current) setAuthenticating(false);
    }
  }, []);

  // ===== Register =====
  const register = useCallback(async (data) => {
    setAuthenticating(true);
    try {
      const res = await authAPI.register(data);
      const { user: userData, token: newToken } = res.data.data;

      sessionStorage.setItem("token", newToken);           // ← تغییر
      sessionStorage.setItem("user", JSON.stringify(userData));  // ← تغییر
      sessionStorage.setItem("is_admin", "false");         // ← تغییر

      setUser(userData);
      setToken(newToken);
      setIsAdmin(false);
      setIsAuthenticated(true);

      return { success: true };
    } catch (error) {
      const message =
        error.response?.data?.message || "خطا در ثبت‌نام، لطفاً دوباره تلاش کنید";
      const errors = error.response?.data?.errors || {};
      return { success: false, message, errors };
    } finally {
      if (mountedRef.current) setAuthenticating(false);
    }
  }, []);

  // ===== Logout =====
  const logout = useCallback(async () => {
    try {
      await authAPI.logout();
    } catch (e) {
      console.warn("خروج از سرور ناموفق بود:", e.message);
    } finally {
      if (mountedRef.current) {
        clearAuthState();
      }
    }
  }, [clearAuthState]);

  // ===== Fetch Me =====
  const fetchMe = useCallback(async () => {
    try {
      const res = await authAPI.me();
      if (mountedRef.current) {
        const freshUser = res.data.data;
        setUser(freshUser);
        sessionStorage.setItem("user", JSON.stringify(freshUser)); // ← تغییر
      }
      return res.data.data;
    } catch (error) {
      if (mountedRef.current) {
        await logout();
      }
      return null;
    }
  }, [logout]);

  // ===== Update Profile =====
  const updateProfile = useCallback(async (data) => {
    try {
      const res = await authAPI.updateProfile(data);
      if (mountedRef.current) {
        const updatedUser = res.data.data || res.data;
        setUser(updatedUser);
        sessionStorage.setItem("user", JSON.stringify(updatedUser)); // ← تغییر
      }
      return { success: true, user: res.data.data || res.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || "خطا در به‌روزرسانی پروفایل",
        errors: error.response?.data?.errors || {},
      };
    }
  }, []);

  // ===== Change Password =====
  const changePassword = useCallback(async (data) => {
    try {
      const res = await authAPI.changePassword(data);
      return { success: true, message: res.data?.message || "رمز عبور با موفقیت تغییر کرد" };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || "خطا در تغییر رمز عبور",
        errors: error.response?.data?.errors || {},
      };
    }
  }, []);

  // ===== Update User (محلی) =====
  const updateUser = useCallback((updates) => {
    setUser((prev) => {
      const merged = { ...prev, ...updates };
      sessionStorage.setItem("user", JSON.stringify(merged)); // ← تغییر
      return merged;
    });
  }, []);

  // ===== Role Check =====
  const hasRole = useCallback(
    (role) => {
      if (!user) return false;
      if (role === "admin") return isAdmin;
      return user.role === role;
    },
    [user, isAdmin]
  );

  const value = useMemo(
    () => ({
      user,
      token,
      isAdmin,
      loading,
      authenticating,
      isAuthenticated,
      login,
      register,
      logout,
      fetchMe,
      updateProfile,
      changePassword,
      updateUser,
      hasRole,
      clearAuthState,
    }),
    [
      user,
      token,
      isAdmin,
      loading,
      authenticating,
      isAuthenticated,
      login,
      register,
      logout,
      fetchMe,
      updateProfile,
      changePassword,
      updateUser,
      hasRole,
      clearAuthState,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth باید داخل AuthProvider استفاده شود");
  }
  return context;
};