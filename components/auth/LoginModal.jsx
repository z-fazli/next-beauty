// components/auth/LoginModal.jsx
"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { MdClose } from "react-icons/md";
import { useAuth } from "@/context/AuthContext";
import {
  toEnglishDigits,
  normalizePhone,
  isValidIranianPhone,
} from "@/lib/persian";
import { useAuthModal } from "@/hooks/useAuthModal";
import userIcon from "@/public/images/user.png";

const INITIAL_FORM = { phone: "", password: "", remember: false };

const LoginModal = ({ isOpen, onClose, onSwitchToRegister }) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, authenticating, isAuthenticated } = useAuth();
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [error, setError] = useState("");
  const submittingRef = useRef(false);

  // ⭐ خواندن مسیر redirect از URL
  const redirectTo = searchParams?.get("redirect") || null;

  const resetState = useCallback(() => {
    setFormData(INITIAL_FORM);
    setError("");
  }, []);

  const { firstInputRef } = useAuthModal({
    isOpen,
    onClose,
    isAuthenticated,
    resetState,
  });

  // ⭐ بعد از لاگین موفق، به مسیر اصلی برگرد
  useEffect(() => {
    if (isAuthenticated && isOpen) {
      onClose?.();
      if (redirectTo) {
        router.push(redirectTo);
      }
    }
  }, [isAuthenticated, isOpen, redirectTo, router, onClose]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    let finalValue = type === "checkbox" ? checked : value;
    if (name === "phone") finalValue = toEnglishDigits(value);

    setFormData((prev) => ({ ...prev, [name]: finalValue }));
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (submittingRef.current || authenticating) return;

    setError("");

    if (!formData.phone.trim()) {
      setError("لطفاً شماره تلفن را وارد کنید");
      return;
    }
    if (!isValidIranianPhone(formData.phone)) {
      setError("شماره تلفن نامعتبر است");
      return;
    }
    if (!formData.password) {
      setError("لطفاً رمز عبور را وارد کنید");
      return;
    }

    submittingRef.current = true;

    try {
      const result = await login(
        normalizePhone(formData.phone),
        formData.password
      );

      if (!result?.success) {
        setError(result?.message || "شماره تلفن یا رمز عبور اشتباه است");
      }
      // موفقیت توسط useEffect بالا handle می‌شود
    } catch (err) {
      console.error("Login error:", err);
      setError("خطا در برقراری ارتباط با سرور");
    } finally {
      submittingRef.current = false;
    }
  };

  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center px-4"
      role="dialog"
      aria-modal="true"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg rounded-2xl bg-white shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-5 sticky top-0 bg-white z-10">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-11 h-11 rounded-full bg-header3">
              <Image src={userIcon} alt="user" width={22} height={22} />
            </div>
            <div>
              <h2 className="font-Vazir-Bold text-lg text-zinc-800">
                ورود به حساب کاربری
              </h2>
              <p className="font-Vazir-Medium text-xs text-zinc-500 mt-1">
                برای ورود شماره تلفن خود را وارد کنید
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1 hover:bg-header3 transition"
            aria-label="بستن"
          >
            <MdClose className="text-3xl text-zinc-600" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-6" noValidate>
          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm font-Vazir-Medium">
              {error}
            </div>
          )}

          {/* ⭐ نمایش پیام راهنما اگر از صفحه محافظت‌شده آمده */}
          {redirectTo && (
            <div className="mb-4 p-3 rounded-xl bg-blue-50 border border-blue-200 text-blue-700 text-sm font-Vazir-Medium">
              برای دسترسی به این صفحه، لطفاً وارد شوید
            </div>
          )}

          <div className="mb-4">
            <label className="block mb-2 text-sm font-Vazir-Medium text-zinc-700">
              شماره تلفن <span className="text-red-500">*</span>
            </label>
            <input
              ref={firstInputRef}
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              disabled={authenticating}
              autoComplete="tel"
              inputMode="numeric"
              dir="ltr"
              className="w-full h-12 rounded-xl border border-btnLink1 px-4 outline-none focus:border-btn focus:ring-2 focus:ring-btn/20 transition font-Vazir-Medium disabled:opacity-50"
              placeholder="۰۹۱۲۳۴۵۶۷۸۹"
            />
          </div>

          <div className="mb-3">
            <label className="block mb-2 text-sm font-Vazir-Medium text-zinc-700">
              رمز عبور <span className="text-red-500">*</span>
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              disabled={authenticating}
              autoComplete="current-password"
              className="w-full h-12 rounded-xl border border-btnLink1 px-4 outline-none focus:border-btn focus:ring-2 focus:ring-btn/20 transition font-Vazir-Medium disabled:opacity-50"
              placeholder="رمز عبور"
            />
          </div>

          <div className="flex items-center justify-between mb-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                name="remember"
                checked={formData.remember}
                onChange={handleChange}
                className="w-4 h-4 accent-btn"
              />
              <span className="text-sm font-Vazir-Medium text-zinc-700">
                مرا به خاطر بسپار
              </span>
            </label>
            <button
              type="button"
              className="text-sm text-btn hover:underline font-Vazir-Medium"
            >
              رمز عبور را فراموش کردم
            </button>
          </div>

          <button
            type="submit"
            disabled={authenticating}
            className="w-full h-12 rounded-xl bg-btn text-white font-Vazir-Bold hover:opacity-90 transition active:scale-[0.98] shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {authenticating ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                در حال ورود...
              </>
            ) : (
              "ورود"
            )}
          </button>
        </form>

        <div className="border-t border-zinc-200 bg-zinc-50 px-6 py-5 text-center">
          <p className="text-sm text-zinc-600 font-Vazir-Medium">
            هنوز حساب کاربری ندارید؟
          </p>
          <button
            type="button"
            onClick={onSwitchToRegister}
            className="mt-3 w-full h-11 rounded-xl border border-btn text-btn font-Vazir-Bold hover:bg-btn hover:text-white transition"
          >
            ایجاد حساب کاربری
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginModal;