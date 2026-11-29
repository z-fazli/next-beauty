"use client";

import Image from "next/image";
import Link from "next/link";
import { MdClose } from "react-icons/md";
import { FaEye } from "react-icons/fa";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/context/ToastContext";
import { useConfirm } from "@/context/ConfirmContext";
import { toPersianNumber } from "@/lib/formatNumber";
import QuantityControl from "@/components/product/QuantityControl";

const CartItemRow = ({ product }) => {
  const { removeItem } = useCart();
  const toast = useToast();
  const confirm = useConfirm();

  const total = product.price * product.quantity;
  const isAvailable = product.inStock !== false;
  const productUrl = `/product/${product.slug}`;

  // ✅ اول تأیید بگیر، بعد حذف + toast
  const handleRemove = async () => {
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

  return (
    <div className="product w-full flex flex-col sm:flex-row bg-mobileMenu gap-3 p-2.5 my-2 rounded relative">
      {/* بج ناموجود - گوشه بالا راست */}
      {!isAvailable && (
        <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[9px] font-Vazir-Bold px-2 py-0.5 rounded-md z-10 shadow">
          ناموجود
        </span>
      )}

      {/* Image & Title - قابل کلیک */}
      <Link
        href={productUrl}
        className="imge flex items-center p-1 gap-4 flex-1 min-w-0 group/item cursor-pointer"
        aria-label={`مشاهده جزئیات ${product.name}`}
      >
        <div className="size-[72px] rounded-2xl overflow-hidden flex-shrink-0 bg-gray-100 relative">
          <Image
            src={product.image || "/images/placeholder.png"}
            alt={product.name}
            width={72}
            height={72}
            unoptimized
            className={`size-full object-cover transition-all duration-500 group-hover/item:scale-110 ${
              !isAvailable ? "grayscale opacity-70" : ""
            }`}
          />
          <div className="absolute inset-0 bg-black/0 group-hover/item:bg-black/30 transition-all duration-300 flex items-center justify-center">
            <FaEye
              size={20}
              className="text-white opacity-0 group-hover/item:opacity-100 transition-opacity duration-300"
            />
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <p className="font-Vazir-Medium text-zinc-800 whitespace-nowrap overflow-hidden text-ellipsis group-hover/item:text-btn transition-colors duration-300">
            {product.name}
          </p>
          {product.brand && (
            <p className="text-xs text-zinc-500 mt-0.5 font-Vazir-Light">
              {product.brand}
            </p>
          )}
        </div>

        {/* قیمت موبایل */}
        <div className="flex sm:hidden justify-center items-center text-zinc-800 gap-1 font-Vazir-Medium flex-shrink-0">
          <p>{toPersianNumber(product.price)}</p>
          <p className="text-xs">تومان</p>
        </div>
      </Link>

      {/* Price & Controls */}
      <div className="flex items-center justify-between sm:justify-center p-2 flex-shrink-0">
        {/* قیمت واحد دسکتاپ */}
        <div className="hidden sm:flex justify-center items-center text-zinc-800 gap-1 font-Vazir-Medium">
          <p>{toPersianNumber(product.price)}</p>
          <p className="text-xs">تومان</p>
        </div>

        {/* کنترل تعداد */}
        <QuantityControl productId={product.id} className="sm:mx-2" />

        {/* قیمت کل */}
        <div className="flex justify-center items-center text-zinc-800 gap-1 font-Vazir-Medium sm:ml-10">
          <p className="font-Vazir-Bold text-btn">{toPersianNumber(total)}</p>
          <p className="text-xs">تومان</p>
        </div>

        {/* دکمه حذف */}
        <button
          type="button"
          onClick={handleRemove}
          aria-label="حذف از سبد خرید"
          title="حذف از سبد"
          className="size-7 bg-btnLink1 hover:bg-btn rounded-full flex items-center justify-center transition flex-shrink-0"
        >
          <MdClose size={16} className="text-white" />
        </button>
      </div>
    </div>
  );
};

export default CartItemRow;
