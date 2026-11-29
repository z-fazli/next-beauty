// app/shopping-cart/page.jsx
"use client";
import { Suspense } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { toPersianNumber } from "@/lib/formatNumber";
import CartItemRow from "@/components/shoppingCart/CartItemRow";
import { MdShoppingCart } from "react-icons/md";
import { useConfirm } from "@/context/ConfirmContext";
import { useToast } from "@/context/ToastContext";

function CartContent() {
  // ✅ همه هوک‌ها بالای کامپوننت، قبل از هر return شرطی
  const { items, totalPrice, clearCart } = useCart();
  const confirm = useConfirm();
  const toast = useToast();

  const safeItems = Array.isArray(items) ? items : [];
  const totalItems = safeItems.reduce((sum, item) => sum + (item.quantity || 1), 0);

  const shippingCost = safeItems.length > 0 ? 20000 : 0;
  const grandTotal = (totalPrice || 0) + shippingCost;

  const handleClearCart = async () => {
    const ok = await confirm({
      title: "خالی کردن سبد خرید",
      message: "آیا از خالی کردن سبد خرید مطمئنید؟",
      confirmText: "بله، خالی کن",
      cancelText: "انصراف",
      variant: "danger",
    });

    if (ok) {
      clearCart();
      toast.success("سبد خرید با موفقیت خالی شد");
    }
  };

  // ✅ return شرطی بعد از همه هوک‌ها
  if (safeItems.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-4" dir="rtl">
        <MdShoppingCart className="text-6xl text-zinc-600 mb-4" />
        <p className="text-xl font-Vazir-Medium text-zinc-700 mb-2">
          سبد خرید شما خالی است
        </p>
        <p className="text-sm font-Vazir-Thin text-zinc-500 mb-6">
          محصولات مورد علاقه‌تان را به سبد خرید اضافه کنید
        </p>
        <Link
          href="/shop"
          className="bg-btn text-white px-8 py-3 rounded-xl font-Vazir-Bold hover:opacity-90 transition"
        >
          شروع خرید
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-10 px-4" dir="rtl">
      <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
        <h1 className="text-3xl font-Vazir-Bold text-zinc-800">
          سبد خرید
          <span className="text-base font-Vazir-Medium text-zinc-500 mr-2">
            ({toPersianNumber(totalItems)} کالا)
          </span>
        </h1>

        <button
          onClick={handleClearCart}
          className="text-sm text-zinc-500 hover:text-red-600 transition font-Vazir-Medium"
        >
          خالی کردن سبد خرید
        </button>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          {safeItems.map((item) => (
            <CartItemRow key={item.id} product={item} />
          ))}

          <Link
            href="/shop"
            className="mt-6 border-2 border-btn text-btn flex items-center justify-center rounded-xl w-full sm:w-50 h-12 font-Vazir-Medium mx-auto lg:mx-0 hover:bg-btn hover:text-white transition"
          >
            بازگشت به فروشگاه
          </Link>
        </div>

        <div className="bg-btnLink1 p-5 rounded-2xl h-fit lg:sticky lg:top-4">
          <h2 className="font-Vazir-Bold text-lg text-zinc-800 mb-4 pb-3 border-b border-btn">
            خلاصه سفارش
          </h2>

          <div className="flex justify-between mb-3 text-zinc-700 font-Vazir-Medium">
            <span>تعداد اقلام:</span>
            <span>{toPersianNumber(totalItems)}</span>
          </div>

          <div className="flex justify-between mb-3 text-zinc-700 font-Vazir-Medium">
            <span>جمع کالاها:</span>
            <span>{toPersianNumber(totalPrice || 0)} تومان</span>
          </div>

          <div className="flex justify-between mb-4 text-zinc-700 font-Vazir-Medium">
            <span>هزینه ارسال:</span>
            <span>{toPersianNumber(shippingCost)} تومان</span>
          </div>

          <div className="border-t border-btn pt-4 flex justify-between font-Vazir-Bold text-zinc-800">
            <span>مجموع قابل پرداخت:</span>
            <span>{toPersianNumber(grandTotal)} تومان</span>
          </div>

          <Link
            href="/checkOut"
            className="block text-center bg-btn text-white py-3 rounded-xl mt-6 font-Vazir-Bold hover:opacity-90 transition active:scale-[0.98]"
          >
            ادامه فرایند خرید
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function CartPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center">
          <p className="font-Vazir-Medium text-zinc-600">
            در حال بارگذاری سبد خرید...
          </p>
        </div>
      }
    >
      <CartContent />
    </Suspense>
  );
}