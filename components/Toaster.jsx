// components/Toaster.jsx
"use client";

import { Toaster as HotToaster } from "react-hot-toast";

/**
 * تنظیمات سراسری Toast برای کل پروژه
 * در layout.js mount می‌شود
 */
export default function Toaster() {
  return (
    <HotToaster
      position="top-left"
      gutter={8}
      toastOptions={{
        // استایل پیش‌فرض برای همه Toastها
        duration: 3000,
        style: {
          fontFamily: "Vazir, sans-serif",
          direction: "rtl",
          background: "#ffffff",
          color: "#27272a",
          border: "1px solid #e4e4e7",
          borderRadius: "12px",
          padding: "12px 16px",
          fontSize: "14px",
          fontWeight: 500,
          boxShadow:
            "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
          maxWidth: "400px",
        },
        // استایل موفقیت
        success: {
          iconTheme: {
            primary: "#10b981",
            secondary: "#ffffff",
          },
          style: {
            border: "1px solid #d1fae5",
            background: "#f0fdf4",
            color: "#065f46",
          },
        },
        // استایل خطا
        error: {
          iconTheme: {
            primary: "#ef4444",
            secondary: "#ffffff",
          },
          duration: 4000,
          style: {
            border: "1px solid #fecaca",
            background: "#fef2f2",
            color: "#991b1b",
          },
        },
        // استایل هشدار
        loading: {
          iconTheme: {
            primary: "#a08669", // رنگ btn پروژه شما
            secondary: "#ffffff",
          },
        },
      }}
    />
  );
}