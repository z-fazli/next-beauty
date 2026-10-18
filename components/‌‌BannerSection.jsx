"use client";

import Link from "next/link";
import Image from "next/image";
import React from "react";
import { products } from "@/components/data/product.js";

// ✅ روش ۱: جستجو با includes (توصیه‌شده - انعطاف‌پذیر)
const mamSprayProduct = products.find((p) => p.name.includes("مام اسپری"));

// یا روش ۲: جستجو با slug مستقیم
// const mamSprayProduct = products.find((p) => p.slug === "deodorant-loreal");

// یا روش ۳: با id
// const mamSprayProduct = products.find((p) => p.id === 29);

const mamSpraySlug = mamSprayProduct?.slug;

const BannerSection = () => {
  const banners = [
    {
      id: 2,
      title: "جشنواره لوازم آرایشی",
      description: "تا ۵۰٪ تخفیف روی برندهای معتبر",
      buttonText: "مشاهده محصولات",
      link: "/shop",
      image: "/images/banner3.jpg",
    },
    {
      id: 1,
      title: "مام اسپری‌ خوشبو",
      description: "فرمول ضد حساسیت",
      buttonText: "خرید مام اسپری",
      link: mamSpraySlug ? `/product/${mamSpraySlug}` : "/shop", // ✅ با slug
      image: "/images/banner1.jpg",
    },
  ];

  return (
    <section className="py-10 bg-body">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {banners.map((banner) => (
            <Link
              href={banner.link}
              key={banner.id}
              className="group relative overflow-hidden rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 h-64 md:h-80"
            >
              <Image
                src={banner.image}
                alt={banner.title}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 group-hover:bg-black/10 transition-colors duration-300" />
              <div className="absolute flex flex-col justify-center items-start p-8 text-zinc-800">
                <h3 className="text-2xl md:text-3xl font-bold mb-2 transform transition-transform duration-300 group-hover:translate-x-2 font-Vazir-Bold leading-tight">
                  {banner.title}
                </h3>
                <p className="text-sm md:text-base opacity-90 mb-6 mt-3 max-w-xs font-Vazir-Medium">
                  {banner.description}
                </p>
                <span className="bg-white text-gray-900 px-4 py-2 rounded-full font-medium hover:bg-zinc-900 text-sm font-Vazir-Medium hover:text-white transition-colors duration-300 shadow-md flex items-center justify-center">
                  {banner.buttonText}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default BannerSection;