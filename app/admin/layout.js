// app/admin/layout.js
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { MdLock, MdMenu } from "react-icons/md";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminTopbar from "@/components/admin/AdminTopbar";

export default function AdminLayout({ children }) {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      router.replace("/?auth=required&redirect=/admin");
      return;
    }

    if (!user.is_admin) {
      router.replace("/?auth=forbidden");
      return;
    }

    setAuthorized(true);
    setChecking(false);
  }, [user, authLoading, router]);

  if (checking || authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg">
        <div className="text-center">
          <div className="size-12 border-4 border-btn border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-zinc-600 font-Vazir-Medium">در حال بررسی دسترسی...</p>
        </div>
      </div>
    );
  }

  if (!authorized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg p-4">
        <div className="max-w-md w-full bg-white rounded-2xl border border-zinc-200 p-8 text-center">
          <div className="size-16 mx-auto mb-4 rounded-full bg-red-50 flex items-center justify-center">
            <MdLock className="text-3xl text-red-600" />
          </div>
          <h2 className="text-xl font-Vazir-Bold text-zinc-800 mb-2">
            دسترسی غیرمجاز
          </h2>
          <p className="text-sm text-zinc-600 font-Vazir-Medium mb-6">
            شما به پنل مدیریت دسترسی ندارید.
          </p>
          <button
            onClick={() => router.push("/")}
            className="h-11 px-6 rounded-xl bg-btn text-white font-Vazir-Bold text-sm hover:opacity-90 transition"
          >
            بازگشت به خانه
          </button>
        </div>
      </div>
    );
  }

  return <AdminShell>{children}</AdminShell>;
}

// ===== Shell ادمین =====
function AdminShell({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-bg flex">
      {/* سایدبار دسکتاپ */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        <AdminSidebar />
      </aside>

      {/* سایدبار موبایل */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="absolute right-0 top-0 bottom-0 w-72 bg-white shadow-xl">
            <AdminSidebar onNavigate={() => setSidebarOpen(false)} />
          </aside>
        </div>
      )}

      {/* محتوای اصلی */}
      <div className="flex-1 flex flex-col min-w-0 ">
        <AdminTopbar onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}