"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

import chevronDown from "@/public/images/chevron-down.png";

import Categories from "@/components/Categories";
import HeaderIcon from "@/components/HeaderIcon";

const DesktopHeader = () => {
  const [showCategory, setShowCategory] = useState(false);
  const timeOutRef = useRef(null);
  const pathname = usePathname();

  const handleMouseEnter = () => {
    if (timeOutRef.current) {
      clearTimeout(timeOutRef.current);
    }
    setShowCategory(true);
  };

  const handleMouseLeave = () => {
    timeOutRef.current = setTimeout(() => {
      setShowCategory(false);
    }, 400);
  };

  return (
    <div className="  w-full py-4 hidden lg:flex shadow shadow-btnLink1">
      <div className="container mx-auto">
        <div className="hidden lg:flex justify-between items-center">
          {/* Category Menu */}
          <div
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            className="relative flex items-center justify-center gap-2 cursor-pointer pr-4"
          >
            <Image
              src={chevronDown}
              alt="chevron Down"
              width={24}
              height={24}
              className={`transition-transform duration-200 size-5 ${
                showCategory ? "rotate-180" : ""
              }`}
            />

            <p className="font-Vazir-Medium text-zinc-800 text-base">
              دسته بندی محصولات
            </p>

            {showCategory && (
              <div
                className={`absolute top-full right-0 w-64 h-55 bg-white shadow-xl border border-btn rounded-lg p-2 z-50 transform transition-all duration-300 ease-out ${
                  showCategory
                    ? "opacity-100 translate-y-0 pointer-events-auto"
                    : "opacity-0 translate-y-2 pointer-events-none"
                }`}
              >
                <Categories />
              </div>
            )}
          </div>

          {/* Menu Navbar */}
          <ul className="flex items-center justify-center gap-5">
            <li className="menu-item">
              <Link
                href="/"
                className={
                  pathname === "/"
                    ? "text-btn font-Vazir-Bold"
                    : "text-zinc-800 font-Vazir-Medium"
                }
              >
                صفحه اصلی
              </Link>
            </li>
            <li className="menu-item">
              <Link
                href="/shop"
                className={
                  pathname === "/shop"
                    ? "text-btn font-Vazir-Bold"
                    : "text-zinc-800 font-Vazir-Medium"
                }
              >
                فروشگاه
              </Link>
            </li>
            <li className="menu-item">
              <Link
                href="/blog"
                className={
                  pathname === "/blog"
                    ? "text-btn font-Vazir-Bold"
                    : "text-zinc-800 font-Vazir-Medium"
                }
              >
                بلاگ
              </Link>
            </li>
            <li className="menu-item">
              <Link
                href="/about-us"
                className={
                  pathname === "/about-us"
                    ? "text-btn font-Vazir-Bold"
                    : "text-zinc-800 font-Vazir-Medium"
                }
              >
                درباره ما
              </Link>
            </li>
            <li className="menu-item">
              <Link
                href="/contact-us"
                className={
                  pathname === "/contact-us"
                    ? "text-btn font-Vazir-Bold"
                    : "text-zinc-800 font-Vazir-Medium"
                }
              >
                ارتباط با ما
              </Link>
            </li>
          </ul>

          {/* Icons Links */}
          <HeaderIcon />
        </div>
      </div>
    </div>
  );
};

export default DesktopHeader;