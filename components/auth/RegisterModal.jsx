// components/auth/RegisterModal.jsx
"use client";

import { useState, useCallback, useRef } from "react";
import Image from "next/image";
import { MdClose } from "react-icons/md";
import { useAuth } from "@/context/AuthContext";
import {
  toEnglishDigits,
  normalizePhone,
  isValidIranianPhone,
} from "@/lib/persian";
import { useAuthModal } from "@/hooks/useAuthModal";
import userIcon from "@/public/images/user.png";

const INITIAL_FORM = {
  name: "",
  email: "",
  phone: "",
  password: "",
  password_confirmation: "",
};

const RegisterModal = ({ isOpen, onClose, onSwitchToLogin }) => {
  const { register, authenticating, isAuthenticated } = useAuth();
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [error, setError] = useState("");
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const submittingRef = useRef(false);

  const resetState = useCallback(() => {
    setFormData(INITIAL_FORM);
    setError("");
    setErrors({});
    setShowPassword(false);
  }, []);

  const { firstInputRef } = useAuthModal({
    isOpen,
    onClose,
    isAuthenticated,
    resetState,
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    let finalValue = value;
    if (name === "phone") finalValue = toEnglishDigits(value);

    setFormData((prev) => ({ ...prev, [name]: finalValue }));

    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (submittingRef.current || authenticating) return;

    setError("");
    setErrors({});

    // اعتبارسنجی
    if (!formData.name.trim()) {
      setError("لطفاً نام و نام خانوادگی را وارد کنید");
      return;
    }
    if (!formData.phone.trim()) {
      setError("لطفاً شماره تلفن را وارد کنید");
      return;
    }
    if (!isValidIranianPhone(formData.phone)) {
      setError("شماره تلفن باید ۱۱ رقم و با ۰۹ شروع شود");
      return;
    }
    if (formData.password !== formData.password_confirmation) {
      setError("رمز عبور و تکرار آن یکسان نیستند");
      return;
    }
    if (formData.password.length < 6) {
      setError("رمز عبور باید حداقل ۶ کاراکتر باشد");
      return;
    }

    submittingRef.current = true;

    try {
      // ⭐ register در AuthContext شما آبجکت می‌گیرد (درست است)
      const result = await register({
        name: formData.name,
        email: formData.email || null,
        phone: normalizePhone(formData.phone),
        password: formData.password,
        password_confirmation: formData.password_confirmation,
      });

      if (!result?.success) {
        setError(result?.message || "خطا در ثبت‌نام");
        if (result?.errors) setErrors(result.errors);
      }
    } catch (err) {
      console.error("Register error:", err);
      setError("خطا در برقراری ارتباط با سرور");
    } finally {
      submittingRef.current = false;
    }
  };

  const fieldError = (name) => {
    const err = errors[name];
    if (!err) return null;
    return Array.isArray(err) ? err : err;
  };

  if (!isOpen) return null;

  const baseInputClass =
    "w-full h-12 rounded-xl border px-4 outline-none focus:ring-2 transition font-Vazir-Medium disabled:opacity-50";
  const inputBorderClass = (hasError) =>
    hasError
      ? "border-red-400 focus:border-red-500 focus:ring-red-200"
      : "border-btnLink1 focus:border-btn focus:ring-btn/20";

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
                ایجاد حساب کاربری
              </h2>
              <p className="font-Vazir-Medium text-xs text-zinc-500 mt-1">
                برای ثبت‌نام اطلاعات زیر را تکمیل کنید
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

          {/* Name */}
          <div className="mb-4">
            <label className="block mb-2 text-sm font-Vazir-Medium text-zinc-700">
              نام و نام خانوادگی <span className="text-red-500">*</span>
            </label>
            <input
              ref={firstInputRef}
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              disabled={authenticating}
              autoComplete="name"
              className={`${baseInputClass} ${inputBorderClass(fieldError("name"))}`}
              placeholder="نام کامل"
            />
            {fieldError("name") && (
              <p className="mt-1 text-xs text-red-600 font-Vazir-Medium">
                {fieldError("name")}
              </p>
            )}
          </div>

          {/* Email */}
          <div className="mb-4">
            <label className="block mb-2 text-sm font-Vazir-Medium text-zinc-700">
              ایمیل
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              disabled={authenticating}
              autoComplete="email"
              className={`${baseInputClass} ${inputBorderClass(fieldError("email"))}`}
              placeholder="example@email.com"
              dir="ltr"
            />
            {fieldError("email") && (
              <p className="mt-1 text-xs text-red-600 font-Vazir-Medium">
                {fieldError("email")}
              </p>
            )}
          </div>

          {/* Phone */}
          <div className="mb-4">
            <label className="block mb-2 text-sm font-Vazir-Medium text-zinc-700">
              شماره تلفن <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              disabled={authenticating}
              autoComplete="tel"
              inputMode="numeric"
              className={`${baseInputClass} ${inputBorderClass(fieldError("phone"))}`}
              placeholder="۰۹۱۲۳۴۵۶۷۸۹"
              dir="ltr"
            />
            {fieldError("phone") && (
              <p className="mt-1 text-xs text-red-600 font-Vazir-Medium">
                {fieldError("phone")}
              </p>
            )}
          </div>

          {/* Password */}
          <div className="mb-4">
            <label className="block mb-2 text-sm font-Vazir-Medium text-zinc-700">
              رمز عبور <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                disabled={authenticating}
                autoComplete="new-password"
                className={`${baseInputClass} pl-16 ${inputBorderClass(fieldError("password"))}`}
                placeholder="حداقل ۶ کاراکتر"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-zinc-500 hover:text-zinc-700 font-Vazir-Medium px-2"
              >
                {showPassword ? "مخفی" : "نمایش"}
              </button>
            </div>
            {fieldError("password") && (
              <p className="mt-1 text-xs text-red-600 font-Vazir-Medium">
                {fieldError("password")}
              </p>
            )}
          </div>

          {/* Confirm Password */}
          <div className="mb-6">
            <label className="block mb-2 text-sm font-Vazir-Medium text-zinc-700">
              تکرار رمز عبور <span className="text-red-500">*</span>
            </label>
            <input
              type={showPassword ? "text" : "password"}
              name="password_confirmation"
              value={formData.password_confirmation}
              onChange={handleChange}
              disabled={authenticating}
              autoComplete="new-password"
              className={`${baseInputClass} ${inputBorderClass(fieldError("password_confirmation"))}`}
              placeholder="تکرار رمز عبور"
            />
            {fieldError("password_confirmation") && (
              <p className="mt-1 text-xs text-red-600 font-Vazir-Medium">
                {fieldError("password_confirmation")}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={authenticating}
            className="w-full h-12 rounded-xl bg-btn text-white font-Vazir-Bold hover:opacity-90 transition active:scale-[0.98] shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {authenticating ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                در حال ثبت‌نام...
              </>
            ) : (
              "ثبت‌نام"
            )}
          </button>
        </form>

        <div className="border-t border-zinc-200 bg-zinc-50 px-6 py-5 text-center">
          <p className="text-sm text-zinc-600 font-Vazir-Medium">
            قبلاً ثبت‌نام کرده‌اید؟
          </p>
          <button
            type="button"
            onClick={onSwitchToLogin}
            className="mt-3 w-full h-11 rounded-xl border border-btn text-btn font-Vazir-Bold hover:bg-btn hover:text-white transition"
          >
            ورود به حساب
          </button>
        </div>
      </div>
    </div>
  );
};

export default RegisterModal;