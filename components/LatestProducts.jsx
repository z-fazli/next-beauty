
"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";

import { publicProductsAPI, getImageUrl } from "@/lib/api";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/context/ToastContext";

const LatestProducts = () => {
  const [newProducts, setNewProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addedIds, setAddedIds] = useState(new Set());

  const { addItem, getItemQuantity } = useCart();
  const toast = useToast();

  // فرمت قیمت
  const formatPrice = (price) =>
    new Intl.NumberFormat("fa-IR").format(price || 0);

  // دریافت جدیدترین محصولات از API
  useEffect(() => {
    let isMounted = true;

    const fetchLatestProducts = async () => {
      try {
        setLoading(true);

        const response = await publicProductsAPI.getAll({
          sort: "latest",
          per_page: 4,
        });

        // ساختار پاسخ paginate در Laravel
        const products = response.data?.data?.data || [];

        const formattedProducts = products.map((product) => {
          const price = Number(product.price || 0);
          const salePrice = Number(product.sale_price || 0);

          const hasDiscount =
            salePrice > 0 && salePrice < price;

          return {
            id: Number(product.id),
            name: product.name,
            slug: product.slug,
            brand:
              product.brand?.name ||
              product.brand_name ||
              "",
            image: getImageUrl(product.main_image),
            price: hasDiscount ? salePrice : price,
            oldPrice: hasDiscount ? price : null,
            stock: Number(product.stock || 0),
          };
        });

        if (isMounted) {
          setNewProducts(formattedProducts);
        }
      } catch (error) {
        console.error("Error fetching latest products:", error);

        if (isMounted) {
          toast.error("دریافت جدیدترین محصولات با خطا مواجه شد");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchLatestProducts();

    return () => {
      isMounted = false;
    };
  }, []);

  // افزودن محصول به سبد خرید
  const handleAddToCart = (product) => {
    const ok = addItem(product, 1);

    if (!ok) return;

    setAddedIds((prev) => new Set(prev).add(product.id));

    setTimeout(() => {
      setAddedIds((prev) => {
        const next = new Set(prev);
        next.delete(product.id);
        return next;
      });
    }, 1500);
  };

  return (
    <div className="container">
      <section className="py-16 bg-gray-50 rounded-2xl">
        <div className="container mx-auto px-4">

          {/* عنوان */}
          <div className="text-center mb-12 border-b border-gray-200 pb-5">
            <span className="text-btn uppercase tracking-wider font-Vazir-Medium">
              تازه رسیده‌ها
            </span>

            <h2 className="text-3xl text-gray-800 mb-2 font-Vazir-Bold mt-2">
              جدیدترین محصولات
            </h2>
          </div>

          {/* گرید محصولات */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="h-[420px] rounded-xl bg-white border border-gray-100 animate-pulse"
                />
              ))}
            </div>
          ) : newProducts.length === 0 ? (
            <p className="text-center text-gray-500 py-10 font-Vazir-Medium">
              در حال حاضر محصولی برای نمایش وجود ندارد.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {newProducts.map((product) => {
                const isAdded = addedIds.has(product.id);
                const inCartQty = getItemQuantity(product.id);

                return (
                  <div
                    key={product.id}
                    className="group relative bg-gray-50 rounded-xl border border-btnLink1 shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden"
                  >
                    {/* Badge تعداد در سبد */}
                    {inCartQty > 0 && (
                      <span className="absolute top-3 right-3 z-10 bg-header text-white text-[11px] font-Vazir-Bold w-6 h-6 rounded-full flex items-center justify-center shadow-md">
                        {inCartQty}
                      </span>
                    )}

                    {/* تصویر محصول */}
                    <Link
                      href={`/product/${product.slug}`}
                      className="relative h-64 overflow-hidden bg-gray-50 block"
                      aria-label={`مشاهده ${product.name}`}
                    >
                      <Image
                        src={product.image || "/images/placeholder.png"}
                        alt={product.name}
                        fill
                        unoptimized
                        sizes="(max-width: 640px) 100vw,
                          (max-width: 1024px) 50vw,
                          25vw"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />

                      {/* نشانگر جدید */}
                      <div className="absolute top-3 left-3">
                        <span className="bg-btn text-white text-xs font-Vazir-Medium px-2 py-1 rounded-full flex items-center justify-center shadow-sm">
                          جدید
                        </span>
                      </div>

                      {/* دکمه مشاهده سریع */}
                      <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center pointer-events-none">
                        <div className="bg-white text-gray-800 p-3 rounded-full shadow-lg group-hover:bg-btnLink1 group-hover:text-white transition-colors transform translate-y-4 group-hover:translate-y-0 duration-300 flex items-center justify-center">
                          <Image
                            src="/images/search.png"
                            width={24}
                            height={24}
                            alt="Search Icon"
                            className="size-6"
                          />
                        </div>
                      </div>
                    </Link>

                    {/* اطلاعات محصول */}
                    <div className="p-4 text-center">
                      <p className="text-gray-500 text-xs mb-1 font-Vazir-Thin">
                        {product.brand}
                      </p>

                      <h3 className="text-base font-Vazir-Bold text-gray-800 mb-2 truncate hover:text-btn transition-colors cursor-pointer">
                        {product.name}
                      </h3>

                      {/* قیمت */}
                      <p className="text-gray-900 font-Vazir-Medium">
                        {product.oldPrice && (
                          <span className="text-gray-500 text-sm line-through ml-2">
                            {formatPrice(product.oldPrice)}
                          </span>
                        )}

                        {formatPrice(product.price)}{" "}
                        <span className="text-xs font-Vazir-Thin mb-5">
                          تومان
                        </span>
                      </p>

                      {/* دکمه افزودن به سبد */}
                      <button
                        type="button"
                        onClick={() => handleAddToCart(product)}
                        className={`mt-5 mx-auto border text-sm flex items-center justify-center gap-2 rounded-full w-40 h-10 font-Vazir-Medium px-2 cursor-pointer transition-all duration-300 ${
                          isAdded
                            ? "bg-green-600 border-green-600 text-white"
                            : "border-btn bg-transparent text-btn hover:bg-btn hover:text-white"
                        }`}
                      >
                        {isAdded ? (
                          <>
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="16"
                              height="16"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="3"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <polyline points="20 6 9 17 4 12" />
                            </svg>

                            اضافه شد!
                          </>
                        ) : (
                          "افزودن به سبد خرید"
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* دکمه مشاهده همه */}
          <div className="text-center mt-10">
            <Link
              href="/shop"
              className="inline-block border-2 border-btn text-btn px-8 py-3 rounded-full font-Vazir-Bold hover:bg-btn hover:text-white transition-colors duration-300"
            >
              مشاهده تمام محصولات
            </Link>
          </div>

        </div>
      </section>
    </div>
  );
};

export default LatestProducts;
