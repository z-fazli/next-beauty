
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useLoginModal } from "@/context/LoginModalContext";
import { MdLock } from "react-icons/md";

export default function ProtectedRoute({
  children,
  requireAdmin = false,
  requireAuth = true,
  fallbackUrl = "/",
}) {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  const { openLogin } = useLoginModal();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    if (requireAuth && !isAuthenticated) {
      openLogin();
      return;
    }

    if (requireAdmin && !isAdmin) {
      router.replace(fallbackUrl);
    }
  }, [
    loading,
    isAuthenticated,
    isAdmin,
    router,
    requireAuth,
    requireAdmin,
    fallbackUrl,
    openLogin,
  ]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-btn border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="mt-4 text-zinc-600 font-Vazir-Medium">
            در حال بارگذاری...
          </p>
        </div>
      </div>
    );
  }

  if (requireAuth && !isAuthenticated) {
    return (
      <div
        className="min-h-[60vh] flex flex-col items-center justify-center px-4"
        dir="rtl"
      >
        <div className="bg-header3 w-24 h-24 rounded-full flex items-center justify-center mb-6">
          <MdLock className="text-5xl text-btn" />
        </div>

        <h2 className="font-Vazir-Bold text-2xl text-zinc-800 mb-3 text-center">
          برای دسترسی به این بخش وارد شوید
        </h2>

        <p className="text-zinc-500 mb-6 text-center max-w-md font-Vazir-Medium">
          لطفاً وارد حساب کاربری خود شوید
        </p>

        <button
          onClick={openLogin}
          className="bg-btn text-white px-8 py-3 rounded-xl font-Vazir-Bold hover:opacity-90 transition active:scale-[0.98]"
        >
          ورود / ثبت‌نام
        </button>
      </div>
    );
  }

  if (requireAdmin && !isAdmin) return null;

  return <>{children}</>;
}
