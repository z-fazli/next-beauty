"use client";

import heartIcon from "@/public/images/heart.png";
import compareIcon from "@/public/images/compare.png";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { useCompare } from "@/context/CompareContext";
import { useFavorites } from "@/context/FavoritesContext";

const MobileNavbar = ({ closeMenu }) => {
  const pathname = usePathname();

  // ✅ اتصال به Context ها
  const { compareList, removeFromCompare, max } = useCompare();
  const { favorites, removeFavorite } = useFavorites();

  // ✅ برای جلوگیری از hydration mismatch
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const getLinkClass = (href) =>
    pathname === href
      ? "text-btn font-Vazir-Bold"
      : "text-zinc-800 font-Vazir-Medium";

  return (
    <ul className="flex flex-col flex-start gap-1">
      <li className="nav-item">
        <Link
          href="/"
          onClick={closeMenu}
          className={getLinkClass("/")}
        >
          صفحه اصلی
        </Link>
      </li>

      <li className="nav-item">
        <Link
          href="/shop"
          onClick={closeMenu}
          className={getLinkClass("/shop")}
        >
          فروشگاه
        </Link>
      </li>

      <li className="nav-item">
        <Link
          href="/blog"
          onClick={closeMenu}
          className={getLinkClass("/blog")}
        >
          بلاگ
        </Link>
      </li>

      <li className="nav-item">
        <Link
          href="/about-us"
          onClick={closeMenu}
          className={getLinkClass("/about-us")}
        >
          درباره ما
        </Link>
      </li>

      <li className="nav-item">
        <Link
          href="/contact-us"
          onClick={closeMenu}
          className={getLinkClass("/contact-us")}
        >
          ارتباط با ما
        </Link>
      </li>

      {/* ✅ آیتم علاقه‌مندی‌ها با badge شمارنده */}
      <li className="nav-item">
        <Link
          href="/favorites"
          onClick={closeMenu}
          className={`${getLinkClass("/favorites")} flex items-center gap-2`}
        >
          <div className="relative inline-block">
            <Image
              src={heartIcon}
              alt="علاقه‌مندی‌ها"
              width={20}
              height={20}
              className="object-contain"
            />
            {mounted && favorites.length > 0 && (
              <span className="absolute -top-2 -right-3 bg-btn text-white text-[10px] min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center font-Vazir-Bold">
                {favorites.length}
              </span>
            )}
          </div>
          <span>علاقه‌مندی‌ها</span>
        </Link>
      </li>

      {/* ✅ آیتم مقایسه با badge شمارنده */}
      <li className="nav-item">
        <Link
          href="/compare"
          onClick={closeMenu}
          className={`${getLinkClass("/compare")} flex items-center gap-2`}
        >
          <div className="relative inline-block">
            <Image
              src={compareIcon}
              alt="مقایسه"
              width={22}
              height={22}
              className="object-contain"
            />
            {mounted && compareList.length > 0 && (
              <span className="absolute -top-2 -right-3 bg-btn text-white text-[10px] min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center font-Vazir-Bold">
                {compareList.length}
              </span>
            )}
          </div>
          <span>مقایسه</span>
        </Link>
      </li>
    </ul>
  );
};

export default MobileNavbar;