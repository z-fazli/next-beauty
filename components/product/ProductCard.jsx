
"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  FaHeart,
  FaBalanceScale,
  FaShoppingCart,
  FaCheck,
} from "react-icons/fa";
import { useCart } from "@/context/CartContext";
import { useFavorites } from "@/context/FavoritesContext";
import { useCompare } from "@/context/CompareContext";

export default function ProductCard({ product }) {
  const { addItem, getItemQuantity } = useCart();
  const { toggleFavorite, isFavorite } = useFavorites();
  const { toggleCompare, isInCompare } = useCompare();

  const [added, setAdded] = useState(false);

  const inCartQty = getItemQuantity(Number(product.id));
  const isAvailable = product.inStock !== false;
  const favorite = isFavorite(product.slug);
  const compare = isInCompare(product.slug);

  const formatPrice = (price) =>
    new Intl.NumberFormat("fa-IR").format(Number(price) || 0);

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAvailable) return;

    const ok = addItem(product, 1);

    if (!ok) return;

    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const handleToggleFavorite = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(product);
  };

  const handleToggleCompare = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleCompare(product);
  };

  return (
    <div className="group w-full min-w-0 bg-white rounded-xl overflow-hidden border border-btnLink1 shadow hover:shadow-xl duration-300 flex flex-col font-Vazir-Medium hover:-translate-y-1 hover:scale-[1.01] transition-all relative">
      {/* تصویر */}
      <div className="relative h-64 w-full overflow-hidden border-b border-header3 shadow">
        <Image
          src={product.image || "/images/placeholder.png"}
          alt={product.name || "محصول"}
          fill
          unoptimized
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className={`object-cover duration-500 transition-transform group-hover:scale-110 ${
            !isAvailable ? "grayscale opacity-70" : ""
          }`}
        />

        {!isAvailable && (
          <span className="absolute top-3 left-3 bg-red-500 text-white text-[10px] font-Vazir-Bold px-2 py-1 rounded-md z-10 shadow-md">
            ناموجود
          </span>
        )}

        {inCartQty > 0 && (
          <span
            aria-label={`${inCartQty} عدد در سبد خرید`}
            className="absolute bottom-3 left-3 bg-header text-white text-[11px] font-Vazir-Bold min-w-6 h-6 px-1.5 rounded-full flex items-center justify-center shadow-md z-10"
          >
            {inCartQty}
          </span>
        )}

        {product.category && (
          <span
            title={product.category}
            className="absolute top-3 right-3 max-w-24 h-7 text-[11px] bg-btn text-white rounded-md flex items-center justify-center px-2 whitespace-nowrap overflow-hidden text-ellipsis z-10"
          >
            {product.category}
          </span>
        )}

        {/* اکشن‌ها */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 opacity-0 invisible translate-x-4 group-hover:opacity-100 group-hover:visible group-hover:translate-x-0 transition-all duration-300 z-20">
          {/* علاقه‌مندی */}
          <button
            type="button"
            onClick={handleToggleFavorite}
            aria-pressed={favorite}
            aria-label={
              favorite ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"
            }
            className={`w-8 h-8 rounded-full shadow-md flex items-center justify-center hover:scale-110 duration-300 ${
              favorite ? "bg-red-500" : "bg-gray-50 hover:bg-btnLink1"
            }`}
          >
            <FaHeart
              aria-hidden="true"
              size={14}
              className={`transition ${
                favorite
                  ? "text-white opacity-100"
                  : "text-gray-600 opacity-70 group-hover:text-btn"
              }`}
            />
          </button>

          {/* مقایسه */}
          <button
            type="button"
            onClick={handleToggleCompare}
            aria-pressed={compare}
            aria-label={compare ? "حذف از مقایسه" : "افزودن به مقایسه"}
            className={`w-8 h-8 rounded-full shadow-md flex items-center justify-center hover:scale-110 duration-300 ${
              compare ? "bg-btn" : "bg-gray-50 hover:bg-btnLink1"
            }`}
          >
            <FaBalanceScale
              aria-hidden="true"
              size={14}
              className={`transition ${
                compare
                  ? "text-white"
                  : "text-gray-600 opacity-70 group-hover:text-btn"
              }`}
            />
          </button>

          {/* افزودن به سبد خرید */}
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={!isAvailable}
            aria-label={
              !isAvailable
                ? "ناموجود"
                : added
                ? "به سبد خرید اضافه شد"
                : "افزودن به سبد خرید"
            }
            title={
              !isAvailable
                ? "ناموجود"
                : added
                ? "اضافه شد!"
                : "افزودن به سبد خرید"
            }
            className={`w-8 h-8 rounded-full shadow-md flex items-center justify-center hover:scale-110 duration-300 ${
              !isAvailable
                ? "bg-gray-200 cursor-not-allowed"
                : added
                ? "bg-green-600"
                : "bg-gray-50 hover:bg-btnLink1"
            }`}
          >
            {!isAvailable ? (
              <span className="text-gray-400 text-xs font-bold">✕</span>
            ) : added ? (
              <FaCheck aria-hidden="true" size={14} className="text-white" />
            ) : (
              <FaShoppingCart
                aria-hidden="true"
                size={14}
                className="text-gray-800 opacity-70 group-hover:text-btn transition"
              />
            )}
          </button>
        </div>
      </div>

      {/* محتوا */}
      <div className="p-4 flex flex-col flex-1">
        <h3 className="mt-3 text-lg font-Vazir-Bold line-clamp-2 min-h-[56px]">
          {product.name}
        </h3>

        <div className="flex items-center mt-2">
          <span className="text-amber-400">⭐</span>
          <span className="mr-1 text-sm text-gray-700">
            {Number(product.rating || 0).toLocaleString("fa-IR")}
          </span>
        </div>

        <div className="mt-auto pt-4 flex items-center justify-between gap-2">
          <span
            className={`font-Vazir-Bold text-sm ${
              isAvailable ? "text-btn" : "text-gray-400 line-through"
            }`}
          >
            {formatPrice(product.price)} تومان
          </span>

          <Link
            href={`/product/${product.slug}`}
            className={`text-sm font-Vazir-Thin px-3 py-1 rounded-lg duration-300 ${
              isAvailable
                ? "bg-btn hover:bg-header text-white"
                : "bg-gray-300 text-gray-600 hover:bg-gray-400"
            }`}
          >
            {isAvailable ? "مشاهده" : "جزئیات"}
          </Link>
        </div>
      </div>
    </div>
  );
}
