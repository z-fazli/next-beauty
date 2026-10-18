"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FaHome, FaThLarge, FaUser } from "react-icons/fa";
import { useLoginModal } from "@/context/LoginModalContext";
import { useCart } from "@/context/CartContext";
import cartIcon from "@/public/images/shopping-cart.png";
import IconWithBadge from "@/components/IconWithBadge";

const NavItem = ({ icon: Icon, label, href, isActive, onClick }) => {
  const className = `flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors duration-200 ${
    isActive ? "text-btn" : "text-zinc-800 hover:text-black"
  }`;

  const content = (
    <>
      <Icon className="text-xl" />
      <span className="text-xs font-Vazir-Medium">{label}</span>
    </>
  );

  if (onClick) {
    return (
      <button onClick={onClick} className={className} type="button">
        {content}
      </button>
    );
  }

  return (
    <Link href={href || "#"} className={className}>
      {content}
    </Link>
  );
};

const MobileBottomNav = () => {
  const pathname = usePathname();
  const { openLogin } = useLoginModal();
  const { cartCount } = useCart();

  const isActive = (paths) =>
    paths.some((p) => pathname === p || pathname.startsWith(p + "/"));

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 md:hidden">
      <nav className="bg-header border-t border-gray-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)]">
        <div className="flex justify-around items-center h-16 px-2">
          {/* 1. خانه */}
          <NavItem
            icon={FaHome}
            label="صفحه اصلی"
            href="/"
            isActive={isActive(["/", "/home"])}
          />

          {/* 2. دسته‌بندی */}
          <NavItem
            icon={FaThLarge}
            label="دسته‌بندی"
            href="/category"
            isActive={isActive(["/category", "/categories"])}
          />

          {/* ✅ 3. سبد خرید - href به IconWithBadge داده شد، نه به Link والد */}
          <Link
            href="/shopping-cart"
            className="flex flex-col items-center justify-center w-full h-full space-y-1"
          >
            <IconWithBadge
              image={cartIcon}
              label="سبد خرید"
              count={cartCount}
              as="div"  /* ✅ فقط تصویر + badge، بدون Link داخلی */
              wrapperClassName="relative"
              badgeClassName="-top-2 -right-2"
            />
            <span className="text-xs font-Vazir-Medium">سبد خرید</span>
          </Link>

          {/* 4. پروفایل */}
          <NavItem
            icon={FaUser}
            label="پروفایل"
            href="#"
            onClick={(e) => {
              e.preventDefault();
              openLogin();
            }}
            isActive={false}
          />
        </div>

        {/* Safe Area برای آیفون */}
        <div className="h-[env(safe-area-inset-bottom)] bg-white"></div>
      </nav>
    </div>
  );
};

export default MobileBottomNav;