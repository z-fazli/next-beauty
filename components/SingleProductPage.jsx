
import React, { useState } from "react";

import { FaMinus, FaPlus, FaHeart, FaShareAlt, FaStar } from "react-icons/fa";
import ProductCaption from "../pages/ProductCaption";
import ProductCommentPart from "../pages/ProductComment";

// داده‌های نمونه (این‌ها را از props یا API دریافت می‌کنید)
const productData = {
  image: "/src/Images/lip1.jpg",
  title: "رژ لب مایع مات میبلین",
  price: "۲۵۰,۰۰۰",
  country: "آمریکا",
  expiry: "۳ سال پس از تولید",
  description:
    "این رژ لب با فرمولاسیون سبک و ماندگاری بالا، رنگی غنی و مخملی به لب‌های شما می‌دهد. بدون حس چسبندگی و مناسب استفاده روزانه.",
  caption: "توضیحات تکمیلی درباره ترکیبات و نحوه استفاده...",
  
};

export default function SingleProduct() {
  const [captionPart, setCaptionPart] = useState(true);
  const [commentPart, setCommentPart] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [selectedColor, setSelectedColor] = useState("#ff0000"); // پیش‌فرض قرمز

  // توابع تغییر تعداد
  const increaseQty = () => setQuantity((prev) => prev + 1);
  const decreaseQty = () => setQuantity((prev) => (prev > 1 ? prev - 1 : 1));

  // توابع تغییر تب‌ها
  const handleCaptionClick = () => {
    setCaptionPart(true);
    setCommentPart(false);
  };

  const handleCommentClick = () => {
    setCaptionPart(false);
    setCommentPart(true);
  };

  return (
    <div className="wrapper flex flex-col max-w-6xl mx-auto px-4 py-8">
      {/* بخش اصلی: تصویر و جزئیات */}
      <div className="flex flex-col lg:flex-row gap-10 lg:gap-20 mb-12">
        {/* ستون تصویر */}
        <div className="w-full lg:w-1/2 flex justify-center items-start">
          <div className="relative w-full max-w-md aspect-[4/5] rounded-2xl overflow-hidden shadow shadow-btnLink1 border border-btnLink1">
            <img
              src={productData.image}
              alt={productData.title}
              className="w-full h-full object-cover"
            />
            {/* دکمه اشتراک‌گذاری روی عکس */}
            <button className="absolute top-4 left-4 p-2 bg-white/80 rounded-full shadow hover:bg-white transition-colors">
              <FaShareAlt className="text-gray-600" />
            </button>
          </div>
        </div>

        {/* ستون جزئیات */}
        <div className="w-full lg:w-1/2 flex flex-col justify-center">
          {/* عنوان و امتیاز */}
          <div className="mb-4 text-center">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-800 mb-3 font-Vazir-Bold">
              {productData.title}
            </h1>
       
          </div>

          {/* قیمت */}
          <div className="text-2xl  text-btn mb-6 font-Vazir-Medium text-center">
            {productData.price}{" "}
            <span className="text-lg text-gray-500 font-normal font-Vazir-Thin">
              تومان
            </span>
          </div>

          {/* مشخصات کلیدی */}
          <div className="space-y-3 text-gray-700 mb-10 border-b border-btnLink1 pb-10">
            <div className="flex  justify-center items-center  gap-5">
              <span className=" font-Vazir-Medium">کشور سازنده :</span>
              <span>{productData.country}</span>
            </div>
            <div className="flex  justify-center items-center  gap-5">
              <span className="font-Vazir-Medium">تاریخ انقضا :</span>
              <span>{productData.expiry}</span>
            </div>
          </div>

          {/* انتخاب رنگ (برای رژ لب ضروری است) */}
          <div className="mb-7 mx-auto flex justify-center items-center gap-5">
            <span className="block text-gray-700 font-Vazir-Medium mb-3">
                 انتخاب رنگ: 
            </span>
            <div className="flex gap-3 mb-5">
              {["#ff0000", "#800020", "#ffc0cb", "#000000"].map((color) => (
                <button
                  key={color}
                  onClick={() => setSelectedColor(color)}
                  className={`w-7 h-7 rounded-full border-2 transition-all ${
                    selectedColor === color
                      ? "border-gray-800 scale-110"
                      : "border-transparent hover:scale-105"
                  }`}
                  style={{ backgroundColor: color }}
                  aria-label={`Select color ${color}`}
                />
              ))}
            </div>
          </div>

          {/* انتخاب تعداد و دکمه خرید */}
          <div className=" mx-auto flex flex-col sm:flex-row items-center gap-4 mb-8">
            <div className="flex items-center border border-btnLink1 rounded-lg overflow-hidden">
              <button
                onClick={decreaseQty}
                className="p-3 border-l border-l-btnLink1 hover:bg-btn transition-colors text-btn hover:text-white"
              >
                <FaMinus />
              </button>
              <span className="w-12 text-center font-Vazir-Medium  text-btn  ">
                {quantity}
              </span>
              <button
                onClick={increaseQty}
                className="p-3 border-r border-r-btnLink1 hover:bg-btn hover:text-white text-btn transition-colors text-gray-60"
              >
                <FaPlus />
              </button>
            </div>

            <button
              type="submit"
              className=" border border-btn text-btn text-sm flex items-center justify-center rounded-full hover:bg-btn hover:text-white w-40 h-11 font-Vazir-Medium  p-3 cursor-pointer "
            >
              {" "}
              افزودن به سبد خرید
            </button>
          </div>

          {/* دکمه‌های علاقه‌مندی و مقایسه */}
          <div className="flex flex-col sm:flex-row gap-6 text-gray-600 text-sm mx-auto font-Vazir-Medium">
            <button className="flex items-center gap-2 hover:text-btn transition-colors">
              <FaHeart className="text-lg" />
              <span >افزودن به علاقه‌مندی‌ها</span>
            </button>
            <button className="flex items-center gap-2 hover:text-btn transition-colors">
              <FaShareAlt className="text-lg" />
              <span>مقایسه با محصول دیگر</span>
            </button>
          </div>
        </div>
      </div>

      {/* بخش تب‌ها: توضیحات و نظرات */}
      <div className="mt-12 ">
        <div className="flex border-b border-btnLink1 mb-8">
          <button
            onClick={handleCaptionClick}
            className={`pb-4 px-6 text-lg  font-Vazir-Bold transition-colors relative ${
              captionPart
                ? "text-btn"
                : "text-gray-600 hover:text-gray-700"
            }`}
          >
            توضیحات محصول
            {captionPart && (
              <span className="absolute bottom-0 right-0 left-0 h-1 bg-btn rounded-t-full"></span>
            )}
          </button>
          <button
            onClick={handleCommentClick}
            className={`pb-4 px-6 text-lg font-Vazir-Bold transition-colors relative ${
              commentPart
                ? "text-btn"
                : "text-gray-600 hover:text-gray-700"
            }`}
          >
            نظرات کاربران
            {commentPart && (
              <span className="absolute bottom-0 right-0 left-0 h-1 bg-btn rounded-t-full"></span>
            )}
          </button>
        </div>

        <div className="min-h-[200px]">
          {captionPart && <ProductCaption caption={productData.caption} />}
          {commentPart && <ProductCommentPart />}
        </div>
      </div>
    </div>
  );
}
