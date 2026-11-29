"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/context/ToastContext";
import { toPersianNumber } from "@/lib/formatNumber";
import { checkoutAPI } from "@/lib/api";
import ProtectedRoute from "@/components/auth/ProtectedRoute";

// ✅ مقادیر مطابق اعتبارسنجی Laravel: in:card,cod,wallet
const PAYMENT_OPTIONS = [
  { value: "cod", label: "پرداخت در محل" },
  { value: "card", label: "کارت به کارت" },
  { value: "wallet", label: "پرداخت آنلاین" },
];

const SHIPPING_COST = 20000;

const CheckoutContent = () => {
  const { items, totalItems, totalPrice, clearCart } = useCart();
  const toast = useToast();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [orderNumber, setOrderNumber] = useState("");
  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: "",
    postalCode: "",
    paymentMethod: "cod",
    notes: "",
  });

  const grandTotal = totalPrice + SHIPPING_COST;

  // ── هندلر تغییر فیلدها ──
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  // ── اعتبارسنجی مرحلهٔ ۲ ──
  const validateStep2 = () => {
    if (!form.name.trim()) {
      toast.error("نام و نام خانوادگی را وارد کنید");
      return false;
    }
    const phone = form.phone.replace(/\s/g, "");
    if (!/^09\d{9}$/.test(phone)) {
      toast.error("شماره تماس معتبر نیست (مثال: 09121234567)");
      return false;
    }
    if (!form.address.trim()) {
      toast.error("آدرس کامل را وارد کنید");
      return false;
    }
    return true;
  };

  // ── ثبت سفارش در بک‌اند ──
  const submitOrder = async () => {
    if (!form.name.trim()) {
      toast.error("نام را وارد کنید");
      return;
    }
    if (!form.phone.trim()) {
      toast.error("شماره تلفن را وارد کنید");
      return;
    }
    if (!form.address.trim()) {
      toast.error("آدرس را وارد کنید");
      return;
    }
    if (!form.paymentMethod) {
      toast.error("روش پرداخت را انتخاب کنید");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        address: {
          full_name: form.name.trim(),
          phone: form.phone.trim(),
          address: form.address.trim(),
          city: null,
          province: null,
          postal_code: form.postalCode.trim() || null,
        },
        items: items.map((i) => ({
          product_id: Number(i.id),
          quantity: Number(i.quantity),
        })),
        payment_method: form.paymentMethod,
        notes: form.notes.trim() || null,
      };

      const res = await checkoutAPI.create(payload);
      const data = res.data?.data ?? res.data;
      setOrderNumber(data?.order_number || data?.orderNumber || "");
      clearCart();
      setStep(4);
      toast.success("سفارش شما با موفقیت ثبت شد");
    } catch (err) {
      console.error("خطا در ثبت سفارش:", err);
      const d = err.response?.data;
      let firstMessage = d?.message || "خطا در ثبت سفارش";
      if (d?.errors) {
        const firstError = Object.values(d.errors);
        if (Array.isArray(firstError) && firstError.length > 0) {
          firstMessage = firstError;
        }
      }
      toast.error(firstMessage);
    } finally {
      setSubmitting(false);
    }
  };

  // ── ناوبری مراحل ──
  const handleNext = () => {
    if (step === 2 && !validateStep2()) return;
    if (step === 3) {
      submitOrder();
      return;
    }
    setStep((s) => Math.min(4, s + 1));
  };

  const handlePrev = () => setStep((s) => Math.max(1, s - 1));

  // ════════════════════════════════════════════
  //  صفحهٔ موفقیت (مرحلهٔ ۴)
  // ════════════════════════════════════════════
  if (step === 4) {
    return (
      <div className="container mx-auto py-10 px-4" dir="rtl">
        <div className="max-w-md mx-auto text-center py-12 bg-white rounded-2xl shadow p-8">
          <div className="text-6xl mb-4">✅</div>
          <h2 className="text-2xl font-Vazir-Bold text-green-600 mb-2">
            سفارش شما ثبت شد!
          </h2>
          <p className="text-zinc-600 mb-6 font-Vazir-Medium">
            کد پیگیری:{" "}
            <strong dir="ltr" className="text-btn">
              {orderNumber || "—"}
            </strong>
          </p>
          <Link
            href="/"
            className="bg-btn text-white px-8 py-3 rounded-xl font-Vazir-Bold hover:opacity-90 inline-block transition"
          >
            بازگشت به خانه
          </Link>
        </div>
      </div>
    );
  }

  // ════════════════════════════════════════════
  //  سبد خالی
  // ════════════════════════════════════════════
  if (items.length === 0) {
    return (
      <div
        className="min-h-[60vh] flex flex-col items-center justify-center px-4"
        dir="rtl"
      >
        <p className="text-xl font-Vazir-Medium text-zinc-700 mb-2">
          سبد خرید شما خالی است
        </p>
        <Link
          href="/shopping-cart"
          className="bg-btn text-white px-8 py-3 rounded-xl font-Vazir-Bold hover:opacity-90 transition"
        >
          بازگشت به سبد خرید
        </Link>
      </div>
    );
  }

  // ════════════════════════════════════════════
  //  فرم اصلی (مراحل ۱ تا ۳)
  // ════════════════════════════════════════════
  return (
    <div className="container mx-auto py-10 px-4" dir="rtl">
      <h1 className="text-3xl font-Vazir-Bold text-zinc-800 mb-8 text-center">
        تکمیل خرید
      </h1>

      {/* ── نوار مراحل ── */}
      <div className="flex items-center justify-center gap-2 mb-10 font-Vazir-Medium">
        {["سبد خرید", "آدرس", "پرداخت", "تأیید"].map((label, i) => (
          <div key={i} className="flex items-center gap-2">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center font-Vazir-Bold ${
                step > i + 1
                  ? "bg-green-600 text-white"
                  : step === i + 1
                  ? "bg-btn text-white"
                  : "bg-gray-200 text-gray-500"
              }`}
            >
              {i + 1}
            </div>
            <span className="font-Vazir-Medium text-sm text-zinc-700">
              {label}
            </span>
            {i < 3 && <span className="text-gray-300 mx-2">────</span>}
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* ── فرم ── */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow">
          {/* مرحله ۱: بررسی سبد */}
          {step === 1 && (
            <div>
              <h2 className="font-Vazir-Bold text-xl mb-4">بررسی سبد خرید</h2>
              <div className="space-y-2">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex justify-between items-center p-3 bg-gray-50 rounded-lg"
                  >
                    <span className="font-Vazir-Medium">{item.name}</span>
                    <span className="text-zinc-600 font-Vazir-Medium">
                      {toPersianNumber(item.quantity)} ×{" "}
                      {toPersianNumber(item.price)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* مرحله ۲: آدرس */}
          {step === 2 && (
            <div>
              <h2 className="font-Vazir-Bold text-xl mb-4">آدرس ارسال</h2>
              <div className="space-y-4">
                <input
                  type="text"
                  name="name"
                  placeholder="نام و نام خانوادگی"
                  value={form.name}
                  onChange={handleChange}
                  className="w-full font-Vazir-Medium border border-gray-300 rounded-lg p-3 focus:border-btn outline-none transition"
                />
                <input
                  type="tel"
                  name="phone"
                  placeholder="شماره تماس (مثال: 09121234567)"
                  value={form.phone}
                  onChange={handleChange}
                  dir="ltr"
                  className="w-full border border-gray-300 rounded-lg p-3 focus:border-btn font-Vazir-Medium outline-none transition text-left"
                />
                <textarea
                  name="address"
                  placeholder="آدرس کامل"
                  rows={3}
                  value={form.address}
                  onChange={handleChange}
                  className="w-full font-Vazir-Medium border border-gray-300 rounded-lg p-3 focus:border-btn outline-none transition"
                />
                <input
                  type="text"
                  name="postalCode"
                  placeholder="کد پستی (اختیاری)"
                  value={form.postalCode}
                  onChange={handleChange}
                  className="w-full font-Vazir-Medium border border-gray-300 rounded-lg p-3 focus:border-btn outline-none transition"
                />
                <textarea
                  name="notes"
                  placeholder="توضیحات سفارش (اختیاری)"
                  rows={2}
                  value={form.notes}
                  onChange={handleChange}
                  className="w-full font-Vazir-Medium border border-gray-300 rounded-lg p-3 focus:border-btn outline-none transition"
                />
              </div>
            </div>
          )}

          {/* مرحله ۳: روش پرداخت */}
          {step === 3 && (
            <div>
              <h2 className="font-Vazir-Bold text-xl mb-4">روش پرداخت</h2>
              <div className="space-y-3">
                {PAYMENT_OPTIONS.map((opt) => (
                  <label
                    key={opt.value}
                    className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition ${
                      form.paymentMethod === opt.value
                        ? "border-btn bg-btn/5"
                        : "border-gray-200 hover:border-btn"
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={opt.value}
                      checked={form.paymentMethod === opt.value}
                      onChange={handleChange}
                      className="accent-[var(--color-btn)]"
                    />
                    <span className="font-Vazir-Medium">{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* ── دکمه‌های ناوبری ── */}
          {step < 4 && (
            <div className="flex justify-between mt-8 font-Vazir-Medium">
              <button
                onClick={handlePrev}
                disabled={step === 1 || submitting}
                className="px-6 py-2 border border-btn text-btn rounded-lg hover:bg-btn hover:text-white transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                قبلی
              </button>
              <button
                onClick={handleNext}
                disabled={submitting}
                className="px-6 py-2 bg-btn text-white rounded-lg hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {submitting && (
                  <span className="size-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                )}
                {submitting
                  ? "در حال ثبت..."
                  : step === 3
                  ? "پرداخت نهایی"
                  : "بعدی"}
              </button>
            </div>
          )}
        </div>

        {/* ── خلاصه سفارش ── */}
        <div className="bg-btnLink1 p-5 rounded-2xl h-fit lg:sticky lg:top-4">
          <h2 className="font-Vazir-Bold text-lg mb-4 pb-3 border-b border-btn">
            خلاصه سفارش
          </h2>

          <div className="flex justify-between mb-3 text-zinc-700 font-Vazir-Medium">
            <span>تعداد اقلام:</span>
            <span>{toPersianNumber(totalItems)}</span>
          </div>

          <div className="flex justify-between mb-3 text-zinc-700 font-Vazir-Medium">
            <span>جمع کالاها:</span>
            <span>{toPersianNumber(totalPrice)} تومان</span>
          </div>

          <div className="flex justify-between mb-4 text-zinc-700 font-Vazir-Medium">
            <span>هزینه ارسال:</span>
            <span>{toPersianNumber(SHIPPING_COST)} تومان</span>
          </div>

          <div className="border-t border-btn pt-4 flex justify-between font-Vazir-Bold text-zinc-800">
            <span>مجموع:</span>
            <span>{toPersianNumber(grandTotal)} تومان</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// ✅ ProtectedRoute: اگر لاگین نباشد، مودال لاگین باز می‌شود
// ProtectedRoute: اگر لاگین نباشد، مودال لاگین باز می‌شود
export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center">
          <p className="font-Vazir-Medium text-zinc-600">
            در حال بارگذاری صفحه تسویه‌حساب...
          </p>
        </div>
      }
    >
      <ProtectedRoute>
        <CheckoutContent />
      </ProtectedRoute>
    </Suspense>
  );
}