"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useLoginModal } from "@/context/LoginModalContext";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { useConfirm } from "@/context/ConfirmContext";
import { useToast } from "@/context/ToastContext";
import logoImage from "@/public/images/brushes.png";
import userIcon from "@/public/images/user.png";
import menuBar from "@/public/images/menu-bar.png";
import shoppingCart from "@/public/images/shopping-cart.png";
import DesktopSearch from "@/components/DesktopSearch";
import MobileMenu from "@/components/MobileMenu";
import IconWithBadge from "@/components/IconWithBadge";
import ShoppingCartDrawer from "@/components/shoppingCart/ShoppingCartDrawer";
import { MdLogout, MdAdminPanelSettings } from "react-icons/md";
import { FaUser } from "react-icons/fa";

const Header = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const { openLogin } = useLoginModal();
  const { cartCount, openCartDrawer } = useCart();
  const {
    user,
    isAuthenticated,
    isAdmin,
    logout,
    loading: authLoading,
  } = useAuth();
  const confirm = useConfirm();
  const toast = useToast();

  const pathname = usePathname();
  const router = useRouter();
  const userMenuRef = useRef(null);

  useEffect(() => {
    setIsMobileMenuOpen(false);
    setShowUserMenu(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = isMobileMenuOpen ? "hidden" : "auto";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isMobileMenuOpen]);

  // بستن منوی کاربر با کلیک بیرون
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setShowUserMenu(false);
      }
    };
    if (showUserMenu) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showUserMenu]);

  // خروج از حساب با مودال سفارشی
  const handleLogout = async () => {
    const ok = await confirm({
      title: "خروج از حساب",
      message: "آیا مطمئن هستید که می‌خواهید خارج شوید؟",
      confirmText: "بله، خارج شو",
      cancelText: "انصراف",
      variant: "default",
    });

    if (ok) {
      await logout();
      setShowUserMenu(false);
      toast.success("با موفقیت از حساب خارج شدید");
      router.push("/");
    }
  };

  return (
    <>
    <header className="bg-header py-4 relative z-30">
      <div className="container mx-auto">
        <div className="flex items-center justify-between">
          {/* Hamburger Menu - فقط موبایل */}
          <div className="flex items-center justify-center gap-2 lg:hidden">
            <Image
              onClick={() => setIsMobileMenuOpen(true)}
              src={menuBar}
              alt="Menu"
              width={24}
              height={24}
              className="size-6 cursor-pointer"
            />
            <div
              onClick={() => setIsMobileMenuOpen(true)}
              className="font-Vazir-Medium text-zinc-800 text-lg cursor-pointer"
            >
              فهرست
            </div>
          </div>

          {/* Mobile Menu Overlay */}
          {isMobileMenuOpen && (
            <div
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-[2px] z-40 lg:hidden"
            />
          )}
          <MobileMenu
            closeMenu={() => setIsMobileMenuOpen(false)}
            isOpen={isMobileMenuOpen}
          />

          {/* Logo */}
          <Link
            href="/"
            className="logo hidden sm:flex items-center justify-center gap-1"
          >
            <Image
              src={logoImage}
              alt="Logo"
              width={60}
              height={60}
              className="size-12 md:size-15 object-contain"
            />
            <div className="flex flex-col text-center text-zinc-800">
              <h2 className="text-xl md:text-2xl lg:text-3xl font-Vazir-Bold">
                بیوتی شاپ
              </h2>
              <h4 className="font-Vazir-Medium text-xs lg:text-sm/tight mt-1.5">
                فروشگاه لوازم آرایشی
              </h4>
            </div>
          </Link>

          {/* Search Box - فقط دسکتاپ */}
          <DesktopSearch />

          {/* Shopping Cart با IconWithBadge */}
          <div className="relative sm:flex items-center justify-center lg:hidden">
            <IconWithBadge
              image={shoppingCart}
              label="سبد خرید"
              onClick={openCartDrawer}
              count={cartCount}
              wrapperClassName="size-8"
            />
          </div>

          {/* بخش کاربر */}
          {authLoading ? (
            // حالت لودینگ اولیه
            <div className="hidden lg:flex items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-gray-200 animate-pulse" />
              <div className="w-24 h-4 rounded bg-gray-200 animate-pulse" />
            </div>
          ) : isAuthenticated ? (
            // لاگین کرده - منوی کاربری
            <div className="hidden lg:block relative" ref={userMenuRef}>
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-2 px-3 py-2 rounded-full border border-btnLink1 hover:bg-header3 transition group"
              >
                <div className="size-7 rounded-full bg-header3 flex items-center justify-center overflow-hidden">
                  {user?.avatar ? (
                    <Image
                      src={user.avatar}
                      alt={user?.name || "User"}
                      width={28}
                      height={28}
                      className="object-cover"
                    />
                  ) : (
                    <FaUser className="text-sm text-zinc-700" />
                  )}
                </div>
                <span className="font-Vazir-Medium text-sm text-zinc-800 group-hover:text-zinc-600 max-w-[120px] truncate">
                  {user?.name || "حساب من"}
                </span>
                <svg
                  className={`size-4 text-zinc-600 transition-transform ${
                    showUserMenu ? "rotate-180" : ""
                  }`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>

              {/* Dropdown */}
              {showUserMenu && (
                <div className="absolute left-0 top-full mt-2 w-64 bg-white rounded-xl shadow-xl border border-gray-100 z-50 overflow-hidden">
                  {/* اطلاعات کاربر */}
                  <div className="px-4 py-3 border-b border-gray-100 bg-gradient-to-l from-header3/40 to-white">
                    <p className="font-Vazir-Bold text-sm text-zinc-800 truncate">
                      {user?.name}
                    </p>
                    <p className="text-xs text-gray-500 truncate mt-0.5">
                      {user?.email || user?.phone}
                    </p>
                  </div>

                  {/* لینک‌ها */}
                  <div className="py-1">
                    <Link
                      href="/profile"
                      onClick={() => setShowUserMenu(false)}
                      className="flex items-center gap-2 px-4 py-2.5 hover:bg-header3/50 text-sm font-Vazir-Medium text-zinc-700 transition"
                    >
                      <span>👤</span>
                      پروفایل من
                    </Link>

                    {/* ✅ سبد خرید - لینک درست با برچسب درست */}
                    <button
                      type="button"
                      onClick={() => {
                        setShowUserMenu(false);
                        openCartDrawer();
                      }}
                      className="w-full flex items-center gap-2 px-4 py-2.5 hover:bg-header3/50 text-sm font-Vazir-Medium text-zinc-700 transition"
                    >
                      <span>🛒</span>
                      سبد خرید
                    </button>

                    <Link
                      href="/favorites"
                      onClick={() => setShowUserMenu(false)}
                      className="flex items-center gap-2 px-4 py-2.5 hover:bg-header3/50 text-sm font-Vazir-Medium text-zinc-700 transition"
                    >
                      <span>❤️</span>
                      علاقه‌مندی‌ها
                    </Link>

                    {/* لینک مقایسه */}
                    <Link
                      href="/compare"
                      onClick={() => setShowUserMenu(false)}
                      className="flex items-center gap-2 px-4 py-2.5 hover:bg-header3/50 text-sm font-Vazir-Medium text-zinc-700 transition"
                    >
                      <span>⚖️</span>
                      مقایسه محصولات
                    </Link>

                    {/* لینک ادمین */}
                    {isAdmin && (
                      <>
                        <div className="border-t border-gray-100 my-1" />
                        <Link
                          href="/admin"
                          onClick={() => setShowUserMenu(false)}
                          className="flex items-center gap-2 px-4 py-2.5 hover:bg-header3/50 text-sm font-Vazir-Bold text-btn transition"
                        >
                          <MdAdminPanelSettings className="text-lg" />
                          پنل مدیریت
                        </Link>
                      </>
                    )}
                  </div>

                  {/* خروج */}
                  <div className="border-t border-gray-100">
                    <button
                      onClick={handleLogout}
                      className="w-full text-right px-4 py-2.5 hover:bg-btn/10 text-btn text-sm font-Vazir-Medium flex items-center gap-2 transition"
                    >
                      <MdLogout className="text-lg" />
                      خروج از حساب
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            // لاگین نکرده - دکمه ورود/ثبت‌نام
            <div className="hidden relative group lg:flex items-center justify-center gap-1 cursor-pointer">
              <Image
                onClick={openLogin}
                src={userIcon}
                alt="User"
                width={24}
                height={24}
                className="size-6"
              />
              <div
                onClick={openLogin}
                className="font-Vazir-Medium text-lg text-zinc-800 group-hover:text-zinc-600"
              >
                ورود/ثبت نام
              </div>

              <div className="absolute top-full right-1/2 translate-x-1/2 mt-1 bg-btn text-white text-xs font-Vazir-Thin px-2 py-1 rounded opacity-0 invisible group-hover:visible group-hover:opacity-100 transition-all duration-200 whitespace-nowrap">
                حساب کاربری من
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
    <ShoppingCartDrawer />
    </>
  );
};

export default Header;
