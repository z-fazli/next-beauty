import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { getProductBySlug, getRelatedProducts, formatPrice } from "@/lib/product";
import { toPersianNumber } from "@/lib/formatNumber";
import ProductInfo from "@/components/product/ProductInfo";
import ProductFeatures from "@/components/product/ProductFeatures";
import ProductTabs from "@/components/product/ProductTabs";
import ProductCard from "@/components/product/ProductCard";
import { FaHome, FaChevronLeft } from "react-icons/fa";

// ============================================
// ⭐ تابع تطبیق داده لوکال به فرمت کامپوننت
// ============================================
function adaptProductForUI(localProduct) {
  if (!localProduct) return null;

  return {
    // فیلدهای اصلی (همان‌طور که هست)
    id: localProduct.id,
    name: localProduct.name,
    slug: localProduct.slug,
    image: localProduct.image,
    brand: localProduct.brand,
    price: localProduct.price,
    rating: localProduct.rating || 4.5,
    inStock: localProduct.inStock ?? true,
    category: localProduct.category,
    categorySlug: localProduct.categorySlug,

    // ⭐ تبدیل oldPrice به discountPrice
    discountPrice: localProduct.oldPrice || null,

    // ⭐ تبدیل badge به فیلدهای مورد انتظار
    badge: localProduct.badge,

    // ⭐ ساخت توضیحات کوتاه از category
    shortDescription: `خرید ${localProduct.name} با کیفیت عالی از برند ${localProduct.brand}`,

    // ⭐ تعداد نظرات (پیش‌فرض)
    reviewCount: 0,

    // ⭐ توضیحات بلند برای تب‌ها
    description: `محصول ${localProduct.name} از دسته ${localProduct.category} با بهترین کیفیت و قیمت مناسب در فروشگاه ما موجود است. این محصول از برند معتبر ${localProduct.brand} بوده و دارای ضمانت اصالت کالا می‌باشد.`,
  };
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const localProduct = getProductBySlug(slug);

  if (!localProduct) {
    return { title: "محصول یافت نشد | فروشگاه" };
  }

  return {
    title: `${localProduct.name} | فروشگاه آرایشی`,
    description: `خرید ${localProduct.name} از برند ${localProduct.brand} با ضمانت اصالت و ارسال سریع`,
  };
}

export default async function ProductPage({ params }) {
  const { slug } = await params;

  // ۱. دریافت محصول از داده‌های لوکال
  const localProduct = getProductBySlug(slug);

  if (!localProduct) {
    notFound();
  }

  // ۲. ⭐ تطبیق داده برای کامپوننت‌ها
  const product = adaptProductForUI(localProduct);

  // ۳. محصولات مرتبط
  const relatedLocalProducts = getRelatedProducts(localProduct, 4);
  const relatedProducts = relatedLocalProducts.map(adaptProductForUI);

  return (
    <main className="container mx-auto px-4 py-6 md:py-10 font-Vazir-Medium">
      {/* Breadcrumb */}
      <nav
        aria-label="مسیر دسترسی"
        className="flex items-center gap-2 text-sm text-gray-500 mb-6 flex-wrap"
      >
        <Link href="/" className="flex items-center gap-1 hover:text-btn transition">
          <FaHome size={12} />
          خانه
        </Link>
        <FaChevronLeft size={10} className="text-gray-300" />
        <Link
          href={`/shop?category=${localProduct.categorySlug}`}
          className="hover:text-btn transition"
        >
          {localProduct.category}
        </Link>
        <FaChevronLeft size={10} className="text-gray-300" />
        <span className="text-gray-800 font-Vazir-Bold truncate max-w-xs">
          {localProduct.name}
        </span>
      </nav>

      {/* بخش اصلی: گالری + اطلاعات */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 mb-12">
        {/* گالری */}
        <div className="relative h-[400px] md:h-[500px] bg-gray-50 rounded-2xl overflow-hidden border border-gray-100">
          <Image
            src={localProduct.image}
            alt={localProduct.name}
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
            priority
          />
          {localProduct.badge && (
            <span className="absolute top-4 right-4 z-10 text-xs font-bold px-3 py-2 rounded-full text-white bg-amber-500">
              {localProduct.badge}
            </span>
          )}
        </div>

        {/* ⭐ استفاده از کامپوننت ProductInfo */}
        <ProductInfo product={product} />
      </section>

      {/* ویژگی‌ها */}
      <section className="mb-12">
        <ProductFeatures />
      </section>

      {/* تب‌ها */}
      <section className="mb-12 bg-white rounded-2xl p-6 md:p-8 border border-gray-100">
        <ProductTabs product={product} />
      </section>

      {/* محصولات مرتبط */}
      {relatedProducts.length > 0 && (
        <section className="mt-16">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-200">
            <h2 className="text-xl md:text-2xl font-Vazir-Bold text-gray-900">
              محصولات مرتبط
            </h2>
            <Link
              href={`/shop?category=${localProduct.categorySlug}`}
              className="text-sm text-btn hover:text-header transition flex items-center gap-1"
            >
              مشاهده همه
              <FaChevronLeft size={10} />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}