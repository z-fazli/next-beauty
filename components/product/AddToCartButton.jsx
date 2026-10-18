"use client";

import { useState, useRef, useEffect } from "react";
import { useCart } from "@/context/CartContext";
import { FaShoppingCart, FaCheck } from "react-icons/fa";
import { toPersianNumber } from "@/lib/formatNumber";
 

const AddToCartButton = ({
  product,
  quantity = 1,
  className = "",
  showQuantitySelector = false,
}) => {
  const { addItem, hasItem, getItemQuantity } = useCart();
  const [selectedQty, setSelectedQty] = useState(quantity);
  const [showSuccess, setShowSuccess] = useState(false);
  const timeoutRef = useRef(null);

  // پاک‌سازی تایمر هنگام unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  // ✅ اصلاح: product.id به‌جای product.slug
  const inCart = hasItem(product.id);
  const currentQty = getItemQuantity(product.id);

  const handleAdd = () => {
    const success = addItem(product, selectedQty);
    if (success) {
      setShowSuccess(true);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => setShowSuccess(false), 1500);
    }
  };

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {/* انتخاب تعداد */}
      {showQuantitySelector && (
        <div className="flex items-center border border-btnLink1 rounded-lg overflow-hidden">
          <button
            type="button"
            onClick={() => setSelectedQty((q) => Math.max(1, q - 1))}
            className="px-3 py-2 hover:bg-mobileMenu transition"
            aria-label="کاهش تعداد"
          >
            −
          </button>
          <span className="px-4 py-2 border-x border-btnLink1 min-w-[50px] text-center font-Vazir-Medium">
            {toPersianNumber(selectedQty)}
          </span>
          <button
            type="button"
            onClick={() => setSelectedQty((q) => q + 1)}
            className="px-3 py-2 hover:bg-mobileMenu transition"
            aria-label="افزایش تعداد"
          >
            +
          </button>
        </div>
      )}

      {/* دکمه اصلی */}
      <button
        type="button"
        onClick={handleAdd}
        className={`flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-Vazir-Bold text-white transition-all duration-200 active:scale-[0.98] shadow-md hover:shadow-lg ${
          showSuccess ? "bg-green-600" : "bg-btn hover:opacity-90"
        }`}
      >
        {showSuccess ? (
          <>
            <FaCheck />
            <span>اضافه شد!</span>
            {inCart && (
              <span className="text-xs">
                (مجموع {toPersianNumber(currentQty)} عدد)
              </span>
            )}
          </>
        ) : (
          <>
            <FaShoppingCart />
            <span>افزودن به سبد خرید</span>
          </>
        )}
      </button>
    </div>
  );
};

export default AddToCartButton;