"use client";

import Link from "next/link";
import Image from "next/image";
import React from "react";
import { getBlogList } from "@/lib/blogs";

// ✨ داده‌ها رو به یک فایل مشترک منتقل کنید: lib/blogs.js
// فعلاً برای سادگی اینجا تعریف می‌کنیم
const blogPosts = [
  {
    id: 1,
    slug: "almond-oil",           // ✅ اضافه شد
    title: "افزایش لطافت پوست دست با استفاده از روغن بادام",
    category: "مراقبت پوست",
    date: "۱۲ بهمن ۱۴۰۴",
    excerpt: "انتخاب کرم مناسب برای انواع پوست می‌تواند چالش‌برانگیز باشد...",
    image: "/images/almondoil.jpg",
  },
  {
    id: 2,
    slug: "cleanser-gel",         // ✅ اضافه شد
    title: "راهنمای کامل پاک کردن آرایش بدون آسیب به پوست",
    category: "بهداشت پوست",
    date: "۱۸ آبان ۱۴۰۴",
    excerpt:
      "پاک کردن صحیح آرایش اولین و مهم‌ترین قدم برای داشتن پوستی سالم است...",
    image: "/images/cleanergel.jpg",
  },
  {
    id: 3,
    slug: "argan-oil",            // ✅ اضافه شد
    title: "مزایای استفاده از روغن آرگان برای تقویت مو",
    category: "مراقبت مو",
    date: "۱۰ شهریور ۱۴۰۴",
    excerpt: "استفاده از روغن‌های طبیعی برای تقویت ریشه مو و استحکام ساقه...",
    image: "/images/arganoil.jpg",
  },
];

const BlogSection = () => {
   const blogPosts = getBlogList()
  return (
    <section className="py-16 bg-body">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="flex justify-between items-end mb-10 border-b border-gray-200 pb-6">
          <div>
            <h2 className="text-3xl font-Vazir-Bold text-gray-800 mb-2">
              خواندنی‌ها
            </h2>
            <p className="text-gray-500 text-sm font-Vazir-Medium">
              آخرین مقالات آموزشی و ترفندهای زیبایی
            </p>
          </div>

          <Link
            href="/blog"
            className="text-btn hover:text-pink-700 font-Vazir-Medium text-sm transition-colors"
          >
            مشاهده همه
          </Link>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {blogPosts.map((post) => (
            <article
              key={post.id}
              className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden group flex flex-col h-full"
            >
              {/* Image - لینک به صفحه بلاگ */}
              <Link
                href={`/blog/${post.slug}`}   // ✅ لینک صحیح با slug
                className="relative h-56 sm:h-60 lg:h-64 overflow-hidden block"
                aria-label={post.title}
              >
                <Image
                  src={post.image}
                  alt={post.title}
                  fill
                  sizes="(max-width: 640px) 100vw,
                         (max-width: 1024px) 50vw,
                         33vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />

                {/* Category badge */}
                <span className="absolute top-4 right-4 bg-white/80 backdrop-blur-sm text-btn text-xs font-Vazir-Medium px-3 py-1 rounded-full shadow-sm">
                  {post.category}
                </span>
              </Link>

              {/* Content */}
              <div className="p-5 flex flex-col flex-1">
                <span className="text-xs text-zinc-500 font-Vazir-Thin mb-2">
                  {post.date}
                </span>

                <h3 className="text-base font-Vazir-Bold text-gray-800 mb-3 leading-snug group-hover:text-btn transition-colors">
                  <Link href={`/blog/${post.slug}`} className="hover:text-btn">
                    {post.title}
                  </Link>
                </h3>

                <p className="text-sm text-zinc-500 font-Vazir-Medium leading-relaxed mb-4 flex-1">
                  {post.excerpt}
                </p>

                <Link
                  href={`/blog/${post.slug}`}
                  className="text-btn hover:text-pink-700 font-Vazir-Medium text-sm mt-auto"
                >
                  ادامه مطلب
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default BlogSection;