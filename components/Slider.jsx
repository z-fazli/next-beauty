"use client";

import Link from "next/link";
import Image from "next/image";
import React, { useState, useEffect, useCallback, useRef } from "react";

const slides = [
  {
    id: 1,
    image: "/images/bgSlider11.jpg",
    title: "زیبایی طبیعی",
    description: "محصولات اورجینال با بیوتی شاپ",
    button: "مشاهده محصولات",
  },
  {
    id: 2,
    image: "/images/bgSlider10.jpg",
    title: "رنگ های جذاب",
    description: "بهترین محصولات آرایشی و بهداشتی",
    button: "مشاهده محصولات",
  },

  {
    id: 3,
    image: "/images/bgSlider14.jpg",
    title: "برترین برندها ",
    description: "جدیدترین محصولات لب و چشم",
    button: " مشاهده محصولات",
  },
];

const Slider = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false); // برای تشخیص وضعیت Hover
  const [touchStart, setTouchStart] = useState(null);
  const [touchEnd, setTouchEnd] = useState(null);
  const minSwipeDistance = 50;

  // استفاده از Ref برای ذخیره اینتروال تا بتوانیم آن را پاکسازی کنیم
  const intervalRef = useRef(null);

  // تابع تغییر به اسلاید بعدی
  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
  }, []);

  const goToPrev = useCallback(() => {
    setCurrentIndex((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  }, []);

  const goToSlide = (index) => setCurrentIndex(index);

  // منطق تایمر خودکار
  useEffect(() => {
    // اگر اسلایدر متوقف شده (مثلاً کاربر ماوس را روی آن نگه داشته)، تایمر را متوقف کن
    if (isPaused) return;

    intervalRef.current = setInterval(() => {
      goToNext();
    }, 5000); // 10000 میلی‌ثانیه = 10 ثانیه

    // پاکسازی تایمر هنگام خروج از کامپوننت یا تغییر وضعیت isPaused
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isPaused, goToNext]); // وابستگی به isPaused و goToNext

  // مدیریت لمسی (Swipe)
  const onTouchStart = (e) => {
    setIsPaused(true); // توقف خودکار هنگام لمس
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = () => {
    setIsPaused(false); // شروع مجدد خودکار پس از اتمام لمس
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    if (distance > minSwipeDistance) goToNext();
    else if (distance < -minSwipeDistance) goToPrev();
  };

  // پشتیبانی از کیبورد
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "ArrowLeft") goToPrev();
      if (e.key === "ArrowRight") goToNext();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goToNext, goToPrev]);

  return (
    <div
      className="relative w-full h-[600px] overflow-hidden bg-gray-900 group cursor-pointer"
      onMouseEnter={() => setIsPaused(true)} // توقف هنگام ورود ماوس
      onMouseLeave={() => setIsPaused(false)} // شروع مجدد هنگام خروج ماوس
    >
      <div
        className="w-full h-full relative"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        {slides.map((slide, index) => (
          <div
            key={slide.id}
            className={`absolute top-0 left-0 w-full h-full transition-opacity duration-700 ease-in-out ${
              index === currentIndex ? "opacity-100 z-10" : "opacity-0 z-0"
            }`}
          >
            <Image
              src={slide.image}
              alt={slide.title}
              width={1920}
              height={600}
              className="w-full h-full object-cover"
            />

            <div className="absolute top-15 left-0 right-15 bg-transparent p-8 text-zinc-900 font-Vazir-Bold ">
              <h2 className="text-3xl md:text-5xl font-bold mb-5">
                {slide.title}
              </h2>
              <p className=" text-lg md:text-xl opacity-90">
                {slide.description}
              </p>
              <Link
                href="/shop"
                className=" border-2 border-zinc-800  hover:text-zinc-800 mr-10   flex items-center justify-center rounded-full w-40 h-10 font-Vazir-Medium  mt-7 hover:bg-transparent bg-zinc-800 text-white transition-all duration-200 "
              >
                {slide.button}
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* دکمه‌ها */}
      <button
        onClick={goToPrev}
        className="absolute top-1/2 left-4 md:left-8 transform -translate-y-1/2 bg-black/40 hover:bg-black/70 text-white p-3 rounded-full z-20 transition-all"
      >
        ←
      </button>

      <button
        onClick={goToNext}
        className="absolute top-1/2 right-4 md:right-8 transform -translate-y-1/2 bg-black/40 hover:bg-black/70 text-white p-3 rounded-full z-20 transition-all"
      >
        →
      </button>

      {/* نوار پیشرفت (اختیاری - برای زیبایی بیشتر) */}
      {!isPaused && (
        <div className="absolute bottom-0 left-0 w-full h-1 bg-gray-700 z-30">
          <div
            className="h-full bg-white transition-all duration-[10000ms] ease-linear"
            style={{ width: isPaused ? "0%" : "100%" }}
          />
        </div>
      )}

      {/* نقاط */}
      <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-3 z-20">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`w-3 h-3 rounded-full transition-all ${
              currentIndex === index ? "bg-white scale-125" : "bg-white/50"
            }`}
          />
        ))}
      </div>
    </div>
  );
};

export default Slider;
