"use client";

import { FiSearch } from "react-icons/fi";
import warningIcon from "@/public/images/warning.png";
import Image from "next/image";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { useSearch } from "@/context/SearchContext";

const MobileSearch = ({ closeMenu }) => {
  const [showTooltip, setShowTooltip] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const { search } = useSearch();
  const pathname = usePathname();

  // ✅ با هر تغییر مسیر، نوار جستجو خالی می‌شود
  useEffect(() => {
    setSearchValue("");
  }, [pathname]);

  const handleChange = (e) => {
    setSearchValue(e.target.value);
    if (showTooltip) setShowTooltip(false);
  };

  const handleSearch = () => {
    if (!searchValue.trim()) {
      setShowTooltip(true);
      setTimeout(() => setShowTooltip(false), 2500);
      return;
    }

    // ✅ بستن منو قبل از سرچ (اگه prop داده شده)
    if (closeMenu) closeMenu();

    // ✅ سرچ کن (با یه تاخیر کوچیک تا انیمیشن بستن منو زیبا بشه)
    setTimeout(() => {
      search(searchValue);
    }, 100);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleSearch();
  };

  return (
    <div className="MobileSearch relative w-full h-21 bg-mobilMenu font-Vazir-Medium text-gray-700 p-4 cursor-pointer flex items-center justify-between">
      <input
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        type="text"
        value={searchValue}
        placeholder="جستجوی محصولات"
        className="w-full h-full bg-transparent outline-none"
      />

      <button
        type="button"
        onClick={handleSearch}
        className="text-gray-500 hover:text-btn transition-colors p-1"
        aria-label="جستجو"
      >
        <FiSearch size={20} />
      </button>

      {/* Tooltip خطا */}
      {showTooltip && (
        <div className="absolute right-4 top-full mt-3 bg-red-50 text-red-700 border border-red-300 rounded-md shadow-md px-3 py-2 flex items-center gap-1 whitespace-nowrap transition-all duration-300 z-50 opacity-100 scale-100">
          <Image
            src={warningIcon}
            alt="warning icon"
            width={20}
            height={20}
            className="size-5"
          />
          <span className="text-xs font-Vazir-Thin">
            نام محصول را تایپ کنید!
          </span>
          <span className="absolute -top-2 right-8 w-3 h-3 bg-red-50 border-l border-t border-red-300 rotate-45"></span>
        </div>
      )}
    </div>
  );
};

export default MobileSearch;