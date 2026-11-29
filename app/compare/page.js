// app/compare/page.jsx
"use client";


import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import compareIcon from "@/public/images/compare.png";
import { FaTrash, FaTimes } from "react-icons/fa";
import { useCompare } from "@/context/CompareContext";
import { useConfirm } from "@/context/ConfirmContext";
import { useToast } from "@/context/ToastContext";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import { getImageUrl } from "@/lib/api";

const formatPrice = (price) =>
  new Intl.NumberFormat("fa-IR").format(price);

function CompareContent() {
  // ✅ همه هوک‌ها بالای کامپوننت، قبل از هر return شرطی
  const { compareList, removeFromCompare, clearCompare, max } = useCompare();
  const confirm = useConfirm();
  const toast = useToast();

  const handleClearCompare = async () => {
    const ok = await confirm({
      title: "پاک کردن لیست مقایسه",
      message: "آیا از پاک کردن لیست مقایسه مطمئن هستید؟",
      confirmText: "بله، پاک کن",
      cancelText: "انصراف",
      variant: "danger",
    });

    if (ok) {
      clearCompare();
      toast.success("لیست مقایسه با موفقیت پاک شد");
    }
  };

  if (compareList.length === 0) {
    return (
      <main className="container mx-auto px-4 py-10 font-Vazir-Medium">
        <div className="flex items-center gap-3 mb-2">
          <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-header3">
            <Image src={compareIcon} alt="مقایسه" width={22} height={22} />
          </span>
          <h1 className="text-3xl font-Vazir-Bold text-gray-800">
            مقایسه محصولات
          </h1>
        </div>

        <div className="text-center py-20">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-pink-50 rounded-full mb-6">
            <Image src={compareIcon} alt="" width={40} height={40} className="opacity-50" />
          </div>
          <h2 className="text-2xl font-Vazir-Bold text-gray-700 mb-3">
            لیست مقایسه شما خالی است
          </h2>
          <p className="text-gray-500 mb-6">
            با کلیک روی آیکون ترازو، محصولات را برای مقایسه اضافه کنید (حداکثر {max} محصول)
          </p>
          <Link
            href="/shop"
            className="inline-block bg-btn text-white px-6 py-3 rounded-full font-Vazir-Bold hover:bg-header transition-colors"
          >
            مشاهده محصولات
          </Link>
        </div>
      </main>
    );
  }

  const specs = [
   {
  key: "image",
  label: "تصویر",
  render: (p) => {
    const imagePath = p.image || p.main_image || p.image_url;
    const imageSrc = imagePath ? getImageUrl(imagePath) : null;

    return (
      <div className="relative w-20 h-20 md:w-24 md:h-24 mx-auto bg-gray-50 rounded-lg overflow-hidden">
        {imageSrc ? (
          <Image
            src={imageSrc}
            alt={p.name || "تصویر محصول"}
            fill
            sizes="96px"
            unoptimized
            className="object-cover rounded-xl p-2"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
            بدون تصویر
          </div>
        )}
      </div>
    );
  },
},
    {
      key: "brand",
      label: "برند",
      render: (p) => (
        <span className="text-xs md:text-sm text-gray-700">{p.brand}</span>
      ),
    },
    {
      key: "category",
      label: "دسته‌بندی",
      render: (p) => (
        <span className="text-xs md:text-sm text-gray-700">{p.category}</span>
      ),
    },
    {
      key: "price",
      label: "قیمت",
      render: (p) => (
        <span className="text-btn font-Vazir-Bold text-sm md:text-base whitespace-nowrap">
          {formatPrice(p.price)} <span className="text-[11px] md:text-xs">تومان</span>
        </span>
      ),
    },
    {
      key: "rating",
      label: "امتیاز",
      render: (p) => (
        <span className="text-amber-500 text-sm md:text-base whitespace-nowrap">
          ⭐ {p.rating || "—"}
        </span>
      ),
    },
    {
      key: "inStock",
      label: "موجودی",
      render: (p) => (
        <span
          className={`font-Vazir-Bold text-sm md:text-base ${
            p.inStock ? "text-green-600" : "text-red-500"
          }`}
        >
          {p.inStock ? "✓ موجود" : "✕ ناموجود"}
        </span>
      ),
    },
    {
      key: "action",
      label: "",
      render: (p) => (
        <Link
          href={`/product/${p.id}`}
          className="inline-block bg-btn text-white px-3 py-1.5 rounded-full font-Vazir-Medium text-xs md:text-sm hover:bg-header transition-colors whitespace-nowrap"
        >
          مشاهده محصول
        </Link>
      ),
    },
  ];

  return (
    <main className="container mx-auto px-2 sm:px-4 py-4 md:py-10 font-Vazir-Medium">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-3 mb-4 md:mb-6 border-b border-gray-200 pb-6 px-1">
        <div>
          <h1 className="text-xl md:text-3xl font-Vazir-Bold text-gray-800 mb-1 md:mb-2 flex items-center gap-3">
            <span className="inline-flex items-center justify-center w-9 h-9 md:w-10 md:h-10 rounded-full bg-btnLink1">
              <Image
                src={compareIcon}
                alt="مقایسه"
                width={20}
                height={20}
                className="object-cover"
              />
            </span>
            مقایسه محصولات
          </h1>
          <p className="text-gray-500 text-xs md:text-sm">
            {compareList.length} محصول انتخاب شده (حداکثر {max} محصول)
          </p>
        </div>

        <button
          onClick={handleClearCompare}
          className="text-btn hover:text-red-600 font-Vazir-Medium text-sm md:text-base flex items-center gap-2 transition-colors self-start sm:self-auto"
        >
          <FaTrash size={14} />
          پاک کردن همه
        </button>
      </div>

      {/* موبایل: کارت عمودی */}
      <div className="md:hidden space-y-3 px-1">
        {compareList.map((p) => (
          <div
            key={p.id}
            className="bg-white rounded-xl border border-btnLink1 shadow-sm overflow-hidden"
          >
            <div className="flex justify-between items-center p-3 bg-gradient-to-l from-btnLink1/40 to-transparent border-b border-btnLink1 gap-2">
              <Link
                href={`/product/${p.id}`}
                className="font-Vazir-Bold text-base text-gray-800 hover:text-btn transition-colors line-clamp-1 flex-1"
              >
                {p.name}
              </Link>
              <button
                onClick={() => removeFromCompare(p.id)}
                className="text-gray-400 hover:text-red-500 transition-colors p-1 shrink-0"
                aria-label="حذف از مقایسه"
              >
                <FaTimes size={16} />
              </button>
            </div>

            <div className="divide-y divide-gray-100">
              {specs.map((spec, idx) => (
                <div
                  key={spec.key}
                  className={`flex justify-between items-center p-3 gap-3 ${
                    idx % 2 === 0 ? "bg-white" : "bg-gray-50/50"
                  }`}
                >
                  <span className="font-Vazir-Bold text-gray-700 text-sm shrink-0">
                    {spec.label || "—"}
                  </span>
                  <div className="text-left flex-1">{spec.render(p)}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* دسکتاپ: جدول */}
      <div className="hidden md:block bg-white rounded-2xl border border-btnLink1 shadow-sm overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th
                className="p-2.5 bg-gray-50 text-right font-Vazir-Bold text-gray-700 text-sm border-b border-l border-btnLink1"
                style={{ width: "90px" }}
              >
                ویژگی
              </th>
              {compareList.map((p) => (
                <th
                  key={p.id}
                  className="p-2.5 border-b border-l border-btnLink1 align-top"
                  style={{ minWidth: "150px" }}
                >
                  <div className="flex flex-col items-center gap-1.5 min-h-[70px]">
                    <Link
                      href={`/product/${p.id}`}
                      title={p.name}
                      className="font-Vazir-Bold text-sm text-gray-800 hover:text-btn transition-colors line-clamp-3 text-center leading-relaxed"
                    >
                      {p.name}
                    </Link>
                    <button
                      onClick={() => removeFromCompare(p.id)}
                      className="text-gray-400 hover:text-red-500 transition-colors"
                      aria-label="حذف از مقایسه"
                    >
                      <FaTimes size={14} />
                    </button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {specs.map((spec, idx) => (
              <tr
                key={spec.key}
                className={idx % 2 === 0 ? "bg-white" : "bg-gray-50/50"}
              >
                <td className="py-3 px-2.5 font-Vazir-Bold text-gray-700 text-sm border-b border-l border-btnLink1">
                  {spec.label}
                </td>
                {compareList.map((p) => (
                  <td
                    key={p.id}
                    className="p-2.5 text-center border-b border-l border-btnLink1"
                  >
                    {spec.render(p)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-center text-gray-500 text-sm md:text-base mt-4 md:mt-6 px-2">
        💡 برای مقایسه دقیق‌تر، حداکثر {max} محصول را انتخاب کنید
      </p>

      <Link
        href="/shop"
        className="mt-4 md:mt-6 border-2 border-btn text-btn flex items-center justify-center rounded-xl w-full sm:w-50 h-11 md:h-12 font-Vazir-Medium text-sm mx-auto hover:bg-btn hover:text-white transition"
      >
        بازگشت به فروشگاه
      </Link>
    </main>
  );
}

export default function ComparePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center">
          <p className="font-Vazir-Medium text-zinc-600">
            در حال بارگذاری صفحه مقایسه...
          </p>
        </div>
      }
    >
      <ProtectedRoute>
        <CompareContent />
      </ProtectedRoute>
    </Suspense>
  );
}