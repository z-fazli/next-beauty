import React from "react";
import { Link, useLocation } from "react-router"; // <--- اصلاح ایمپورت
import cartIcon from "../Images/shopping-cart.png";
import IconWithBadge from "./IconWithBadge";
import { FaHome, FaThLarge, FaUser } from "react-icons/fa";

// کامپوننت ساده برای آیکون‌های SVG
// مسیر (path) را به صورت دستی دریافت می‌کند
const SimpleIcon = ({ icon: Icon, label, isActive, path, onClick }) => {
  return (
    <Link
      to={path}
      onClick={onClick}
      className={`flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors duration-200 ${
        isActive ? "text-btn" : "text-zinc-800 hover:text-black"
      }`}
    >
      <Icon className="text-xl" />
      <span className="text-xs font-medium">{label}</span>
    </Link>
  );
};

const MobileBottomNav = ({ onOpenLogin }) => {
  const location = useLocation();
  const cartCount = 3;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 md:hidden">
      <nav className="bg-header border-t border-gray-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)]">
        <div className="flex justify-around items-center h-16 px-2 font-Vazir-Medium">
          {/* 1. خانه - مسیر دقیق را اینجا بنویسید */}
          <SimpleIcon
            icon={FaHome}
            label="صفحه اصلی"
            path="/" // <--- مسیر دقیق صفحه اصلی
            isActive={
              location.pathname === "/" || location.pathname === "/home"
            }
          />

          {/* 2. دسته‌بندی - مسیر دقیق را اینجا بنویسید */}
          <SimpleIcon
            icon={FaThLarge}
            label="دسته‌بندی"
            path="/category" // <--- مسیر دقیق دسته‌بندی
            isActive={
              location.pathname === "/category" ||
              location.pathname === "/categories"
            }
          />

          {/* 3. سبد خرید */}
          <Link
            to="/shoppingCart"
            className="flex flex-col items-center justify-center w-full h-full space-y-1"
          >
            <IconWithBadge
              image={cartIcon}
              label="سبد خرید"
              count={cartCount}
            />
            <span
              className={`text-xs font-Vazir-Medium ${location.pathname === "/shoppingCart" ? "text-btn" : "text-zinc-800 hover:text-black"}`}
            >
              سبد خرید
            </span>
          </Link>

          {/* 4. پروفایل - مسیر دقیق را اینجا بنویسید */}
          <SimpleIcon
            icon={FaUser}
            label="پروفایل"
            path="#"
            onClick={(e) => {
              e.preventDefault();
              onOpenLogin();
            }}
            isActive={false}
          />
      
        </div>

        <div className="h-[env(safe-area-inset-bottom)] bg-white"></div>
      </nav>
    </div>
  );
};

export default MobileBottomNav;
