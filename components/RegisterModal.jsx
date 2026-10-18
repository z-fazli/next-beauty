// components/auth/RegisterModal.jsx
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { MdClose } from "react-icons/md";
import { useAuth } from "@/context/AuthContext";

import userIcon from "@/public/images/user.png";

const RegisterModal = ({ isOpen, onClose, onSwitchToLogin }) => {
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    password_confirmation: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isOpen) {
      setFormData({
        name: "",
        email: "",
        phone: "",
        password: "",
        password_confirmation: "",
      });
      setError("");
      setErrors({});
      setLoading(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isOpen]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setErrors({});

    if (formData.password !== formData.password_confirmation) {
      setError("رمز عبور و تکرار آن یکسان نیستند");
      return;
    }

    setLoading(true);
    const result = await register(formData);
    setLoading(false);

    if (result.success) {
      onClose();
    } else {
      setError(result.message);
      if (result.errors) {
        setErrors(result.errors);
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-200 bg-black/50 backdrop-blur-sm flex items-center justify-center px-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg rounded-2xl bg-white shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-5 sticky top-0 bg-white">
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
          <button onClick={onClose} className="rounded-full p-1 hover:bg-header3 transition">
            <MdClose className="text-3xl text-zinc-600" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-6">
          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm font-Vazir-Medium">
              {error}
            </div>
          )}

          {/* Name */}
          <div className="mb-4">
            <label className="block mb-2 text-sm font-Vazir-Medium text-zinc-700">
              نام و نام خانوادگی
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              disabled={loading}
              className={`w-full h-12 rounded-xl border px-4 outline-none focus:ring-2 transition font-Vazir-Medium disabled:opacity-50 ${
                errors.name ? "border-red-400" : "border-btnLink1"
              } focus:border-btn focus:ring-btn/20`}
              placeholder="نام کامل"
            />
            {errors.name && (
              <p className="mt-1 text-xs text-red-600">{errors.name}</p>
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
              disabled={loading}
              className={`w-full h-12 rounded-xl border px-4 outline-none focus:ring-2 transition font-Vazir-Medium disabled:opacity-50 ${
                errors.email ? "border-red-400" : "border-btnLink1"
              } focus:border-btn focus:ring-btn/20`}
              placeholder="example@email.com"
            />
            {errors.email && (
              <p className="mt-1 text-xs text-red-600">{errors.email}</p>
            )}
          </div>

          {/* Phone */}
          <div className="mb-4">
            <label className="block mb-2 text-sm font-Vazir-Medium text-zinc-700">
              شماره تلفن
            </label>
            <input
              type="text"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              disabled={loading}
              className={`w-full h-12 rounded-xl border px-4 outline-none focus:ring-2 transition font-Vazir-Medium disabled:opacity-50 ${
                errors.phone ? "border-red-400" : "border-btnLink1"
              } focus:border-btn focus:ring-btn/20`}
              placeholder="09123456789"
            />
            {errors.phone && (
              <p className="mt-1 text-xs text-red-600">{errors.phone}</p>
            )}
          </div>

          {/* Password */}
          <div className="mb-4">
            <label className="block mb-2 text-sm font-Vazir-Medium text-zinc-700">
              رمز عبور
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              disabled={loading}
              className={`w-full h-12 rounded-xl border px-4 outline-none focus:ring-2 transition font-Vazir-Medium disabled:opacity-50 ${
                errors.password ? "border-red-400" : "border-btnLink1"
              } focus:border-btn focus:ring-btn/20`}
              placeholder="حداقل 8 کاراکتر"
            />
            {errors.password && (
              <p className="mt-1 text-xs text-red-600">{errors.password}</p>
            )}
          </div>

          {/* Confirm Password */}
          <div className="mb-6">
            <label className="block mb-2 text-sm font-Vazir-Medium text-zinc-700">
              تکرار رمز عبور
            </label>
            <input
              type="password"
              name="password_confirmation"
              value={formData.password_confirmation}
              onChange={handleChange}
              disabled={loading}
              className="w-full h-12 rounded-xl border border-btnLink1 px-4 outline-none focus:border-btn focus:ring-2 focus:ring-btn/20 transition font-Vazir-Medium disabled:opacity-50"
              placeholder="تکرار رمز عبور"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 rounded-xl bg-btn text-white font-Vazir-Bold hover:opacity-90 transition active:scale-[0.98] shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "در حال ثبت‌نام..." : "ثبت‌نام"}
          </button>
        </form>

        <div className="border-t border-zinc-200 bg-zinc-50 px-6 py-5 text-center">
          <p className="text-sm text-zinc-600 font-Vazir-Medium">
            قبلاً ثبت‌نام کرده‌اید؟
          </p>
          <button
            type="button"
            onClick={() => {
              onClose();
              onSwitchToLogin?.();
            }}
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