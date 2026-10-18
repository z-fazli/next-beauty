"use client";

import Link from "next/link";
import Image from "next/image";
import React from "react";
import { getBestsellers, formatPrice } from "@/lib/product.js";

const BestSellersProduct = () => {
  // دریافت ۴ محصول پرفروش از products.js
  const allBestSellers = getBestsellers(4);

  // ⭐ حذف موارد تکراری بر اساس id (محافظت در برابر duplicate key)
  const bestSellers = React.useMemo(() => {
    const seen = new Set();
    return allBestSellers.filter((product) => {
      if (!product?.id) return false;
      if (seen.has(product.id)) {
        console.warn("⚠️ محصول تکراری حذف شد:", product);
        return false;
      }
      seen.add(product.id);
      return true;
    });
  }, [allBestSellers]);

  return (
    <div className="container">
      <section className="py-16 bg-gray-50 rounded-2xl">
        <div className="container mx-auto px-4">
          {/* عنوان بخش */}
          <div className="flex justify-between items-end mb-10 border-b border-gray-200 pb-4">
            <div>
              <h2 className="text-3xl  text-gray-800 mb-2 font-Vazir-Bold">
                پرفروش‌ترین محصولات
              </h2>
              <p className="text-gray-500  font-Vazir-Medium">
                محبوب‌ترین‌های هفته در بیوتی شاپ
              </p>
            </div>
            <Link
              href="/shop"
              className="text-pink-600 hover:text-pink-800 font-Vazir-Medium ml-2 flex items-center gap-2 transition-colors"
            >
              مشاهده همه
            </Link>
          </div>

          {/* گرید محصولات - استفاده از product.id به عنوان key منحصر به فرد */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {bestSellers.map((product) => (
              <div
                key={product.id}
                className="group bg-white rounded-2xl border border-btnLink1 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden relative flex flex-col"
              >
                {/* نشانگر تخفیف یا پرفروش */}
                {product.badge && (
                  <span className="absolute top-3 right-3 z-10 text-xs font-bold p-2 rounded-full flex items-center justify-center shadow-sm  text-white font-Vazir-Thin bg-amber-500">
                    {product.badge}
                  </span>
                )}

                {/* تصویر محصول */}
                <div className="relative h-64 overflow-hidden bg-gray-50">
                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    sizes="(max-width: 640px) 100vw,
                    (max-width: 1024px) 50vw,
                    25vw"
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />

                  {/* دکمه مشاهده محصول (فقط در هاور نمایش داده می‌شود) */}
                  <div className="absolute bottom-4 left-0 right-0 flex justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 translate-y-4 group-hover:translate-y-0">
                    <Link
                      href={`/product/${product.slug}`}
                      className=" mt-5 mx-auto border border-btn bg-transparent text-btn hover:bg-btn hover:text-white text-sm flex items-center justify-center rounded-full w-37 h-11 font-Vazir-Medium  p-2 cursor-pointer  transition-colors"
                    >
                      مشاهده محصول
                    </Link>
                  </div>
                </div>

                {/* اطلاعات محصول */}
                <div className="p-5 flex flex-col grow text-center">
                  <h3 className="text-base font-bold text-zinc-700 mb-4 leading-tight  transition-colors cursor-pointer font-Vazir-Medium py-2 ">
                    {product.name}
                  </h3>

                  <div className="mt-auto  border-t border-btnLink1 flex  flex-col items-center justify-between pt-5 ">
                    <div className="flex   items-center justify-center gap-1 mb-3 ">
                      {product.oldPrice && (
                        <span className="text-zinc-600 text-sm line-through font-Vazir-Thin">
                          {formatPrice(product.oldPrice)}
                        </span>
                      )}
                      <span className="text-gray-900  font-Vazir-Bold">
                        {formatPrice(product.price)}{" "}
                        <span className="text-xs font-Vazir-Medium">تومان</span>
                      </span>
                    </div>

                    {/* ستاره امتیاز */}
                    <div className="flex text-amber-400 ">
                      <span>★</span>
                      <span>★</span>
                      <span>★</span>
                      <span>★</span>
                      <span className="text-gray-300">★</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default BestSellersProduct;