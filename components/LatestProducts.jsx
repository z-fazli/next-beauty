"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";

import { products } from "@/components/data/product";
import { useCart } from "@/context/CartContext";

const LatestProducts = () => {
  // 🎯 گرفتن ۴ محصول آخر به عنوان محصولات جدید
  const newProducts = products.slice(-4);

  const { addItem, getItemQuantity } = useCart();
  const [addedIds, setAddedIds] = useState(new Set());

  const formatPrice = (price) =>
    new Intl.NumberFormat("fa-IR").format(price);

  const handleAddToCart = (product) => {
    const ok = addItem(product, 1);
    if (!ok) return; // مهمان → toast «اول وارد سایت شوید» از داخل addItem نمایش داده شد
    setAddedIds((prev) => new Set(prev).add(product.slug));
    setTimeout(() => {
      setAddedIds((prev) => {
        const next = new Set(prev);
        next.delete(product.slug);
        return next;
      });
    }, 1500);
  };

  return (
    <div className="container">
      <section className="py-16 bg-gray-50 rounded-2xl">
        <div className="container mx-auto px-4">
          {/* عنوان */}
          <div className="text-center mb-12 border-b border-gray-200 pb-5">
            <span className="text-btn uppercase tracking-wider font-Vazir-Medium">
              تازه رسیده‌ها
            </span>
            <h2 className="text-3xl text-gray-800 mb-2 font-Vazir-Bold mt-2">
              جدیدترین محصولات
            </h2>
          </div>

          {/* گرید محصولات */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {newProducts.map((product) => {
              const isAdded = addedIds.has(product.slug);
              // ✅ اصلاح: سبد با id عددی کلید می‌خورد، نه slug
              const inCartQty = getItemQuantity(product.id);

              return (
                <div
                  key={product.slug}
                  className="group relative bg-gray-50 rounded-xl border border-btnLink1 shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden"
                >
                  {/* Badge تعداد در سبد */}
                  {inCartQty > 0 && (
                    <span className="absolute top-3 right-3 z-10 bg-header text-white text-[11px] font-Vazir-Bold w-6 h-6 rounded-full flex items-center justify-center shadow-md">
                      {inCartQty}
                    </span>
                  )}

                  {/* کانتینر تصویر - خودش یک Link است */}
                  <Link
                    href={`/product/${product.slug}`}
                    className="relative h-64 overflow-hidden bg-gray-50 block"
                    aria-label={`مشاهده ${product.name}`}
                  >
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      sizes="(max-width: 640px) 100vw,
                        (max-width: 1024px) 50vw,
                        25vw"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />

                    {/* نشانگر "جدید" */}
                    <div className="absolute top-3 left-3">
                      <span className="bg-btn text-white text-xs font-Vazir-Medium px-2 py-1 rounded-full flex items-center justify-center shadow-sm">
                        جدید
                      </span>
                    </div>

                    {/* دکمه مشاهده سریع - فقط ظاهری */}
                    <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center pointer-events-none">
                      <div className="bg-white text-gray-800 p-3 rounded-full shadow-lg group-hover:bg-btnLink1 group-hover:text-white transition-colors transform translate-y-4 group-hover:translate-y-0 duration-300 flex items-center justify-center">
                        <Image
                          src="/images/search.png"
                          width={24}
                          height={24}
                          alt="Search Icon"
                          className="size-6"
                        />
                      </div>
                    </div>
                  </Link>

                  {/* اطلاعات محصول */}
                  <div className="p-4 text-center">
                    <p className="text-gray-500 text-xs mb-1 font-Vazir-Thin">
                      {product.brand}
                    </p>
                    <h3 className="text-base font-Vazir-Bold text-gray-800 mb-2 truncate hover:text-btn transition-colors cursor-pointer">
                      {product.name}
                    </h3>
                    <p className="text-gray-900 font-Vazir-Medium">
                      {formatPrice(product.price)}{" "}
                      <span className="text-xs font-Vazir-Thin mb-5">تومان</span>
                    </p>

                    {/* دکمه افزودن به سبد */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleAddToCart(product);
                      }}
                      className={`mt-5 mx-auto border text-sm flex items-center justify-center gap-2 rounded-full w-40 h-10 font-Vazir-Medium px-2 cursor-pointer transition-all duration-300 ${
                        isAdded
                          ? "bg-green-600 border-green-600 text-white"
                          : "border-btn bg-transparent text-btn hover:bg-btn hover:text-white"
                      }`}
                    >
                      {isAdded ? (
                        <>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <polyline points="20 6 9 17 4 12"></polyline>
                          </svg>
                          اضافه شد!
                        </>
                      ) : (
                        "افزودن به سبد خرید"
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* دکمه مشاهده همه */}
          <div className="text-center mt-10">
            <Link
              href="/shop"
              className="inline-block border-2 border-btn text-btn px-8 py-3 rounded-full font-Vazir-Bold hover:bg-btn hover:text-white transition-colors duration-300"
            >
              مشاهده تمام محصولات
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LatestProducts;