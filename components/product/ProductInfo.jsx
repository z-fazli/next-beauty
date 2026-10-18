"use client";

import { useState } from "react";
import {
  FaStar,
  FaRegStar,
  FaHeart,
  FaRegHeart,
  FaShare,
  FaTruck,
  FaShieldAlt,
  FaUndo,
  FaCheck,
} from "react-icons/fa";
import { toPersianNumber } from "@/lib/formatNumber";
import AddToCartButton from "@/components/product/AddToCartButton";
import { useFavorites } from "@/context/FavoritesContext";

export default function ProductInfo({ product }) {
  const [quantity] = useState(1);
  const [animating, setAnimating] = useState(false);

  const { toggleFavorite, isFavorite } = useFavorites();
  const isFav = isFavorite(product.slug);

  const hasDiscount =
    product.discountPrice && product.discountPrice < product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : 0;
  const stars = Array.from({ length: 5 }, (_, i) => i + 1);

  // ✅ هندلر کلیک با چک احراز هویت
  const handleToggleFavorite = () => {
    const ok = toggleFavorite(product);
    if (!ok) return; // مهمان → toast از داخل FavoritesContext نمایش داده شد
    setAnimating(true);
    setTimeout(() => setAnimating(false), 600);
  };

  return (
    <div className="space-y-6">
      <div className="text-sm font-Vazir-Medium text-zinc-500">
        برند: <span className="text-btn">{product.brand}</span>
      </div>

      <h1 className="text-2xl md:text-3xl font-Vazir-Bold text-zinc-800 leading-tight">
        {product.name}
      </h1>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1">
          {stars.map((star) =>
            product.rating >= star ? (
              <FaStar key={star} className="text-yellow-400" />
            ) : (
              <FaRegStar key={star} className="text-zinc-300" />
            )
          )}
        </div>
        <span className="text-sm font-Vazir-Medium text-zinc-600">
          ({toPersianNumber(product.reviewCount || 0)} نظر)
        </span>
      </div>

      <div className="bg-zinc-50 rounded-xl p-4 space-y-2">
        {hasDiscount ? (
          <>
            <div className="flex items-baseline gap-3">
              <span className="text-xl font-Vazir-Bold text-btn">
                {toPersianNumber(product.discountPrice)}
              </span>
              <span className="text-sm font-Vazir-Medium text-zinc-500">
                تومان
              </span>
              <span className="bg-red-100 text-red-600 text-xs font-Vazir-Bold px-2 py-0.5 rounded">
                {toPersianNumber(discountPercent)}٪ تخفیف
              </span>
            </div>
            <div className="text-sm font-Vazir-Medium text-zinc-400 line-through">
              {toPersianNumber(product.price)} تومان
            </div>
          </>
        ) : (
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-Vazir-Bold text-zinc-800">
              {toPersianNumber(product.price)}
            </span>
            <span className="text-sm font-Vazir-Medium text-zinc-500">
              تومان
            </span>
          </div>
        )}
      </div>

      {product.shortDescription && (
        <p className="text-zinc-600 font-Vazir-Medium leading-relaxed">
          {product.shortDescription}
        </p>
      )}

      <div className="flex items-center gap-2">
        <span
          className={`w-3 h-3 rounded-full ${
            product.inStock ? "bg-green-500" : "bg-red-500"
          }`}
        />
        <span className="text-sm font-Vazir-Medium text-zinc-700">
          {product.inStock ? "موجود در انبار" : "ناموجود"}
        </span>
      </div>

      <AddToCartButton
        product={product}
        quantity={quantity}
        showQuantitySelector={true}
      />

      {/* دکمه‌ی علاقه‌مندی */}
      <div className="flex gap-3 pt-4 border-t border-zinc-200">
        <button
          onClick={handleToggleFavorite}
          aria-pressed={isFav}
          aria-label={isFav ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"}
          className={`flex-1 flex items-center justify-center gap-2 py-3 border rounded-xl transition font-Vazir-Medium ${
            isFav
              ? "bg-red-50 border-red-300 text-red-600 hover:bg-red-100"
              : "border-zinc-300 text-zinc-700 hover:bg-zinc-50"
          }`}
        >
          {isFav ? (
            <FaHeart className="text-red-500 animate-[scale_0.4s_ease-out]" />
          ) : (
            <FaRegHeart className="text-zinc-500" />
          )}
          <span>
            {isFav ? "در علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی"}
          </span>
        </button>
        <button
          aria-label="اشتراک‌گذاری"
          className="flex items-center justify-center gap-2 py-3 px-5 border border-zinc-300 rounded-xl hover:bg-zinc-50 transition text-zinc-700"
        >
          <FaShare />
        </button>
      </div>

      <div className="grid grid-cols-3 gap-3 pt-4 border-t border-zinc-200">
        <ServiceItem icon={<FaTruck />} title="ارسال سریع" desc="به سراسر کشور" />
        <ServiceItem icon={<FaShieldAlt />} title="ضمانت اصالت" desc="تضمین کیفیت" />
        <ServiceItem icon={<FaUndo />} title="۷ روز بازگشت" desc="بدون قید و شرط" />
      </div>
    </div>
  );
}

function ServiceItem({ icon, title, desc }) {
  return (
    <div className="flex flex-col items-center text-center gap-1 p-3 bg-zinc-50 rounded-xl">
      <div className="text-btn text-lg">{icon}</div>
      <span className="text-xs font-Vazir-Bold text-zinc-800">{title}</span>
      <span className="text-[10px] font-Vazir-Thin text-zinc-500">{desc}</span>
    </div>
  );
}