"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { Suspense } from "react";
import { products } from "@/components/data/product";
import ProductCard from "@/components/product/ProductCard";
import Link from "next/link";
import { FaSearch, FaTimes, FaHome, FaChevronLeft } from "react-icons/fa";
import { toPersianNumber } from "@/lib/formatNumber";

function SearchContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const query = searchParams.get("q") || "";

  // فیلتر محصولات بر اساس query
  const results = query
    ? products.filter((p) => {
        const searchTerm = query.toLowerCase();
        return (
          p.name?.toLowerCase().includes(searchTerm) ||
          p.brand?.toLowerCase().includes(searchTerm) ||
          p.category?.toLowerCase().includes(searchTerm) ||
          p.slug?.toLowerCase().includes(searchTerm)
        );
      })
    : [];

  return (
    <main className="container mx-auto px-4 py-6 md:py-10 font-Vazir-Medium">
      {/* بردکرامب */}
      <nav
        aria-label="مسیر دسترسی"
        className="flex items-center gap-2 text-sm text-gray-500 mb-6 flex-wrap"
      >
        <Link
          href="/"
          className="flex items-center gap-1 hover:text-btn transition"
        >
          <FaHome size={12} />
          خانه
        </Link>
        <FaChevronLeft size={10} className="text-gray-300" />
        <span className="text-gray-800 font-Vazir-Bold">جستجو</span>
      </nav>

      {/* هدر */}
      <div className="bg-gradient-to-l from-btn/10 to-header/10 rounded-2xl p-6 md:p-10 mb-8 border border-btn/10">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-Vazir-Bold text-gray-900 mb-2 flex items-center gap-3">
              <FaSearch className="text-btn" />
              نتایج جستجو
            </h1>
            {query ? (
              <p className="text-gray-600">
                {toPersianNumber(results.length) } نتیجه برای{" "}
                <span className="font-Vazir-Bold text-btn">"{query}"</span>
              </p>
            ) : (
              <p className="text-gray-600">لطفاً عبارت جستجو را وارد کنید</p>
            )}
          </div>

          {query && (
            <button
              onClick={() => router.push("/")}
              className="text-gray-500 hover:text-red-500 transition-colors flex items-center gap-2 text-sm"
            >
              <FaTimes size={14} />
              پاک کردن جستجو
            </button>
          )}
        </div>
      </div>

      {/* نتایج */}
      {!query ? (
        <div className="text-center py-16 bg-gray-50 rounded-2xl border border-gray-100">
          <div className="text-6xl mb-4">🔍</div>
          <h2 className="text-xl font-Vazir-Bold text-gray-800 mb-2">
            عبارتی برای جستجو وارد نشده
          </h2>
          <p className="text-gray-500 mb-6">
            از نوار بالا نام محصول، برند یا دسته‌بندی را جستجو کنید
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 bg-btn hover:bg-header text-white px-6 py-2.5 rounded-lg font-Vazir-Bold transition"
          >
            بازگشت به خانه
          </Link>
        </div>
      ) : results.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {results.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-gray-50 rounded-2xl border border-gray-100">
          <div className="text-6xl mb-4">😔</div>
          <h2 className="text-xl font-Vazir-Bold text-gray-800 mb-2">
            نتیجه‌ای یافت نشد
          </h2>
          <p className="text-gray-500 mb-6">
            محصولی با عبارت "{query}" پیدا نشد. لطفاً با کلمات دیگری جستجو
            کنید.
          </p>
          <div className="flex gap-3 justify-center flex-wrap">
            <Link
              href="/"
              className="inline-flex items-center gap-2 bg-btn hover:bg-header text-white px-6 py-2.5 rounded-lg font-Vazir-Bold transition"
            >
              بازگشت به خانه
            </Link>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 border-2 border-btn text-btn hover:bg-btn hover:text-white px-6 py-2.5 rounded-lg font-Vazir-Bold transition"
            >
              مشاهده همه محصولات
            </Link>
          </div>
        </div>
      )}
    </main>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="container mx-auto px-4 py-20 text-center">
          <p className="text-gray-500 font-Vazir-Medium">در حال بارگذاری...</p>
        </div>
      }
    >
      <SearchContent />
    </Suspense>
  );
}