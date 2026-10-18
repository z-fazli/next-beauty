// context/FavoritesContext.jsx
"use client";
import { createContext, useContext, useEffect, useState, useRef } from "react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext"; // ✅ جدید

const FavoritesContext = createContext(null);
const BASE_KEY = "favorites";
const MAX_FAVORITES = 50;

const getStorageKey = (userId) => {
  if (!userId) return null;
  return `${BASE_KEY}_user_${userId}`;
};

export function FavoritesProvider({ children }) {
  const { user, isAuthenticated } = useAuth();
  const toast = useToast(); // ✅ جدید

  // ref تا toggleFavorite به identity متغیر toast وابسته نباشد
  const toastRef = useRef(toast);
  useEffect(() => {
    toastRef.current = toast;
  });

  // rate-limit: جلوگیری از چند toast پشت‌سرهم
  const lastLoginToastRef = useRef(0);

  const [favorites, setFavorites] = useState([]);
  const [hydrated, setHydrated] = useState(false);
  const previousUserIdRef = useRef(null);

  // 📥 بارگذاری بر اساس userId
  useEffect(() => {
    const currentUserId = user?.id || null;

    if (previousUserIdRef.current !== currentUserId) {
      setFavorites([]);
      setHydrated(false);
      previousUserIdRef.current = currentUserId;
    }

    if (!isAuthenticated || !currentUserId) {
      setFavorites([]);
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

          setFavorites(unique.slice(0, MAX_FAVORITES));
        }
      }
    } catch (e) {
      console.error("خطا در خواندن علاقه‌مندی‌ها:", e);
    }
    setHydrated(true);
  }, [user?.id, isAuthenticated]);

  // 💾 ذخیره
  useEffect(() => {
    if (!hydrated || !isAuthenticated || !user?.id) return;

    const storageKey = getStorageKey(user.id);
    if (!storageKey) return;

    try {
      localStorage.setItem(storageKey, JSON.stringify(favorites));
    } catch (e) {
      console.error("خطا در ذخیره علاقه‌مندی‌ها:", e);
    }
  }, [favorites, hydrated, user?.id, isAuthenticated]);

  // ✅ Toggle با چک لاگین + toast
  const toggleFavorite = (product) => {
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
    const exists = favorites.some((p) => p.id === uniqueId);

    // ✅ چک حداکثر خارج از setFavorites (جلوگیری از double-toast در StrictMode)
    if (!exists && favorites.length >= MAX_FAVORITES) {
      toastRef.current.warning(
        `حداکثر ${MAX_FAVORITES} محصول می‌توانید به علاقه‌مندی‌ها اضافه کنید`
      );
      return false;
    }

    setFavorites((prev) => {
      const safePrev = Array.isArray(prev) ? prev : [];
      const found = safePrev.find((p) => p.id === uniqueId);
      if (found) {
        return safePrev.filter((p) => p.id !== uniqueId);
      }
      return [...safePrev, { ...product, id: uniqueId }];
    });
    return true;
  };

  const removeFavorite = (id) => {
    setFavorites((prev) => {
      const safePrev = Array.isArray(prev) ? prev : [];
      return safePrev.filter((p) => p.id !== id);
    });
  };

  const isFavorite = (id) => {
    if (!Array.isArray(favorites)) return false;
    return favorites.some((p) => p.id === id);
  };

  const clearFavorites = () => setFavorites([]);

  return (
    <FavoritesContext.Provider
      value={{
        favorites,
        toggleFavorite,
        removeFavorite,
        isFavorite,
        clearFavorites,
        count: favorites.length,
        hydrated,
        isAuthenticated,
      }}
    >
      {children}
    </FavoritesContext.Provider>
  );
}

export const useFavorites = () => {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error("useFavorites باید داخل FavoritesProvider باشد");
  return ctx;
};