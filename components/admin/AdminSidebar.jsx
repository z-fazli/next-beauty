// components/admin/AdminSidebar.jsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  MdDashboard,
  MdInventory2,
  MdCategory,
  MdBrandingWatermark,
  MdShoppingBag,
  MdPeople,
  MdLocalOffer,
  MdMessage,
  MdComment,
  MdArticle,
  MdSettings,
  MdLogout,
} from "react-icons/md";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

const menuItems = [
  { href: "/admin", label: "داشبورد", icon: MdDashboard, exact: true },
  { href: "/admin/product", label: "محصولات", icon: MdInventory2 },
  { href: "/admin/category", label: "دسته‌بندی‌ها", icon: MdCategory },
  { href: "/admin/brand", label: "برندها", icon: MdBrandingWatermark },
  { href: "/admin/orders", label: "سفارشات", icon: MdShoppingBag },
  { href: "/admin/discounts", label: "تخفیف‌ها", icon: MdLocalOffer },
  { href: "/admin/users", label: "کاربران", icon: MdPeople },
  { href: "/admin/blog", label: "مقالات", icon: MdArticle },
  { href: "/admin/messages", label: "پیام‌ها", icon: MdMessage },
  { href: "/admin/comments", label: "نظرات", icon: MdComment },
];

export default function AdminSidebar({ onNavigate }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const router = useRouter();

  const isActive = (href, exact) => {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(href + "/");
  };

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  return (
    <div className="h-full bg-btnLink1 border-l border-btnLink1 flex flex-col">
      {/* لوگو */}
      <div className="h-16 px-5 flex items-center border-b border-btn border-dotted mx-5">
        <Link
          href="/admin"
          onClick={onNavigate}
          className="flex items-center gap-2"
        >
          <div className="size-10 rounded-xl bg-btn flex items-center justify-center text-white">
            <MdSettings className="text-xl" />
          </div>
          <div>
            <p className="font-Vazir-Bold text-zinc-800 text-sm">
              پنل مدیریت
            </p>
            <p className="text-xs text-zinc-500 font-Vazir-Light">
              فروشگاه آرایشی
            </p>
          </div>
        </Link>
      </div>

      {/* منو */}
      <nav className="flex-1 p-3 overflow-y-auto">
        <p className="px-3 py-2  font-Vazir-Bold text-zinc-600 uppercase">
          منوی اصلی
        </p>
        <ul className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href, item.exact);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl font-Vazir-Medium text-sm transition ${
                    active
                      ? "bg-btn text-white"
                      : "text-zinc-700 hover:bg-header3"
                  }`}
                >
                  <Icon className="text-xl shrink-0" />
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* کاربر + خروج */}
      <div className="p-3 border-t border-zinc-200">
        <div className="flex items-center gap-3 p-2 mb-2">
          <div className="size-10 rounded-full bg-header3 flex items-center justify-center text-btn font-Vazir-Bold">
            {user?.name?.charAt(0) || "A"}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-Vazir-Bold text-zinc-800 truncate">
              {user?.name}
            </p>
            <p className="text-xs text-zinc-500 font-Vazir-Light truncate">
              مدیر
            </p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-red-600 hover:bg-red-50 font-Vazir-Medium text-sm transition"
        >
          <MdLogout className="text-lg" />
          <span>خروج</span>
        </button>
      </div>
    </div>
  );
}