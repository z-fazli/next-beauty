import { products } from "@/components/data/product.js";

export function formatPrice(price) {
  if (price === undefined || price === null) return "۰";
  const persianDigits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
  return price
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",")
    .replace(/\d/g, (d) => persianDigits[d]);
}

export function getProductById(id) {
  if (id === undefined || id === null) return null;
  const numericId = Number(id);
  if (Number.isNaN(numericId)) return null;
  return products.find((p) => p.id === numericId) || null;
}

// ⭐⭐⭐ این تابع حتماً باید وجود داشته باشد
export function getProductBySlug(slug) {
  if (!slug || typeof slug !== "string") return null;
  return products.find((p) => p.slug === slug) || null;
}

export function getRelatedProducts(currentProduct, limit = 4) {
  if (!currentProduct) return [];
  return products
    .filter(
      (p) =>
        p.id !== currentProduct.id &&
        (p.categorySlug === currentProduct.categorySlug ||
          p.brand === currentProduct.brand)
    )
    .slice(0, limit);
}

export function getBestsellers(limit = 4) {
  return products
    .filter((p) => p.badge || p.oldPrice)
    .slice(0, limit);
}

export function getAllProducts() {
  return [...products].sort((a, b) => a.id - b.id);
}

export function getProductsByCategory(categorySlug, limit = null) {
  const filtered = products.filter((p) => p.categorySlug === categorySlug);
  return limit ? filtered.slice(0, limit) : filtered;
}

export { products };