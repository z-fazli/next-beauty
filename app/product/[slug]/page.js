
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  getProductBySlug,
  getRelatedProducts,
} from "@/lib/product";
import { publicProductsAPI, getImageUrl } from "@/lib/api";
import { toPersianNumber } from "@/lib/formatNumber";
import ProductInfo from "@/components/product/ProductInfo";
import ProductFeatures from "@/components/product/ProductFeatures";
import ProductTabs from "@/components/product/ProductTabs";
import ProductCard from "@/components/product/ProductCard";
import { FaHome, FaChevronLeft } from "react-icons/fa";

// ============================================
// تبدیل محصول API به ساختار مورد انتظار UI
// ============================================
function adaptApiProduct(item) {
  if (!item) return null;

  const category = item.category || {};
  const brand = item.brand || {};

  const price = Number(item.price || 0);
  const salePrice = Number(item.sale_price || 0);

  return {
    id: item.id,
    name: item.name,
    slug: item.slug,
    image: getImageUrl(item.main_image),
    brand: brand.name || "بدون برند",
    price,
    discountPrice:
      salePrice > 0 && salePrice < price ? salePrice : null,
    rating: Number(item.rating || 0),
    reviewCount: 0,
    stock: Number(item.stock || 0),
    inStock: Number(item.stock || 0) > 0,
    category: category.title || "",
    categorySlug: category.slug || "",
    badge: item.badge || null,
    shortDescription: item.description || "",
    description: item.description || "",
  };
}

// ============================================
// تبدیل محصول لوکال (محافظت از محصولات قدیمی)
// ============================================
function adaptLocalProduct(item) {
  if (!item) return null;

  return {
    id: item.id,
    name: item.name,
    slug: item.slug,
    image: item.image,
    brand: item.brand,
    price: item.price,
    discountPrice: item.oldPrice || null,
    rating: item.rating || 4.5,
    reviewCount: 0,
    stock: item.stock ?? (item.inStock ? 1 : 0),
    inStock: item.inStock ?? true,
    category: item.category,
    categorySlug: item.categorySlug,
    badge: item.badge,
    shortDescription: `خرید ${item.name} با کیفیت عالی از برند ${item.brand}`,
    description: `محصول ${item.name} از دسته ${item.category} با بهترین کیفیت و قیمت مناسب در فروشگاه ما موجود است. این محصول از برند معتبر ${item.brand} بوده و دارای ضمانت اصالت کالا می‌باشد.`,
  };
}

// ============================================
// دریافت محصول از API
// ============================================
async function getApiProduct(slug) {
  try {
    const response = await publicProductsAPI.getOne(slug);

    return {
      product: response.data?.data || null,
      related: response.data?.related || [],
    };
  } catch (error) {
    console.error("Get product API error:", error);
    return {
      product: null,
      related: [],
    };
  }
}

// ============================================
// Metadata
// ============================================
export async function generateMetadata({ params }) {
  const { slug } = await params;

  const { product: apiProduct } = await getApiProduct(slug);

  if (apiProduct) {
    return {
      title: `${apiProduct.name} | فروشگاه آرایشی`,
      description:
        apiProduct.description ||
        `خرید ${apiProduct.name} با ضمانت اصالت و ارسال سریع`,
    };
  }

  const localProduct = getProductBySlug(slug);

  if (!localProduct) {
    return { title: "محصول یافت نشد | فروشگاه" };
  }

  return {
    title: `${localProduct.name} | فروشگاه آرایشی`,
    description: `خرید ${localProduct.name} از برند ${localProduct.brand} با ضمانت اصالت و ارسال سریع`,
  };
}

// ============================================
// Product Page
// ============================================
export default async function ProductPage({ params }) {
  const { slug } = await params;

  // 1. ابتدا دریافت محصول از API
  const { product: apiProduct, related: apiRelated } =
    await getApiProduct(slug);

  let product;
  let relatedProducts = [];
  let category;
  let categorySlug;

  // ============================================
  // 2. اگر محصول در دیتابیس پیدا شد
  // ============================================
  if (apiProduct) {
    product = adaptApiProduct(apiProduct);

    relatedProducts = apiRelated.map(adaptApiProduct);

    category = apiProduct.category?.title || "";
    categorySlug = apiProduct.category?.slug || "";
  } else {
    // ============================================
    // 3. Fallback به محصولات قدیمی لوکال
    // ============================================
    const localProduct = getProductBySlug(slug);

    if (!localProduct) {
      notFound();
    }

    product = adaptLocalProduct(localProduct);

    const localRelated = getRelatedProducts(localProduct, 4);

    relatedProducts = localRelated.map(adaptLocalProduct);

    category = localProduct.category;
    categorySlug = localProduct.categorySlug;
  }

  return (
    <main className="container mx-auto px-4 py-6 md:py-10 font-Vazir-Medium">
      {/* Breadcrumb */}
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

        <Link
          href={`/shop?category=${categorySlug}`}
          className="hover:text-btn transition"
        >
          {category}
        </Link>

        <FaChevronLeft size={10} className="text-gray-300" />

        <span className="text-gray-800 font-Vazir-Bold truncate max-w-xs">
          {product.name}
        </span>
      </nav>

      {/* بخش اصلی: گالری + اطلاعات */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 mb-12">
        {/* گالری */}
        <div className="relative h-[400px] md:h-[500px] bg-gray-50 rounded-2xl overflow-hidden border border-gray-100">
          <Image
            src={product.image || "/images/placeholder.png"}
            alt={product.name}
            fill
            unoptimized
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
            priority
          />

          {product.badge && (
            <span className="absolute top-4 right-4 z-10 text-xs font-bold px-3 py-2 rounded-full text-white bg-amber-500">
              {product.badge}
            </span>
          )}
        </div>

        {/* اطلاعات محصول */}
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
              href={`/shop?category=${categorySlug}`}
              className="text-sm text-btn hover:text-header transition flex items-center gap-1"
            >
              مشاهده همه
              <FaChevronLeft size={10} />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
