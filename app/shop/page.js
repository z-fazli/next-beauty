
"use client";

import { useState, useEffect, useCallback } from "react";

import Sidebar from "@/components/Sidebar";
import ShopToolbar from "@/components/shop/ShopToolbar";
import ProductCard from "@/components/product/ProductCard";

import {
  publicProductsAPI,
  publicCategoriesAPI,
  publicBrandsAPI,
  getImageUrl,
} from "@/lib/api";

import { useToast } from "@/context/ToastContext";

export default function Shop() {
  const toast = useToast();

  // ============================================
  // States
  // ============================================

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);

  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedBrand, setSelectedBrand] = useState("all");

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("default");
  const [maxPrice, setMaxPrice] = useState(2000000);

  const [currentPage, setCurrentPage] = useState(1);

  const [totalProducts, setTotalProducts] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [loading, setLoading] = useState(true);
  const [filtersLoading, setFiltersLoading] = useState(true);

  const itemsPerPage = 9;

  // ============================================
  // Load Categories and Brands
  // ============================================

  useEffect(() => {
    let active = true;

    const fetchFilters = async () => {
      try {
        setFiltersLoading(true);

        const [categoriesResponse, brandsResponse] =
          await Promise.all([
            publicCategoriesAPI.getAll(),
            publicBrandsAPI.getAll({ with_products: true }),
          ]);

        if (!active) return;

        const categoriesData =
          categoriesResponse.data?.data || [];

        const brandsData =
          brandsResponse.data?.data || [];

        setCategories(categoriesData);
        setBrands(brandsData);
      } catch (error) {
        console.error("Shop filters error:", error);

        if (active) {
          toast.error("دریافت دسته‌بندی‌ها و برندها با خطا مواجه شد");
        }
      } finally {
        if (active) {
          setFiltersLoading(false);
        }
      }
    };

    fetchFilters();

    return () => {
      active = false;
    };
  }, []);

  // ============================================
  // Fetch Products
  // ============================================

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);

      const sortMapping = {
        default: "latest",
        cheap: "price_asc",
        expensive: "price_desc",
        rate: "rating",
      };

      const params = {
        page: currentPage,
        per_page: itemsPerPage,
        sort: sortMapping[sort] || "latest",
      };

      if (selectedCategory !== "all") {
        params.category_id = Number(selectedCategory);
      }

      if (selectedBrand !== "all") {
        params.brand_id = Number(selectedBrand);
      }

      if (search.trim()) {
        params.search = search.trim();
      }

      if (maxPrice < 2000000) {
        params.max_price = maxPrice;
      }

      const response = await publicProductsAPI.getAll(params);

      const pagination = response.data?.data;

      const productsData = pagination?.data || [];

      const formattedProducts = productsData.map((product) => {
        const price = Number(product.price || 0);
        const salePrice = Number(product.sale_price || 0);

        const hasDiscount =
          salePrice > 0 && salePrice < price;

        return {
          id: Number(product.id),
          name: product.name,
          slug: product.slug,

          image: getImageUrl(product.main_image),

          price: hasDiscount ? salePrice : price,
          oldPrice: hasDiscount ? price : null,

          category: product.category?.title || "",
          categorySlug: product.category?.slug || "",
          categoryId: Number(
            product.category_id || product.category?.id || 0
          ),

          brand: product.brand?.name || "",
          brandId: Number(
            product.brand_id || product.brand?.id || 0
          ),
          brandSlug: product.brand?.slug || "",

          rating: Number(product.rating || 0),

          stock: Number(product.stock || 0),
          inStock: Number(product.stock || 0) > 0,
        };
      });

      setProducts(formattedProducts);

      setTotalProducts(Number(pagination?.total || 0));
      setTotalPages(Number(pagination?.last_page || 1));
    } catch (error) {
      console.error("Shop products error:", error);

      setProducts([]);
      setTotalProducts(0);
      setTotalPages(1);

      toast.error("دریافت محصولات فروشگاه با خطا مواجه شد");
    } finally {
      setLoading(false);
    }
  }, [
    currentPage,
    selectedCategory,
    selectedBrand,
    search,
    sort,
    maxPrice,
  ]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // ============================================
  // Reset Page When Filters Change
  // ============================================

  useEffect(() => {
    setCurrentPage(1);
  }, [
    selectedCategory,
    selectedBrand,
    search,
    sort,
    maxPrice,
  ]);

  // ============================================
  // Reset Filters
  // ============================================

  const resetFilters = () => {
    setSelectedCategory("all");
    setSelectedBrand("all");
    setMaxPrice(2000000);
    setSearch("");
    setSort("default");
    setCurrentPage(1);
  };

  // ============================================
  // Pagination
  // ============================================

  const changePage = (page) => {
    if (page < 1 || page > totalPages) return;

    setCurrentPage(page);

    window.scrollTo({
      top: 180,
      behavior: "smooth",
    });
  };

  // ============================================
  // Empty State
  // ============================================

  const selectedCategoryName =
    categories.find(
      (category) =>
        String(category.id) === selectedCategory
    )?.title || "";

  // ============================================
  // Render
  // ============================================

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
          <section className="mx-auto flex-1 min-w-0 w-full">

            <ShopToolbar
              search={search}
              setSearch={setSearch}
              sort={sort}
              setSort={setSort}
              total={totalProducts}
            />

            {/* تعداد محصولات */}
            <div className="mb-6">
              <div className="mb-4 text-gray-600 font-Vazir-Medium">
                نمایش{" "}
                <span className="font-bold text-btn">
                  {products.length}
                </span>{" "}
                از{" "}
                <span className="font-bold text-gray-800">
                  {totalProducts}
                </span>{" "}
                محصول
              </div>
            </div>

            {/* Loading */}
            {loading || filtersLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.from({ length: 9 }).map((_, index) => (
                  <div
                    key={index}
                    className="bg-white rounded-xl overflow-hidden border border-btnLink1 shadow animate-pulse"
                  >
                    <div className="h-64 bg-gray-200" />

                    <div className="p-4 space-y-4">
                      <div className="h-5 bg-gray-200 rounded w-3/4" />
                      <div className="h-4 bg-gray-200 rounded w-1/3" />
                      <div className="h-8 bg-gray-200 rounded w-full" />
                    </div>
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="bg-white rounded-xl p-10 text-center shadow">
                <div className="text-5xl mb-4">🔍</div>

                <h3 className="text-lg font-Vazir-Bold text-zinc-800 mb-2">
                  محصولی پیدا نشد
                </h3>

                {search.trim() && selectedCategory !== "all" ? (
                  <div className="space-y-4">
                    <p className="text-gray-500 text-sm">
                      محصولی با عبارت «{search}» در دسته‌ی{" "}
                      <span className="font-Vazir-Bold text-zinc-700">
                        {selectedCategoryName}
                      </span>{" "}
                      پیدا نشد.
                    </p>

                    <button
                      type="button"
                      onClick={() => setSelectedCategory("all")}
                      className="inline-flex items-center gap-2 bg-btn text-white px-5 py-2 rounded-lg text-sm font-Vazir-Medium hover:bg-header transition-colors"
                    >
                      جستجو در همه محصولات
                    </button>
                  </div>
                ) : search.trim() ? (
                  <p className="text-gray-600 text-sm font-Vazir-Medium">
                    محصولی با عبارت «{search}» پیدا نشد.
                  </p>
                ) : (
                  <p className="text-gray-600 text-sm font-Vazir-Medium">
                    با فیلترهای فعلی محصولی یافت نشد.
                  </p>
                )}

                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-5 bg-btn text-white px-5 py-2 rounded-lg hover:bg-header transition-colors"
                >
                  حذف فیلترها
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Pagination */}
      {!loading && totalPages > 1 && (
        <div className="flex justify-center items-center font-Vazir-Medium gap-2 mt-12 mb-6 flex-wrap">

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

          {Array.from(
            { length: totalPages },
            (_, index) => index + 1
          ).map((page) => (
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
