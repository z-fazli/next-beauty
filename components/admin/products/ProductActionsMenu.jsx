// components/admin/products/ProductActionsMenu.jsx
"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import {
  MdMoreVert,
  MdEdit,
  MdDelete,
  MdVisibility,
  MdStar,
  MdStarBorder,
  MdToggleOn,
  MdToggleOff,
} from "react-icons/md";

export default function ProductActionsMenu({
  product,
  isOpen,
  onToggle,
  onClose,
  onEdit,
  onDelete,
  onToggleActive,
  onToggleFeatured,
  loadingAction,
}) {
  const menuRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, onClose]);

  const isActive = product.is_active === true || product.is_active === 1;
  const isFeatured = product.is_featured === true || product.is_featured === 1;
  const isLoading = loadingAction === product.id;

  return (
    <div className="relative inline-block" ref={menuRef}>
      <button
        onClick={(e) => {
          e.stopPropagation();
          onToggle();
        }}
        disabled={isLoading}
        className="size-9 flex items-center justify-center rounded-lg hover:bg-header3 transition disabled:opacity-50"
        aria-label="عملیات"
      >
        {isLoading ? (
          <div className="w-4 h-4 border-2 border-btn border-t-transparent rounded-full animate-spin" />
        ) : (
          <MdMoreVert className="text-xl text-zinc-700" />
        )}
      </button>

      {isOpen && !isLoading && (
        <div className="absolute left-0 top-full mt-1 w-52 bg-white rounded-xl shadow-xl border border-zinc-100 z-30 overflow-hidden">
          {/* View in site */}
          {product.slug && (
            <Link
              href={`/product/${product.slug}`}
              target="_blank"
              onClick={onClose}
              className="flex items-center gap-2 px-4 py-2.5 hover:bg-header3/50 text-sm font-Vazir-Medium text-zinc-700 transition"
            >
              <MdVisibility className="text-lg text-zinc-500" />
              مشاهده در سایت
            </Link>
          )}

          {/* Edit */}
          <button
            onClick={() => {
              onEdit(product);
              onClose();
            }}
            className="w-full flex items-center gap-2 px-4 py-2.5 hover:bg-header3/50 text-sm font-Vazir-Medium text-zinc-700 transition"
          >
            <MdEdit className="text-lg text-zinc-500" />
            ویرایش محصول
          </button>

          <div className="border-t border-zinc-100" />

          {/* Toggle Active */}
          <button
            onClick={() => {
              onToggleActive(product);
              onClose();
            }}
            className="w-full flex items-center gap-2 px-4 py-2.5 hover:bg-header3/50 text-sm font-Vazir-Medium text-zinc-700 transition"
          >
            {isActive ? (
              <>
                <MdToggleOn className="text-lg text-green-600" />
                <span>غیرفعال کردن</span>
              </>
            ) : (
              <>
                <MdToggleOff className="text-lg text-zinc-500" />
                <span>فعال کردن</span>
              </>
            )}
          </button>

          {/* Toggle Featured */}
          <button
            onClick={() => {
              onToggleFeatured(product);
              onClose();
            }}
            className="w-full flex items-center gap-2 px-4 py-2.5 hover:bg-header3/50 text-sm font-Vazir-Medium text-zinc-700 transition"
          >
            {isFeatured ? (
              <>
                <MdStar className="text-lg text-yellow-500" />
                <span>حذف از ویژه‌ها</span>
              </>
            ) : (
              <>
                <MdStarBorder className="text-lg text-zinc-500" />
                <span>افزودن به ویژه‌ها</span>
              </>
            )}
          </button>

          <div className="border-t border-zinc-100" />

          {/* Delete */}
          <button
            onClick={() => {
              onDelete(product);
              onClose();
            }}
            className="w-full flex items-center gap-2 px-4 py-2.5 hover:bg-red-50 text-sm font-Vazir-Medium text-red-600 transition"
          >
            <MdDelete className="text-lg" />
            حذف محصول
          </button>
        </div>
      )}
    </div>
  );
}