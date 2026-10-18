// app/profile/layout.js
"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function ProfileLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, loading } = useAuth();

  useEffect(() => {
    if (loading) return;

    if (!isAuthenticated) {
      const url = new URL(window.location.origin);
      url.pathname = "/";
      url.searchParams.set("auth", "required");
      url.searchParams.set("redirect", pathname);
      router.replace(url.pathname + url.search);
    }
  }, [isAuthenticated, loading, pathname, router]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-btn border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-zinc-600 font-Vazir-Medium">
            در حال بررسی دسترسی...
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return <>{children}</>;
}