"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useLoginModal } from "@/context/LoginModalContext";
import { useAuth } from "@/context/AuthContext";
import {
  MdClose,
  MdLogout,
  MdAdminPanelSettings,
  MdPerson,
  MdShoppingBag,
  MdFavorite,
} from "react-icons/md";
import { FaUser } from "react-icons/fa";
import MobileSearch from "@/components/MobileSearch";
import MobileNavbar from "@/components/MobileNavbar";
import Categories from "@/components/Categories";

const MobileMenu = ({ closeMenu, isOpen }) => {
  // ✅ تب‌ها
  const [menuNavbar, setMenuNavbar] = useState(true);
  const [categoryMenu, setCategoryMenu] = useState(false);

  const pathname = usePathname();
  const router = useRouter();
  const { openLogin } = useLoginModal();
  const { user, isAuthenticated, isAdmin, logout, loading } = useAuth();

  // ✅ هندلرهای تب
  const handleMenuNavbar = () => {
    setMenuNavbar(true);
    setCategoryMenu(false);
  };

  const handleCategoryMenu = () => {
    setMenuNavbar(false);
    setCategoryMenu(true);
  };

  // ✅ باز کردن مودال ورود و بستن منو
  const handleLoginClick = () => {
    openLogin();
    closeMenu();
  };

  // ✅ خروج از حساب
  const handleLogout = async () => {
    if (confirm("آیا مطمئن هستید که می‌خواهید خارج شوید؟")) {
      await logout();
      closeMenu();
      router.push("/");
    }
  };

  // ✅ بستن منو هنگام تغییر مسیر
  useEffect(() => {
    if (isOpen) {
      closeMenu();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  // ✅ ریست تب‌ها هنگام بسته شدن
  useEffect(() => {
    if (!isOpen) {
      setMenuNavbar(true);
      setCategoryMenu(false);
    }
  }, [isOpen]);

  return (
    <div
      className={`
        fixed top-0 right-0 h-screen w-80 max-w-[85vw] bg-mobileMenu
        z-50 transform transition-transform duration-300
        flex flex-col shadow-2xl
        ${isOpen ? "translate-x-0" : "translate-x-full"}
      `}
    >
      {/* ۱. سرچ */}
      <MobileSearch closeMenu={closeMenu} />

      {/* ۲. بخش کاربر */}
      <div className="px-4 py-3 border-b border-gray-200 bg-white shrink-0">
        {loading ? (
          // حالت لودینگ
          <div className="space-y-2 animate-pulse">
            <div className="h-12 bg-gray-200 rounded-xl" />
            <div className="grid grid-cols-3 gap-1.5">
              <div className="h-12 bg-gray-200 rounded-lg" />
              <div className="h-12 bg-gray-200 rounded-lg" />
              <div className="h-12 bg-gray-200 rounded-lg" />
            </div>
          </div>
        ) : isAuthenticated ? (
          // ✅ لاگین کرده
          <div className="space-y-2">
            {/* اطلاعات کاربر */}
            <div className="flex items-center gap-3 p-2.5 bg-gradient-to-l from-header3/40 to-header3/10 rounded-xl">
              <div className="size-10 rounded-full bg-header3 flex items-center justify-center shrink-0">
                <MdPerson className="text-zinc-700 text-lg" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-Vazir-Bold text-sm text-zinc-800 truncate">
                  {user?.name}
                </p>
                <p className="text-xs text-gray-500 truncate mt-0.5">
                  {user?.email || user?.phone}
                </p>
              </div>
              {isAdmin && (
                <span className="text-[10px] font-Vazir-Bold bg-btn text-white px-2 py-0.5 rounded-full shrink-0">
                  ادمین
                </span>
              )}
            </div>

            {/* لینک‌های سریع */}
            <div className="grid grid-cols-3 gap-1.5">
              <Link
                href="/profile"
                onClick={closeMenu}
                className="flex flex-col items-center justify-center gap-1 py-2 px-1 bg-gray-50 hover:bg-header3 rounded-lg transition group"
              >
                <MdPerson className="text-zinc-600 group-hover:scale-110 transition-transform" />
                <span className="text-[10px] font-Vazir-Medium text-zinc-700">
                  پروفایل
                </span>
              </Link>
              <Link
                href="/orders"
                onClick={closeMenu}
                className="flex flex-col items-center justify-center gap-1 py-2 px-1 bg-gray-50 hover:bg-header3 rounded-lg transition group"
              >
                <MdShoppingBag className="text-zinc-600 group-hover:scale-110 transition-transform" />
                <span className="text-[10px] font-Vazir-Medium text-zinc-700">
                  سفارش‌ها
                </span>
              </Link>
              <Link
                href="/wishlist"
                onClick={closeMenu}
                className="flex flex-col items-center justify-center gap-1 py-2 px-1 bg-gray-50 hover:bg-header3 rounded-lg transition group"
              >
                <MdFavorite className="text-zinc-600 group-hover:scale-110 transition-transform" />
                <span className="text-[10px] font-Vazir-Medium text-zinc-700">
                  علاقه‌ها
                </span>
              </Link>
            </div>

            {/* دکمه‌های ادمین و خروج */}
            <div
              className={`grid ${
                isAdmin ? "grid-cols-2" : "grid-cols-1"
              } gap-1.5`}
            >
              {isAdmin && (
                <Link
                  href="/admin"
                  onClick={closeMenu}
                  className="flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-Vazir-Bold text-btn bg-btn/10 hover:bg-btn/20 rounded-lg transition"
                >
                  <MdAdminPanelSettings className="text-base" />
                  پنل مدیریت
                </Link>
              )}
              <button
                onClick={handleLogout}
                className="flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-Vazir-Medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition"
              >
                <MdLogout className="text-base" />
                خروج از حساب
              </button>
            </div>
          </div>
        ) : (
          // ❌ لاگین نکرده
          <button
            onClick={handleLoginClick}
            className="w-full h-11 rounded-xl bg-btn text-white font-Vazir-Bold hover:opacity-90 transition flex items-center justify-center gap-2 shadow-sm active:scale-[0.98]"
          >
            <FaUser />
            ورود / ثبت‌نام
          </button>
        )}
      </div>

      {/* ۳. تب‌ها */}
      <div className="flex justify-center items-center w-full h-14 bg-gray-300 shrink-0">
        <button
          onClick={handleMenuNavbar}
          className={`text-sm font-Vazir-Medium w-full h-full border-b-[3px] cursor-pointer transition-all ${
            menuNavbar
              ? "bg-btnLink1 text-btn border-btn font-Vazir-Bold"
              : "bg-header text-gray-700 border-transparent hover:text-gray-900"
          }`}
        >
          فهرست
        </button>
        <button
          onClick={handleCategoryMenu}
          className={`text-sm font-Vazir-Medium w-full h-full border-b-[3px] cursor-pointer transition-all ${
            categoryMenu
              ? "bg-btnLink1 text-btn border-btn font-Vazir-Bold"
              : "bg-header text-gray-700 border-transparent hover:text-gray-900"
          }`}
        >
          دسته بندی ها
        </button>
      </div>

      {/* ۴. محتوای اصلی (با اسکرول) */}
      <div className="flex-1 overflow-y-auto">
        {menuNavbar && <MobileNavbar closeMenu={closeMenu} />}
        {categoryMenu && <Categories closeMenu={closeMenu} />}
      </div>

      {/* ۵. دکمه بستن (ثابت در پایین) */}
      <div className="flex justify-center my-3 shrink-0">
        <button
          onClick={closeMenu}
          className="flex items-center justify-center gap-2 text-zinc-700 bg-btnLink1 hover:bg-btnLink1/80 font-Vazir-Medium w-1/2 h-12 rounded-lg cursor-pointer transition active:scale-[0.98]"
        >
          <span className="font-Vazir-Medium">بستن</span>
          <MdClose className="text-gray-500" size={20} />
        </button>
      </div>
    </div>
  );
};

export default MobileMenu;