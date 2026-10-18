import Link from "next/link";
import { notFound } from "next/navigation";
import { FaHome, FaChevronLeft } from "react-icons/fa";
import { products, categoryList } from "@/components/data/product";
import ProductCard from "@/components/product/ProductCard";

// سئو
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const category = categoryList.find((c) => c.slug === slug);

  if (!category || slug === "all") {
    return { title: "همه محصولات | فروشگاه آرایشی" };
  }

  return {
    title: `خرید ${category.title} | فروشگاه آرایشی`,
    description: `خرید انواع ${category.title} از برندهای معتبر با ضمانت اصالت و ارسال سریع`,
  };
}

export default async function CategoryPage({ params }) {
  const { slug } = await params;

  // بررسی وجود دسته‌بندی
  const category = categoryList.find((c) => c.slug === slug);
  if (!category) {
    notFound();
  }

  // فیلتر محصولات بر اساس slug
  let filteredProducts = products;
  if (slug !== "all") {
    filteredProducts = products.filter((p) => p.categorySlug === slug);
  }

  return (
    // ✅ اضافه شد: overflow-x-hidden برای جلوگیری از اسکرول افقی کل صفحه
    <main className="container mx-auto px-4 py-6 md:py-10 font-Vazir-Medium overflow-x-hidden">
      {/* بردکرامب */}
      <nav
        aria-label="مسیر دسترسی"
        className="flex items-center gap-2 text-sm text-gray-500 mb-6 flex-wrap"
      >
        <Link
          href="/"
          className="flex items-center gap-1 hover:text-btn transition"
        >
          <FaHome size={12} />
          خانه
        </Link>
        <FaChevronLeft size={10} className="text-gray-300" />
        <Link href="/category/all" className="hover:text-btn transition">
          فروشگاه
        </Link>
        {slug !== "all" && (
          <>
            <FaChevronLeft size={10} className="text-gray-300" />
            <span className="text-gray-800 font-Vazir-Bold">
              {category.title}
            </span>
          </>
        )}
      </nav>

      {/* هدر صفحه */}
      <div className="bg-gradient-to-l from-btn/5 to-header/5 rounded-2xl p-6 md:p-10 mb-8 border border-btn/10">
        <h1 className="text-3xl md:text-4xl font-Vazir-Bold text-gray-900 mb-2">
          {category.title}
        </h1>
        <p className="text-gray-600">
          {filteredProducts.length} محصول یافت شد
        </p>
      </div>

      {/* فیلتر دسته‌بندی سریع - ✅ اصلاح شد */}
      <div className="mb-6">
        <div className="flex items-center gap-2 flex-wrap">
          {categoryList.map((cat) => {
            const isActive = cat.slug === slug;
            return (
              <Link
                key={cat.slug}
                href={`/category/${cat.slug}`}
                className={`px-4 py-2 rounded-full text-sm font-Vazir-Bold transition-all duration-300 ${
                  isActive
                    ? "bg-btn text-white shadow-md"
                    : "bg-white text-gray-700 border border-gray-200 hover:border-btn hover:text-btn"
                }`}
              >
                {cat.title}
              </Link>
            );
          })}
        </div>
      </div>

      {/* گرید محصولات */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredProducts.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-gray-50 rounded-2xl border border-gray-100">
          <div className="text-6xl mb-4">😔</div>
          <h2 className="text-xl font-Vazir-Bold text-gray-800 mb-2">
            محصولی یافت نشد
          </h2>
          <p className="text-gray-500 mb-6">
            فعلاً محصولی در این دسته‌بندی موجود نیست.
          </p>
          <Link
            href="/category/all"
            className="inline-flex items-center gap-2 bg-btn hover:bg-header text-white px-6 py-2.5 rounded-lg font-Vazir-Bold transition"
          >
            مشاهده همه محصولات
          </Link>
        </div>
      )}
    </main>
  );
}