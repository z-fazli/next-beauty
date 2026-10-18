"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  useEffect,
  useRef,
} from "react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext"; // ✅ جدید

const CartContext = createContext(null);

// ===== کلیدهای ذخیره‌سازی =====
const GUEST_KEY = "next-beauty-cart_guest";
const getUserKey = (userId) => `next-beauty-cart_user_${userId}`;

// ===== توابع کمکی =====

/** خواندن و پارس کردن سبد از یک کلید */
const readCart = (key) => {
  try {
    const stored = localStorage.getItem(key);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed)) {
        return parsed
          .filter(
            (item) =>
              item &&
              typeof item === "object" &&
              Number.isInteger(Number(item.id))
          )
          .map((item) => ({ ...item, id: Number(item.id) }));
      }
    }
  } catch (e) {
    console.error("خطا در خواندن سبد:", e);
  }
  return [];
};

/** ذخیره سبد در یک کلید */
const writeCart = (key, items) => {
  try {
    localStorage.setItem(key, JSON.stringify(items));
  } catch (e) {
    console.error("خطا در ذخیره سبد:", e);
  }
};

/** ادغام دو سبد: extra به base اضافه می‌شود (جمع تعداد بر اساس id) */
const mergeCarts = (baseCart, extraCart) => {
  const merged = baseCart.map((item) => ({ ...item }));
  for (const extra of extraCart) {
    const idx = merged.findIndex((item) => item.id === extra.id);
    if (idx !== -1) {
      merged[idx].quantity =
        (merged[idx].quantity || 1) + (extra.quantity || 1);
    } else {
      merged.push({ ...extra });
    }
  }
  return merged;
};

// ===== Provider =====

export function CartProvider({ children }) {
  const { user, isAuthenticated } = useAuth();
  const toast = useToast(); // ✅ جدید

  // ref تا addItem به identity متغیر toast وابسته نباشد
  const toastRef = useRef(toast);
  useEffect(() => {
    toastRef.current = toast;
  });

  // جلوگیری از نمایش چند toast پشت‌سرهم با کلیک‌های سریع
  const lastLoginToastRef = useRef(0);

  const [items, setItems] = useState([]);
  const [hydrated, setHydrated] = useState(false);

  // رفرس اول: فقط لود کن، ادغام/انتقال انجام نده
  const firstRenderRef = useRef(true);
  // جلوگیری از save effect در همان رندر که merge/move انجام شده
  const skipSaveRef = useRef(false);
  // وضعیت auth قبلی برای تشخیص ترنزیشن
  const prevAuthRef = useRef({ isAuthenticated: false, userId: null });

  // ===== افکت بارگذاری / ادغام / انتقال =====
  useEffect(() => {
    const currentUserId = user?.id || null;
    const isFirst = firstRenderRef.current;
    firstRenderRef.current = false;

    const wasAuth = prevAuthRef.current.isAuthenticated;
    const wasUserId = prevAuthRef.current.userId;

    // ─── بارگذاری اولیه (رفرش صفحه) ───
    if (isFirst) {
      if (isAuthenticated && currentUserId) {
        setItems(readCart(getUserKey(currentUserId)));
      } else {
        setItems(readCart(GUEST_KEY));
      }
      setHydrated(true);
      prevAuthRef.current = { isAuthenticated, userId: currentUserId };
      return;
    }

    // ─── لاگین: مهمان → کاربر ───
    if (!wasAuth && isAuthenticated && currentUserId) {
      const guestCart = readCart(GUEST_KEY);
      const userCart = readCart(getUserKey(currentUserId));
      const merged = mergeCarts(userCart, guestCart);

      writeCart(getUserKey(currentUserId), merged);
      localStorage.removeItem(GUEST_KEY);

      skipSaveRef.current = true;
      setItems(merged);
      setHydrated(true);
      prevAuthRef.current = { isAuthenticated: true, userId: currentUserId };
      return;
    }

    // ─── لاگ‌اوت: کاربر → مهمان ───
    if (wasAuth && !isAuthenticated) {
      const oldUserKey = wasUserId ? getUserKey(wasUserId) : null;
      if (oldUserKey) {
        const userCart = readCart(oldUserKey);
        writeCart(GUEST_KEY, userCart);
        localStorage.removeItem(oldUserKey);
      }

      skipSaveRef.current = true;
      setItems(readCart(GUEST_KEY));
      setHydrated(true);
      prevAuthRef.current = { isAuthenticated: false, userId: null };
      return;
    }

    // ─── تعویض کاربر: کاربر A → کاربر B ───
    if (
      wasAuth &&
      isAuthenticated &&
      wasUserId !== currentUserId &&
      currentUserId
    ) {
      const guestCart = readCart(GUEST_KEY);
      const userCart = readCart(getUserKey(currentUserId));
      const merged = mergeCarts(userCart, guestCart);

      writeCart(getUserKey(currentUserId), merged);
      localStorage.removeItem(GUEST_KEY);
      if (wasUserId) localStorage.removeItem(getUserKey(wasUserId));

      skipSaveRef.current = true;
      setItems(merged);
      setHydrated(true);
      prevAuthRef.current = { isAuthenticated: true, userId: currentUserId };
      return;
    }

    // ─── حالت عادی (تغییری در auth نبوده) ───
    if (isAuthenticated && currentUserId) {
      setItems(readCart(getUserKey(currentUserId)));
    } else {
      setItems(readCart(GUEST_KEY));
    }
    setHydrated(true);
    prevAuthRef.current = { isAuthenticated, userId: currentUserId };
  }, [user?.id, isAuthenticated]);

  // ===== افکت ذخیره‌سازی =====
  useEffect(() => {
    if (!hydrated) return;
    if (skipSaveRef.current) {
      skipSaveRef.current = false;
      return;
    }
    const key =
      isAuthenticated && user?.id ? getUserKey(user.id) : GUEST_KEY;
    writeCart(key, items);
  }, [items, hydrated, user?.id, isAuthenticated]);

  // ===== عملیات =====

  /** افزودن به سبد — فقط برای کاربران واردشده */
  const addItem = useCallback(
    (product, qty = 1) => {
      // 🔒 مهمان اجازه افزودن به سبد ندارد
      if (!isAuthenticated) {
        const now = Date.now();
        if (now - lastLoginToastRef.current > 1500) {
          lastLoginToastRef.current = now;
          toastRef.current.warning("اول وارد سایت شوید");
        }
        return false;
      }

      if (!product?.id) {
        console.warn("محصول بدون id معتبر");
        return false;
      }
      const uniqueId = Number(product.id);
      setItems((prev) => {
        const safePrev = Array.isArray(prev) ? prev : [];
        const existing = safePrev.find((item) => item.id === uniqueId);
        if (existing) {
          return safePrev.map((item) =>
            item.id === uniqueId
              ? { ...item, quantity: (item.quantity || 1) + qty }
              : item
          );
        }
        return [...safePrev, { ...product, id: uniqueId, quantity: qty }];
      });
      return true;
    },
    [isAuthenticated]
  );

  const removeItem = useCallback((id) => {
    const target = Number(id);
    setItems((prev) =>
      (Array.isArray(prev) ? prev : []).filter(
        (item) => Number(item.id) !== target
      )
    );
  }, []);

  const updateQuantity = useCallback((id, delta) => {
    const target = Number(id);
    setItems((prev) =>
      (Array.isArray(prev) ? prev : []).map((item) =>
        Number(item.id) === target
          ? { ...item, quantity: Math.max(1, (item.quantity || 1) + delta) }
          : item
      )
    );
  }, []);

  const setQuantity = useCallback((id, quantity) => {
    const target = Number(id);
    setItems((prev) =>
      (Array.isArray(prev) ? prev : []).map((item) =>
        Number(item.id) === target
          ? { ...item, quantity: Math.max(1, quantity) }
          : item
      )
    );
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  // ===== محاسبات =====

  const totalItems = useMemo(() => {
    if (!Array.isArray(items)) return 0;
    return items.reduce((sum, item) => sum + (item.quantity || 1), 0);
  }, [items]);

  const totalPrice = useMemo(() => {
    if (!Array.isArray(items)) return 0;
    return items.reduce(
      (sum, item) => sum + (item.price || 0) * (item.quantity || 1),
      0
    );
  }, [items]);

  const hasItem = useCallback(
    (id) =>
      Array.isArray(items)
        ? items.some((item) => Number(item.id) === Number(id))
        : false,
    [items]
  );

  const getItemQuantity = useCallback(
    (id) => {
      if (!Array.isArray(items)) return 0;
      return (
        items.find((item) => Number(item.id) === Number(id))?.quantity || 0
      );
    },
    [items]
  );

  // ===== Value =====

  const value = {
    items: Array.isArray(items) ? items : [],
    totalItems,
    cartCount: totalItems,
    totalPrice,
    addItem,
    removeItem,
    updateQuantity,
    setQuantity,
    clearCart,
    hasItem,
    getItemQuantity,
    hydrated,
    isAuthenticated,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

// ===== Hook =====

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within CartProvider");
  }
  return context;
}