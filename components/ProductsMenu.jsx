"use client";
import React from "react";
import Link from "next/link";
import Image from "next/image";

const ProductsMenu = () => {
  const categories = [
    {
      id: 1,
      name: "رژ لب",
      image: "/images/lip5.jpg",
      description: "رنگ‌های جذاب و ماندگار",
      slug: "lipstick", // 👈 اضافه شد
    },
    {
      id: 2,
      name: "کرم دست و صورت",
      image: "/images/handcream.jpg",
      description: "پوشش کامل و طبیعی",
      slug: "cream", // 👈 اضافه شد
    },
    {
      id: 3,
      name: "سایه و پودر آرایشی",
      image: "/images/saye1.jpg",
      description: "تنوع رنگی بی‌نظیر",
      slug: "eyeshadow", // 👈 اضافه شد
    },
    {
      id: 4,
      name: "ریمل و خط چشم",
      image: "/images/remel1.jpg",
      description: "حجم‌دهنده و بلندکننده",
      slug: "mascara", // 👈 اضافه شد
    },
  ];

  return (
    <section className="py-16 bg-body">
      <div className="container mx-auto px-4">
        {/* عنوان بخش */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4 font-Vazir-Bold">
            دسته‌بندی محصولات
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto font-Vazir-Medium">
            زیبایی خود را با دسته‌بندی‌های متنوع ما کامل کنید. محصول مورد نظر
            خود را سریع‌تر پیدا کنید.
          </p>
        </div>

        {/* گرید ۴ تایی */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((cat) => (
            <Link
              // 👇 فقط این خط تغییر کرد
              href={`/category/${cat.slug}`}
              key={cat.id}
              className="group relative overflow-hidden rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 bg-white"
            >
              {/* تصویر دسته‌بندی */}
              <div className="h-80 w-full overflow-hidden">
                <Image
                  src={cat.image}
                  alt={cat.name}
                  fill
                  sizes="(max-width: 640px) 100vw,
                    (max-width: 1024px) 50vw,
                    25vw"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
              </div>

              {/* لایه روی تصویر */}
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors duration-300"></div>

              {/* متن روی کارت */}
              <div className="absolute bottom-0 left-0 right-0 p-6 text-center text-white">
                <h3 className="text-xl font-bold mb-1 font-Vazir-Medium">
                  {cat.name}
                </h3>
                <p className="text-sm opacity-90 font-Vazir-Thin">
                  {cat.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProductsMenu;