"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { toPersianNumber } from "@/lib/formatNumber";

export default function IconWithBadge({
  image,
  label,
  count = 0,
  href,                 // اگه داده بشه → Link رندر میشه
  onClick,              // اگه داده بشه → button رندر میشه
  as = "auto",          // "link" | "button" | "div" | "auto"
  wrapperClassName = "",
  badgeClassName = "",
  fallback = "#",
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const displayCount = mounted ? count : 0;

  // تعیین نوع المان
  const renderAs = (() => {
    if (as !== "auto") return as;
    if (onClick) return "button";
    if (href) return "link";
    return "div"; // ✅ اگه هیچ‌کدوم نبود، div ساده رندر کن
  })();

  const Badge = displayCount > 0 && (
    <span
      className={`absolute -top-2.5 -right-1 min-w-5 h-5 px-1 rounded-full bg-btn text-white text-[10px] font-Vazir-Bold flex items-center justify-center shadow-md ${badgeClassName}`}
      aria-label={`${displayCount} مورد`}
    >
      {displayCount > 99 ? "99+" : toPersianNumber(displayCount)}
    </span>
  );

  const innerContent = (
    <>
      <Image
        src={image}
        alt={label || "icon"}
        width={24}
        height={24}
        className="object-contain"
      />
      {Badge}
    </>
  );

  const className = `relative flex items-center justify-center ${wrapperClassName}`;

  // ✅ button: وقتی onClick داریم
  if (renderAs === "button") {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={label}
        className={className}
      >
        {innerContent}
      </button>
    );
  }

  // ✅ link: وقتی href معتبر داریم
  if (renderAs === "link") {
    return (
      <Link href={href || fallback} aria-label={label} className={className}>
        {innerContent}
      </Link>
    );
  }

  // ✅ div: وقتی نه Link نه button می‌خوایم (برای استفاده در داخل Link یا button والد)
  return (
    <div aria-label={label} className={className}>
      {innerContent}
    </div>
  );
}