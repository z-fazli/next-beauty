// app/favorites/page.jsx
"use client";
import { Suspense } from "react";
import Link from "next/link";
import { FaHeart, FaTrash } from "react-icons/fa";
import { useFavorites } from "@/context/FavoritesContext";
import { useConfirm } from "@/context/ConfirmContext";
import { useToast } from "@/context/ToastContext";
import ProductCard from "@/components/product/ProductCard";
import ProtectedRoute from "@/components/auth/ProtectedRoute";

function FavoritesContent() {
  const { favorites, clearFavorites } = useFavorites();
  const confirm = useConfirm();
  const toast = useToast();

  const handleClearFavorites = async () => {
    const ok = await confirm({
      title: "پاک کردن علاقه‌مندی‌ها",
      message: "آیا از پاک کردن همه علاقه‌مندی‌ها مطمئن هستید؟",
      confirmText: "بله، پاک کن",
      cancelText: "انصراف",
      variant: "danger",
    });

    if (ok) {
      clearFavorites();
      toast.success("همه علاقه‌مندی‌ها با موفقیت پاک شد");
    }
  };

  return (
    <main className="container mx-auto px-4 py-10 font-Vazir-Medium">
      <div className="flex justify-between items-end mb-8 border-b border-gray-200 pb-4">
        <div>
          <h1 className="text-xl sm:text-3xl font-Vazir-Bold text-gray-800 mb-2 flex items-center gap-2">
            <FaHeart className="text-red-500" />
            علاقه‌مندی‌های من
          </h1>
          <p className="text-gray-500 text-xs sm:text-sm">
            {favorites.length > 0
              ? `${favorites.length} محصول در لیست علاقه‌مندی‌های شما`
              : "هنوز محصولی به علاقه‌مندی‌ها اضافه نکرده‌اید"}
          </p>
        </div>

        {favorites.length > 0 && (
          <button
            onClick={handleClearFavorites}
            className="text-btn hover:text-red-600 font-Vazir-Medium text-sm flex items-center gap-2 transition-colors"
          >
            <FaTrash size={14} className="hidden sm:flex" />
            پاک کردن همه
          </button>
        )}
      </div>

      {favorites.length === 0 ? (
        <div className="text-center py-20">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-header3 rounded-full mb-6">
            <FaHeart size={40} className="text-btn" />
          </div>
          <h2 className="text-2xl font-Vazir-Bold text-gray-700 mb-3">
            لیست علاقه‌مندی‌های شما خالی است
          </h2>
          <p className="text-gray-500 mb-6">
            با کلیک بر روی آیکون قلب روی محصولات، آن‌ها را به این لیست اضافه کنید
          </p>
          <Link
            href="/shop"
            className="inline-block bg-btn text-white px-6 py-3 rounded-full font-Vazir-Bold hover:bg-header transition-colors"
          >
            مشاهده محصولات
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {favorites.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      )}
    </main>
  );
}

export default function FavoritesPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center">
          <p className="font-Vazir-Medium text-zinc-600">
            در حال بارگذاری علاقه‌مندی‌ها...
          </p>
        </div>
      }
    >
      <ProtectedRoute>
        <FavoritesContent />
      </ProtectedRoute>
    </Suspense>
  );
}