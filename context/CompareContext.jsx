// context/CompareContext.jsx
"use client";
import { createContext, useContext, useEffect, useState, useRef } from "react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext"; // ✅ جدید

const CompareContext = createContext(null);
const BASE_KEY = "compareList";
const MAX_COMPARE = 4;

const getStorageKey = (userId) => {
  if (!userId) return null;
  return `${BASE_KEY}_user_${userId}`;
};

export function CompareProvider({ children }) {
  const { user, isAuthenticated } = useAuth();
  const toast = useToast(); // ✅ جدید

  const toastRef = useRef(toast);
  useEffect(() => {
    toastRef.current = toast;
  });

  const lastLoginToastRef = useRef(0);

  const [compareList, setCompareList] = useState([]);
  const [hydrated, setHydrated] = useState(false);
  const previousUserIdRef = useRef(null);

  // 📥 بارگذاری بر اساس userId
  useEffect(() => {
    const currentUserId = user?.id || null;

    if (previousUserIdRef.current !== currentUserId) {
      setCompareList([]);
      setHydrated(false);
      previousUserIdRef.current = currentUserId;
    }

    if (!isAuthenticated || !currentUserId) {
      setCompareList([]);
      setHydrated(true);
      return;
    }

    const storageKey = getStorageKey(currentUserId);
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const migrated = parsed
            .filter((item) => item && typeof item === "object" && item.slug)
            .map((item) => ({
              ...item,
              id: item.slug,
            }));

          const unique = migrated.filter(
            (item, index, self) =>
              index === self.findIndex((t) => t.id === item.id)
          );

          setCompareList(unique.slice(0, MAX_COMPARE));
        }
      }
    } catch (e) {
      console.error("خطا در خواندن لیست مقایسه:", e);
    }
    setHydrated(true);
  }, [user?.id, isAuthenticated]);

  // 💾 ذخیره
  useEffect(() => {
    if (!hydrated || !isAuthenticated || !user?.id) return;

    const storageKey = getStorageKey(user.id);
    if (!storageKey) return;

    try {
      localStorage.setItem(storageKey, JSON.stringify(compareList));
    } catch (e) {
      console.error("خطا در ذخیره لیست مقایسه:", e);
    }
  }, [compareList, hydrated, user?.id, isAuthenticated]);

  // ✅ Toggle با چک لاگین + toast
  const toggleCompare = (product) => {
    if (!isAuthenticated) {
      const now = Date.now();
      if (now - lastLoginToastRef.current > 1500) {
        lastLoginToastRef.current = now;
        toastRef.current.warning("اول وارد سایت شوید"); // ✅ به‌جای console.warn
      }
      return false;
    }
    if (!product || !product.slug) return false;

    const uniqueId = product.slug;
    const exists = compareList.some((p) => p.id === uniqueId);

    // ✅ چک حداکثر خارج از setCompareList
    if (!exists && compareList.length >= MAX_COMPARE) {
      toastRef.current.warning(
        `حداکثر ${MAX_COMPARE} محصول قابل مقایسه است`
      );
      return false;
    }

    setCompareList((prev) => {
      const safePrev = Array.isArray(prev) ? prev : [];
      const found = safePrev.find((p) => p.id === uniqueId);
      if (found) {
        return safePrev.filter((p) => p.id !== uniqueId);
      }
      return [...safePrev, { ...product, id: uniqueId }];
    });
    return true;
  };

  const removeFromCompare = (id) => {
    setCompareList((prev) => {
      const safePrev = Array.isArray(prev) ? prev : [];
      return safePrev.filter((p) => p.id !== id);
    });
  };

  const isInCompare = (id) => {
    if (!Array.isArray(compareList)) return false;
    return compareList.some((p) => p.id === id);
  };

  const clearCompare = () => setCompareList([]);

  return (
    <CompareContext.Provider
      value={{
        compareList,
        toggleCompare,
        removeFromCompare,
        isInCompare,
        clearCompare,
        count: compareList.length,
        max: MAX_COMPARE,
        hydrated,
        isAuthenticated,
      }}
    >
      {children}
    </CompareContext.Provider>
  );
}

export const useCompare = () => {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error("useCompare باید داخل CompareProvider باشد");
  return ctx;
};