"use client";
import { useState } from "react";
import { FaStar, FaUserCircle, FaCheckCircle } from "react-icons/fa";


const STARS = Array.from({ length: 5 }, (_, i) => i + 1);

// محتوای پیش‌فرض بر اساس دسته‌بندی
function getDescriptionByCategory(product) {
  const baseDesc = `${product.name} از برند معتبر ${product.brand} یکی از بهترین محصولات دسته ${product.category} است که با کیفیت بالا و قیمت مناسب عرضه می‌شود. این محصول با استفاده از بهترین مواد اولیه تولید شده و مناسب استفاده روزانه می‌باشد.`;

  const categoryDetails = {
    "کرم":
      "این کرم با ترکیبات طبیعی و مغذی، به تغذیه و آبرسانی پوست کمک می‌کند. مناسب برای انواع پوست بوده و فاقد مواد مضر پارابن است.",
    "رژلب":
      "این رژ لب با فرمولاسیون ویژه، ماندگاری بالا و رنگی زنده دارد. بافت نرم و سبک آن باعث راحتی در استفاده طولانی مدت می‌شود.",
    "ریمل":
      "این ریمل با برس منحصر به فرد، حجم و طول مناسبی به مژه‌ها می‌بخشد. ضد آب بوده و در طول روز بدون ریزش باقی می‌ماند.",
    "پودر سایه":
      "این پودر سایه با رنگ‌های متنوع و ماندگاری بالا، جلوه‌ای زیبا به آرایش چشم می‌بخشد. بافت نرم و مخملی آن به راحتی روی پوست پخش می‌شود.",
    "لوازم جانبی":
      "این محصول جانبی با کیفیت بالا و طراحی ارگونومیک، استفاده آسان و راحتی را برای شما فراهم می‌کند.",
  };

  return baseDesc + " " + (categoryDetails[product.category] || "");
}

const sampleReviews = [
  {
    id: 1,
    name: "مریم احمدی",
    rating: 5,
    date: "۲ هفته پیش",
    comment: "محصول فوق‌العاده‌ای بود. کیفیتش عالی و بسته‌بندی محکم بود. پیشنهاد می‌کنم.",
    verified: true,
  },
  {
    id: 2,
    name: "زهرا کریمی",
    rating: 4,
    date: "۱ ماه پیش",
    comment: "خوب بود ولی انتظار بیشتری داشتم. با این حال ارزش خرید دارد.",
    verified: true,
  },
  {
    id: 3,
    name: "نازنین رضایی",
    rating: 5,
    date: "۱ ماه پیش",
    comment: "دقیقاً مطابق توضیحات بود. از خریدم راضی هستم.",
    verified: false,
  },
];

const tabs = [
  { id: "description", label: "توضیحات محصول" },
  { id: "specs", label: "مشخصات" },
  { id: "reviews", label: "نظرات کاربران" },
];

export default function ProductTabs({ product }) {
  const [activeTab, setActiveTab] = useState("description");
  const isAvailable = product.inStock !== false;

  // ساخت آرایه مشخصات بر اساس inStock
  const specs = [
    { label: "نام محصول", value: product.name },
    { label: "برند", value: product.brand },
    { label: "دسته‌بندی", value: product.category },
    { label: "کد محصول", value: `#${String(product.slug).padStart(4, "0")}` },
    { label: "امتیاز", value: `${product.rating} از ۵` },
    {
      label: "وضعیت موجودی",
      value: isAvailable ? "✓ موجود در انبار" : "✗ ناموجود",
      highlight: !isAvailable,
    },
  ];

  return (
    <section className="w-full">
      {/* دکمه‌های تب */}
      <div className="flex items-center gap-1 border-b border-gray-200 overflow-x-auto scrollbar-hide">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`relative px-5 py-3 text-sm font-Vazir-Bold whitespace-nowrap transition-colors ${
              activeTab === tab.id
                ? "text-btn"
                : "text-gray-500 hover:text-gray-800"
            }`}
          >
            {tab.label}
            {tab.id === "reviews" && (
              <span className="mr-1.5 text-xs text-gray-400">
                ({sampleReviews.length})
              </span>
            )}
            {activeTab === tab.id && (
              <span className="absolute bottom-0 right-0 left-0 h-0.5 bg-btn rounded-t-full" />
            )}
          </button>
        ))}
      </div>

      {/* محتوای تب */}
      <div className="py-6">
        {activeTab === "description" && (
          <div className="prose prose-sm max-w-none text-gray-700 leading-loose">
            <p className="text-justify">{getDescriptionByCategory(product)}</p>

            <h4 className="font-Vazir-Bold text-gray-900 mt-6 mb-3">
              ویژگی‌های برجسته:
            </h4>
            <ul className="space-y-2 text-gray-700">
              <li className="flex items-start gap-2">
                <FaCheckCircle
                  className="text-green-500 mt-1 shrink-0"
                  size={14}
                />
                <span>محصول اورجینال با ضمانت اصالت</span>
              </li>
              <li className="flex items-start gap-2">
                <FaCheckCircle
                  className="text-green-500 mt-1 shrink-0"
                  size={14}
                />
                <span>ساخته شده از مواد اولیه با کیفیت</span>
              </li>
              <li className="flex items-start gap-2">
                <FaCheckCircle
                  className="text-green-500 mt-1 shrink-0"
                  size={14}
                />
                <span>بسته‌بندی استاندارد و بهداشتی</span>
              </li>
              <li className="flex items-start gap-2">
                <FaCheckCircle
                  className="text-green-500 mt-1 shrink-0"
                  size={14}
                />
                <span>تاریخ انقضا معتبر</span>
              </li>
            </ul>
          </div>
        )}

        {activeTab === "specs" && (
          <div className="divide-y divide-gray-100 border border-gray-100 rounded-xl overflow-hidden">
            {specs.map((row, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-4 hover:bg-gray-50 transition"
              >
                <span className="text-sm text-gray-500">{row.label}</span>
                <span
                  className={`text-sm font-Vazir-Bold ${
                    row.highlight ? "text-red-600" : "text-gray-800"
                  }`}
                >
                  {row.value}
                </span>
              </div>
            ))}
          </div>
        )}

        {activeTab === "reviews" && (
          <div className="space-y-4">
            {/* خلاصه امتیاز */}
            <div className="flex items-center gap-6 p-5 bg-gradient-to-l from-amber-50 to-orange-50 rounded-xl border border-amber-100">
              <div className="text-center">
                <div className="text-4xl font-Vazir-Bold text-amber-600">
                  {product.rating}
                </div>
                <div className="flex gap-0.5 justify-center mt-1 text-amber-400">
                  {STARS.map((s) => (
                    <FaStar
                      key={s}
                      size={12}
                      className={
                        s <= Math.round(product.rating)
                          ? "text-amber-400"
                          : "text-gray-300"
                      }
                    />
                  ))}
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  از {sampleReviews.length} نظر
                </div>
              </div>
              <div className="flex-1 text-sm text-gray-600">
                اکثر خریداران از این محصول رضایت کامل داشته‌اند.
              </div>
            </div>

            {/* لیست نظرات */}
            {sampleReviews.map((review) => (
              <div
                key={review.id}
                className="p-5 border border-gray-100 rounded-xl hover:shadow-sm transition"
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex items-center gap-3">
                    <FaUserCircle size={36} className="text-gray-300" />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-Vazir-Bold text-sm text-gray-800">
                          {review.name}
                        </span>
                        {review.verified && (
                          <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full flex items-center gap-1">
                            <FaCheckCircle size={10} />
                            خریدار واقعی
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-gray-400">
                        {review.date}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-0.5 text-amber-400">
                    {STARS.map((s) => (
                      <FaStar
                        key={s}
                        size={12}
                        className={
                          s <= review.rating
                            ? "text-amber-400"
                            : "text-gray-300"
                        }
                      />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-gray-700 leading-loose">
                  {review.comment}
                </p>
              </div>
            ))}

            <button
              type="button"
              className="w-full py-3 border-2 border-dashed border-gray-300 rounded-xl text-sm text-gray-600 hover:border-btn hover:text-btn transition"
            >
              ثبت نظر جدید
            </button>
          </div>
        )}
      </div>
    </section>
  );
}