"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useToast } from "@/context/ToastContext";
import { useConfirm } from "@/context/ConfirmContext";
import { MdClose, MdDeleteOutline, MdAdd, MdRemove } from "react-icons/md";
import { useCart } from "@/context/CartContext";
import { toPersianNumber } from "@/lib/formatNumber";

export default function ShoppingCartDrawer() {
  const {
    items,
    totalItems,
    totalPrice,
    isCartDrawerOpen,
    closeCartDrawer,
    updateQuantity,
    removeItem,
  } = useCart();
  const toast = useToast();
  const confirm = useConfirm();

  // بستن پنل با کلید Escape و جلوگیری از اسکرول صفحه
  useEffect(() => {
    if (!isCartDrawerOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        closeCartDrawer();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isCartDrawerOpen, closeCartDrawer]);
  const handleRemove = async (product) => {
    const ok = await confirm({
      title: "حذف محصول",
      message: `آیا از حذف «${product.name}» از سبد خرید مطمئنید؟`,
      confirmText: "بله، حذف کن",
      cancelText: "انصراف",
      variant: "danger",
    });

    if (ok) {
      removeItem(product.id);
      toast.info("محصول از سبد خرید حذف شد");
    }
  };

  if (!isCartDrawerOpen) return null;

  return (
    <div className="fixed inset-0 z-[100]" dir="rtl">
      {/* پس‌زمینه تیره */}
      <button
        type="button"
        aria-label="بستن سبد خرید"
        onClick={closeCartDrawer}
        className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
      />

      {/* پنل کشویی از سمت چپ */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="سبد خرید"
        className="absolute left-0 top-0 h-full w-[80vw] max-w-[420px] bg-mobileMenu shadow-2xl flex flex-col animate-[cartSlideIn_0.3s_ease-out]"
      >
        {/* سربرگ */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-dotted border-btn bg-header3">
          <div>
            <h2 className="font-Vazir-Bold text-lg text-zinc-800">
              سبد خرید شما
            </h2>
            <p className="font-Vazir-Light text-sm text-zinc-600 mt-1">
              {toPersianNumber(totalItems)} محصول در سبد خرید
            </p>
          </div>

          <button
            type="button"
            onClick={closeCartDrawer}
            aria-label="بستن"
            className="size-9 rounded-full bg-white hover:bg-btn hover:text-white text-btn flex items-center justify-center transition"
          >
            <MdClose size={22} />
          </button>
        </div>

        {/* محتوای سبد */}
        <div className="flex-1 overflow-y-auto px-4 py-3">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center">
              <div className="size-20 rounded-full bg-header3/50 flex items-center justify-center mb-4">
                <span className="text-4xl">🛒</span>
              </div>

              <p className="font-Vazir-Bold text-zinc-700">
                سبد خرید شما خالی است
              </p>

              <p className="font-Vazir-Light text-sm text-zinc-500 mt-2">
                هنوز محصولی به سبد خرید اضافه نکرده‌اید.
              </p>

              <button
                type="button"
                onClick={closeCartDrawer}
                className="mt-5 px-6 py-2.5 rounded-lg bg-btn text-white font-Vazir-Medium hover:bg-btnLink1 transition"
              >
                ادامه خرید
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((product) => (
                <div
                  key={product.id}
                  className="flex gap-3 p-3 rounded-xl bg-mobileMenu border border-header3"
                >
                  {/* تصویر و نام محصول */}
                  <Link
                    href={`/product/${product.slug}`}
                    onClick={closeCartDrawer}
                    className="size-[76px] rounded-lg overflow-hidden bg-white flex-shrink-0"
                  >
                    <Image
                      src={product.image || "/images/placeholder.png"}
                      alt={product.name || "محصول"}
                      width={76}
                      height={76}
                      unoptimized
                      className="size-full object-cover"
                    />
                  </Link>

                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/product/${product.slug}`}
                      onClick={closeCartDrawer}
                      className="block font-Vazir-Medium text-sm text-zinc-800 line-clamp-2 hover:text-btn transition"
                    >
                      {product.name}
                    </Link>

                    <p className="font-Vazir-Bold text-sm text-btn mt-2">
                      {toPersianNumber(product.price)} تومان
                    </p>

                    {/* کنترل تعداد و حذف */}
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center gap-2 bg-white rounded-lg border border-gray-200 px-1 py-1">
                        <button
                          type="button"
                          onClick={() => updateQuantity(product.id, 1)}
                          aria-label="افزایش تعداد"
                          className="size-6 flex items-center justify-center text-zinc-700 hover:text-btn"
                        >
                          <MdAdd size={18} />
                        </button>

                        <span className="min-w-5 text-center text-sm font-Vazir-Medium">
                          {toPersianNumber(product.quantity || 1)}
                        </span>

                        <button
                          type="button"
                          onClick={() => {
                            if ((product.quantity || 1) > 1) {
                              updateQuantity(product.id, -1);
                            }
                          }}
                          aria-label="کاهش تعداد"
                          disabled={(product.quantity || 1) <= 1}
                          className="size-6 flex items-center justify-center text-zinc-700 hover:text-btn disabled:opacity-30"
                        >
                          <MdRemove size={18} />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRemove(product)}
                        aria-label="حذف محصول"
                        className="size-8 rounded-full flex items-center justify-center text-btn hover:bg-red-50 transition"
                      >
                        <MdDeleteOutline size={20} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* جمع کل و دکمه‌ها */}
        {items.length > 0 && (
          <div className="border-t border-header3 p-5 bg-mobileMenu space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-Vazir-Medium text-sm text-zinc-600">
                جمع کل:
              </span>

              <span className="font-Vazir-Bold text-lg text-btn">
                {toPersianNumber(totalPrice)} تومان
              </span>
            </div>

            <Link
              href="/shopping-cart"
              onClick={closeCartDrawer}
              className="block w-full text-center rounded-lg bg-btn hover:bg-header text-white py-3 font-Vazir-Medium transition"
            >
              مشاهده سبد خرید
            </Link>

            <button
              type="button"
              onClick={closeCartDrawer}
              className="w-full text-center text-sm text-zinc-500 hover:text-zinc-800 font-Vazir-Medium transition"
            >
              ادامه خرید
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
