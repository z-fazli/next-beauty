"use client";

import { useCart } from "@/context/CartContext";
import { useToast } from "@/context/ToastContext";
import { useConfirm } from "@/context/ConfirmContext";
import { toPersianNumber } from "@/lib/formatNumber";

const QuantityControl = ({ productId, className = "" }) => {
  // ✅ همه هوک‌ها بالای return شرطی
  const { items, updateQuantity, removeItem } = useCart();
  const toast = useToast();
  const confirm = useConfirm();

  const item = items.find((i) => i.id === productId);
  if (!item) return null;

  const isMin = item.quantity === 1;

  // ✅ کاهش: اگه روی ۱ باشه، اول تأیید بگیر بعد حذف
  const handleDecrease = async () => {
    if (isMin) {
      const ok = await confirm({
        title: "حذف محصول",
        message: `آیا از حذف «${item.name}» از سبد خرید مطمئنید؟`,
        confirmText: "بله، حذف کن",
        cancelText: "انصراف",
        variant: "danger",
      });

      if (ok) {
        removeItem(productId);
        toast.info("محصول از سبد خرید حذف شد");
      }
    } else {
      updateQuantity(productId, -1);
    }
  };

  return (
    <div
      className={`flex items-center justify-center border border-btn rounded text-zinc-800 ${className}`}
    >
      {/* افزایش */}
      <button
        type="button"
        onClick={() => updateQuantity(productId, +1)}
        className="p-2 rounded-full hover:bg-btn/10 transition"
        aria-label="افزایش تعداد"
      >
        +
      </button>

      {/* تعداد */}
      <span className="border-r border-r-btnLink1 border-l border-l-btnLink1 p-2 min-w-[40px] text-center font-Vazir-Medium">
        {toPersianNumber(item.quantity)}
      </span>

      {/* کاهش - اگه ۱ شد، تأیید بگیر و حذف کن */}
      <button
        type="button"
        onClick={handleDecrease}
        className={`p-2 hover:bg-btn/10 transition ${
          isMin ? "text-red-500 hover:bg-red-50" : ""
        }`}
        aria-label={isMin ? "حذف محصول" : "کاهش تعداد"}
        title={isMin ? "حذف محصول" : "کاهش تعداد"}
      >
        −
      </button>
    </div>
  );
};

export default QuantityControl;