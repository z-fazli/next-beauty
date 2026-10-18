"use client";
import { useState } from "react";
import Image from "next/image";
import { FaSearchPlus, FaShieldAlt, FaTruck, FaUndo, FaAward } from "react-icons/fa";

export default function ProductGallery({ product }) {
  // پشتیبانی از هر دو ساختار
  const images =
    Array.isArray(product?.images) && product.images.length > 0
      ? product.images
      : product?.image
      ? [product.image]
      : [];

  const [activeIndex, setActiveIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 });

  const hasMultiple = images.length > 1;

  const handleMouseMove = (e) => {
    if (!isZoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomPos({ x, y });
  };

  if (images.length === 0) {
    return (
      <div className="w-full aspect-square bg-gray-100 rounded-2xl flex items-center justify-center text-gray-400 border border-gray-200">
        تصویری موجود نیست
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 w-full">
      <div className="flex flex-col-reverse md:flex-row gap-3">
        {/* بندانگشتی‌ها - فقط اگر بیش از یک تصویر باشد */}
        {hasMultiple && (
          <div className="flex md:flex-col gap-2 md:max-h-[500px] md:overflow-y-auto md:overflow-x-hidden px-1">
            {images.map((img, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`نمایش تصویر ${idx + 1}`}
                className={`relative shrink-0 w-16 h-16 md:w-20 md:h-20 rounded-lg overflow-hidden border-2 transition-all duration-200 ${
                  activeIndex === idx
                    ? "border-btn ring-2 ring-btn/30"
                    : "border-gray-200 hover:border-gray-400"
                }`}
              >
                <Image
                  src={img}
                  alt={`${product.name} ${idx + 1}`}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        )}

        {/* تصویر اصلی */}
        <div className="flex-1 relative">
          <div
            className={`relative aspect-square w-full overflow-hidden rounded-2xl border border-gray-200 bg-gray-50 ${
              hasMultiple ? "cursor-zoom-in" : "cursor-default"
            }`}
            onMouseEnter={() => hasMultiple && setIsZoomed(true)}
            onMouseLeave={() => setIsZoomed(false)}
            onMouseMove={handleMouseMove}
          >
            <Image
              src={images[activeIndex]}
              alt={product.name}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              priority
              className={`object-cover transition-transform duration-500 ease-out ${
                isZoomed ? "scale-" : "scale-100"
              }`}
              style={
                isZoomed
                  ? { transformOrigin: `${zoomPos.x}% ${zoomPos.y}%` }
                  : undefined
              }
            />

            {/* Badge دسته‌بندی */}
            <span className="absolute top-3 right-3 bg-btn text-white text-xs px-3 py-1 rounded-md z-10">
              {product.category}
            </span>

            {/* نشانگر زوم */}
            {!isZoomed && hasMultiple && (
              <div className="absolute top-3 left-3 bg-black/50 text-white w-8 h-8 rounded-full flex items-center justify-center pointer-events-none">
                <FaSearchPlus size={12} />
              </div>
            )}

            {/* شمارنده */}
            {hasMultiple && (
              <div className="absolute bottom-3 left-3 bg-black/60 text-white text-xs px-2.5 py-1 rounded-md backdrop-blur-sm">
                {activeIndex + 1} / {images.length}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* نوار اطمینان - جایگزین بندانگشتی وقتی فقط یک تصویر داریم */}
      {!hasMultiple && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {[
            { icon: FaShieldAlt, label: "ضمانت اصالت" },
            { icon: FaTruck, label: "ارسال سریع" },
            { icon: FaUndo, label: "۷ روز ضمانت بازگشت" },
            { icon: FaAward, label: "برند معتبر" },
          ].map((item, idx) => (
            <div
              key={idx}
              className="flex flex-col items-center justify-center gap-1.5 p-3 bg-gray-50 rounded-xl border border-gray-100 hover:bg-gray-100 transition"
            >
              <item.icon className="text-btn" size={20} />
              <span className="text-[11px] text-gray-700 text-center font-Vazir-Medium">
                {item.label}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}