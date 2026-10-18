// components/admin/AdminTopbar.jsx
"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { MdMenu, MdHome, MdNotifications } from "react-icons/md";

const pathTitles = {
  "/admin": "داشبورد",
  "/admin/product": "محصولات",
  "/admin/category": "دسته‌بندی‌ها",
  "/admin/brand": "برندها",
  "/admin/orders": "سفارشات",
  "/admin/users": "کاربران",
  "/admin/discounts": "تخفیف‌ها",
  "/admin/blog": "مقالات",
};

export default function AdminTopbar({ onMenuClick }) {
  const pathname = usePathname();

  const getTitle = () => {
    for (const [path, title] of Object.entries(pathTitles)) {
      if (path === "/admin" && pathname === "/admin") return title;
      if (path !== "/admin" && pathname.startsWith(path)) return title;
    }
    return "پنل مدیریت";
  };

  return (
    <header className="h-16 bg-btnLink1 border-b border-zinc-200 px-4 lg:px-6 flex items-center justify-between sticky top-0 z-10">
      <div className="flex items-center gap-3">
        {/* دکمه منو موبایل */}
        <button
          onClick={onMenuClick}
          className="lg:hidden size-10 flex items-center justify-center rounded-lg text-zinc-600 hover:bg-header3 transition"
          aria-label="منو"
        >
          <MdMenu className="text-2xl" />
        </button>

        <h1 className="text-lg font-Vazir-Bold text-zinc-800">
          {getTitle()}
        </h1>
      </div>

      <div className="flex items-center gap-2">
        {/* دکمه اعلان‌ها */}
        <button
          className="size-10 hidden sm:flex items-center justify-center rounded-lg text-zinc-600 hover:bg-header3 transition relative"
          aria-label="اعلان‌ها"
        >
          <MdNotifications className="text-xl" />
          <span className="absolute top-2 left-2 size-2 bg-red-500 rounded-full" />
        </button>

        {/* دکمه خانه */}
        <Link
          href="/"
          className="flex items-center gap-1.5 h-10 px-3 rounded-lg text-zinc-700 hover:bg-header3 font-Vazir-Medium text-sm transition"
        >
          <MdHome className="text-lg" />
          <span className="hidden sm:inline">مشاهده سایت</span>
        </Link>
      </div>
    </header>
  );
}