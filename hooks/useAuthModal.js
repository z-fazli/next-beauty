// hooks/useAuthModal.js
"use client";

import { useEffect, useRef, useCallback } from "react";

export function useAuthModal({
  isOpen,
  onClose,
  isAuthenticated,
  resetState,
}) {
  const prevAuthRef = useRef(isAuthenticated);
  const firstInputRef = useRef(null);
  const isResettingRef = useRef(false);

  // ریست state فقط یک بار هنگام بسته شدن مودال
  useEffect(() => {
    if (!isOpen) {
      isResettingRef.current = true;
      resetState();
      // بعد از یک tick، دوباره اجازه تغییر می‌دهیم
      setTimeout(() => {
        isResettingRef.current = false;
      }, 0);
    }
  }, [isOpen, resetState]);

  // قفل اسکرول بدن
  useEffect(() => {
    if (typeof document === "undefined") return;
    if (isOpen) {
      const scrollbarWidth =
        window.innerWidth - document.documentElement.clientWidth;
      document.body.style.overflow = "hidden";
      if (scrollbarWidth > 0) {
        document.body.style.paddingRight = `${scrollbarWidth}px`;
      }
    } else {
      document.body.style.overflow = "";
      document.body.style.paddingRight = "";
    }
    return () => {
      document.body.style.overflow = "";
      document.body.style.paddingRight = "";
    };
  }, [isOpen]);

  // بستن با Escape
  useEffect(() => {
    if (!isOpen) return;
    const handleEscape = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [isOpen, onClose]);

  // بستن مودال فقط وقتی auth تازه true شده (نه قبلاً true بوده)
  useEffect(() => {
    if (isAuthenticated && !prevAuthRef.current && isOpen) {
      onClose();
    }
    prevAuthRef.current = isAuthenticated;
  }, [isAuthenticated, isOpen, onClose]);

  // فوکوس خودکار روی اولین input
  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(() => {
      if (firstInputRef.current && document.activeElement !== firstInputRef.current) {
        firstInputRef.current.focus();
      }
    }, 200);
    return () => clearTimeout(timer);
  }, [isOpen]);

  return { firstInputRef, isResettingRef };
}