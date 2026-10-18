"use client";

import Image from "next/image";
import searchIcon from "@/public/images/search.png";
import warningIcon from "@/public/images/warning.png";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { useSearch } from "@/context/SearchContext";

const DesktopSearch = () => {
  const [isFocused, setIsFocused] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const { search } = useSearch();
  const pathname = usePathname();

  // ✅ با هر تغییر مسیر (ورود به صفحه جدید)، نوار جستجو خالی می‌شود
  useEffect(() => {
    setSearchValue("");
  }, [pathname]);

  const handleSearch = () => {
    if (!searchValue.trim()) {
      setShowTooltip(true);
      setTimeout(() => setShowTooltip(false), 2500);
      return;
    }
    search(searchValue);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleSearch();
  };

  return (
    <div className="searchBox hidden lg:block relative w-96 h-11 bg-white rounded-lg font-Vazir-Medium text-zinc-800 p-1 mx-auto">
      <input
        onChange={(e) => {
          setSearchValue(e.target.value);
          setShowTooltip(false);
        }}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        onKeyDown={handleKeyDown}
        type="text"
        value={searchValue}
        placeholder="جستجوی محصولات"
        className="w-full h-full px-3 bg-transparent outline-none"
      />
      <button
        type="button"
        onClick={handleSearch}
        className="w-12 h-11 absolute left-0 top-0 bg-btnLink1 rounded-l-lg flex items-center justify-center hover:bg-btn transition-colors"
        aria-label="جستجو"
      >
        <Image
          src={searchIcon}
          alt="Search Icon"
          width={24}
          height={24}
          className="size-5"
        />
      </button>

      {/* Tooltip: وقتی فوکوس هست ولی چیزی تایپ نشده */}
      {isFocused && searchValue === "" && (
        <div className="absolute right-4 top-full mt-3 bg-white text-gray-700 border border-gray-300 rounded-md shadow-md px-3 py-2 flex items-center gap-1 whitespace-nowrap transition-all duration-300 z-50">
          <Image
            src={warningIcon}
            alt="warning icon"
            width={24}
            height={24}
            className="size-6"
          />
          <span className="text-sm font-Vazir-Thin">
            لطفا نام محصول را تایپ کنید!
          </span>
          <span className="absolute -top-2 right-8 w-4 h-4 bg-white rotate-45 border-l border-t border-gray-300"></span>
        </div>
      )}

      {/* Tooltip: وقتی دکمه سرچ زده شده ولی خالی بوده */}
      {showTooltip && (
        <div className="absolute right-4 top-full mt-3 bg-red-50 text-red-700 border border-red-300 rounded-md shadow-md px-3 py-2 flex items-center gap-1 whitespace-nowrap transition-all duration-300 z-50">
          <Image
            src={warningIcon}
            alt="warning icon"
            width={24}
            height={24}
            className="size-6"
          />
          <span className="text-sm font-Vazir-Thin">
            ابتدا عبارتی وارد کنید!
          </span>
          <span className="absolute -top-2 right-8 w-4 h-4 bg-red-50 rotate-45 border-l border-t border-red-300"></span>
        </div>
      )}
    </div>
  );
};

export default DesktopSearch;