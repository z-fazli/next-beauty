"use client";

import { useMemo, useState, useEffect } from "react";
import { products } from "@/components/data/product";
import Sidebar from "@/components/Sidebar";
import ShopToolbar from "@/components/shop/ShopToolbar";
import ProductCard from "@/components/product/ProductCard";

export default function Shop() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedBrand, setSelectedBrand] = useState("همه");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("default");
  const [maxPrice, setMaxPrice] = useState(2000000);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 9;

  // ── برندها ──
  const brands = [...new Set(products.map((item) => item.brand))];

  // ── دسته‌ها (از دیتای محصولات استخراج می‌شه) ──
  const categories = [
    ...new Map(products.map((p) => [p.categorySlug, p.category])).entries(),
  ].map(([slug, name]) => ({ slug, name }));

  // ── فیلتر ──
  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();

    return products.filter((product) => {
      const matchCategory =
        selectedCategory === "all"
          ? true
          : product.categorySlug === selectedCategory;

      const matchBrand =
        selectedBrand === "همه" ? true : product.brand === selectedBrand;

      const matchPrice = product.price <= maxPrice;

      const matchSearch =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q) ||
        product.brand.toLowerCase().includes(q) ||
        product.categorySlug.toLowerCase().includes(q);

      return matchCategory && matchBrand && matchPrice && matchSearch;
    });
  }, [selectedCategory, selectedBrand, maxPrice, search]);

  // ── سورت ──
  const sortedProducts = useMemo(() => {
    const items = [...filteredProducts];

    switch (sort) {
      case "cheap":
        items.sort((a, b) => a.price - b.price);
        break;
      case "expensive":
        items.sort((a, b) => b.price - a.price);
        break;
      case "rate":
        items.sort((a, b) => b.rating - a.rating);
        break;
      default:
        break;
    }

    return items;
  }, [filteredProducts, sort]);

  // ── ریست فیلترها ──
  const resetFilters = () => {
    setSelectedCategory("all");
    setSelectedBrand("همه");
    setMaxPrice(2000000);
  };

  // ── صفحه‌بندی ──
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return sortedProducts.slice(start, start + itemsPerPage);
  }, [sortedProducts, currentPage]);

  const totalPages = Math.ceil(sortedProducts.length / itemsPerPage);

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, selectedBrand, maxPrice, search]);

  const changePage = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 180, behavior: "smooth" });
  };

  // ── پیام هوشمند حالت خالی ──
  const q = search.trim().toLowerCase();
  const hasResultWithoutCategory = q
    ? products.some(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.categorySlug.toLowerCase().includes(q)
      )
    : false;

  const selectedCategoryName =
    categories.find((c) => c.slug === selectedCategory)?.name || "";

  return (
    <>
      {/* عنوان */}
      <h1 className="w-full bg-btnLink1 py-10 text-5xl font-Vazir-Bold text-zinc-800 text-center mb-8">
        فروشگاه
      </h1>

      {/* Layout */}
      <div className="w-full max-w-[1400px] mx-auto px-8 py-10">
        <div className="flex flex-col md:flex-row gap-8 items-start">
          {/* Sidebar */}
          <Sidebar
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            selectedBrand={selectedBrand}
            setSelectedBrand={setSelectedBrand}
            maxPrice={maxPrice}
            setMaxPrice={setMaxPrice}
            brands={brands}
            categories={categories}
            resetFilters={resetFilters}
          />

          {/* Products */}
          <section className="mx-auto flex-1 min-w-0">
            <ShopToolbar
              search={search}
              setSearch={setSearch}
              sort={sort}
              setSort={setSort}
              total={sortedProducts.length}
            />

            <div className="mb-6">
              <div className="mb-4 text-gray-600 font-Vazir-Medium">
                نمایش{" "}
                <span className="font-bold text-btn">
                  {paginatedProducts.length}
                </span>{" "}
                از{" "}
                <span className="font-bold text-gray-800">
                  {sortedProducts.length}
                </span>{" "}
                محصول
              </div>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="bg-white rounded-xl p-10 text-center shadow">
                <div className="text-5xl mb-4">🔍</div>
                <h3 className="text-lg font-Vazir-Bold text-zinc-800 mb-2">
                  محصولی پیدا نشد
                </h3>

                {q && selectedCategory !== "all" && hasResultWithoutCategory ? (
                  <div className="space-y-4">
                    <p className="text-gray-500 text-sm">
                      محصولی با عبارت «{search}» در دسته‌ی{" "}
                      <span className="font-Vazir-Bold text-zinc-700">
                        {selectedCategoryName}
                      </span>{" "}
                      پیدا نشد، اما در دسته‌های دیگر موجود است.
                    </p>
                    <button
                      onClick={() => setSelectedCategory("all")}
                      className="inline-flex items-center gap-2 bg-btn text-white px-5 py-2 rounded-lg text-sm font-Vazir-Medium hover:bg-header transition-colors"
                    >
                      جستجو در همه محصولات
                    </button>
                  </div>
                ) : q && selectedCategory !== "all" && !hasResultWithoutCategory ? (
                  <p className="text-gray-600 text-sm font-Vazir-Medium">
                    محصولی با عبارت «{search}» پیدا نشد.
                  </p>
                ) : (
                  <p className="text-gray-600 text-sm font-Vazir-Medium">
                    با فیلترهای فعلی محصولی یافت نشد.
                  </p>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {paginatedProducts.map((product) => (
                  <ProductCard key={product.slug} product={product} />
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center font-Vazir-Medium  gap-2 mt-12 mb-6">
          <button
            disabled={currentPage === 1}
            onClick={() => changePage(currentPage - 1)}
            className={`px-4 py-2 rounded-lg duration-300 ${
              currentPage === 1
                ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                : "bg-btn text-white hover:bg-header"
            }`}
          >
            قبلی
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <button
              key={page}
              onClick={() => changePage(page)}
              className={`w-11 h-11 rounded-full border transition-all duration-300 ${
                currentPage === page
                  ? "bg-btn text-white border-btn scale-110"
                  : "bg-white border-btnLink1 hover:bg-btnLink1"
              }`}
            >
              {page}
            </button>
          ))}

          <button
            disabled={currentPage === totalPages}
            onClick={() => changePage(currentPage + 1)}
            className={`px-4 py-2 rounded-lg duration-300 ${
              currentPage === totalPages
                ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                : "bg-btn text-white hover:bg-header"
            }`}
          >
            بعدی
          </button>
        </div>
      )}
    </>
  );
}