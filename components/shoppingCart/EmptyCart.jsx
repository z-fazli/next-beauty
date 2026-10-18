"use client";

import Image from "next/image";
import Link from "next/link";

import cartIcon from "@/public/images/shopping-cart.png";

const EmptyCart = () => {
  return (
    <div className="w-full flex flex-col items-center justify-center py-16">

      {/* Cart Icon */}

      <Image
        src={cartIcon}
        alt="Empty Cart"
        width={120}
        height={120}
        className="opacity-70"
      />

      {/* Title */}

      <h2 className="mt-8 text-2xl font-Vazir-Bold text-zinc-800">
        سبد خرید شما خالی است.
      </h2>

      {/* Description */}

      <p className="mt-3 text-zinc-500 font-Vazir-Medium text-center">
        هنوز محصولی به سبد خرید اضافه نکرده‌اید.
      </p>

      {/* Button */}

      <Link
        href="/shop"
        className="
          mt-8
          h-12
          px-8
          rounded-full
          bg-btn
          text-white
          font-Vazir-Medium
          flex
          items-center
          justify-center
          hover:opacity-90
          transition
          shadow-md
        "
      >
        بازگشت به فروشگاه
      </Link>
    </div>
  );
};

export default EmptyCart;