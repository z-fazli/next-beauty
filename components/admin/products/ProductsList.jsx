// components/admin/products/ProductsList.jsx
"use client";

import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  adminProductsAPI,
  adminCategoriesAPI,
  adminBrandsAPI,
  getImageUrl,
} from "@/lib/api";
import Image from "next/image";
import {
  products as initialProducts,
  categoryList,
} from "@/components/data/product";
import { useToast } from "@/context/ToastContext";
import {
  MdAdd,
  MdImageNotSupported,
  MdRefresh,
  MdInventory2,
  MdStar,
  MdStarBorder,
  MdSearchOff,
  MdLocalOffer,
  MdShoppingBag,
} from "react-icons/md";
import { FiPackage } from "react-icons/fi";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import AdminPagination from "@/components/admin/AdminPagination";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import ProductFilters from "./ProductFilters";

const ITEMS_PER_PAGE = 20;

// =====================================================
// =============== Helper Functions ===================
// =====================================================

const formatPrice = (price) => {
  if (price === null || price === undefined || price === "") return "-";
  return Number(price).toLocaleString("fa-IR") + " تومان";
};

const getProductTitle = (p) => p.name || "بدون نام";

const getCategoryTitle = (slug) => {
  if (!slug) return "-";
  const cat = categoryList.find((c) => c.slug === slug);
  return cat?.title || slug;
};

const calculateDiscountPercent = (price, oldPrice) => {
  if (!oldPrice || !price || oldPrice <= price) return null;
  return Math.round(((oldPrice - price) / oldPrice) * 100);
};

const hasDiscount = (p) => p.oldPrice && p.oldPrice > p.price;

// =====================================================
// =============== UI Helper Components ===============
// =====================================================

function RatingStars({ rating = 0, size = "text-base" }) {
  const stars = [];
  const fullStars = Math.floor(rating);
  const hasHalf = rating - fullStars >= 0.5;

  for (let i = 0; i < fullStars; i++) {
    stars.push(<MdStar key={`f-${i}`} className={`${size} text-yellow-400`} />);
  }
  if (hasHalf) {
    stars.push(
      <MdStar key="h" className={`${size} text-yellow-400 opacity-60`} />,
    );
  }
  const empty = 5 - stars.length;
  for (let i = 0; i < empty; i++) {
    stars.push(
      <MdStarBorder key={`e-${i}`} className={`${size} text-zinc-300`} />,
    );
  }

  if (rating === 0) {
    return <span className="text-xs text-zinc-400 font-Vazir-Light">—</span>;
  }

  return (
    <div className="flex items-center gap-0.5">
      <div className="flex items-center">{stars}</div>
      <span className="text-xs text-zinc-500 font-Vazir-Medium mr-1">
        {rating.toFixed(1)}
      </span>
    </div>
  );
}

function StockBadge({ inStock }) {
  if (inStock === true) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-Vazir-Bold bg-green-50 text-green-700">
        موجود
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-Vazir-Bold bg-red-50 text-red-700">
      ناموجود
    </span>
  );
}

function FeaturedBadge({ featured }) {
  if (!featured) return null;
  return (
    <span
      title="محصول ویژه"
      className="inline-flex items-center justify-center size-7 rounded-full bg-yellow-50 text-yellow-600"
    >
      <MdStar className="text-base" />
    </span>
  );
}

function ProductBadge({ badge }) {
  if (!badge) return null;
  let bgClass = "bg-red-100 text-red-700";
  if (badge.includes("جدید")) bgClass = "bg-blue-100 text-blue-700";
  if (badge.includes("پرفروش")) bgClass = "bg-purple-100 text-purple-700";

  return (
    <span
      className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-Vazir-Bold shrink-0 ${bgClass}`}
    >
      {badge}
    </span>
  );
}

function ProductImage({ src, name }) {
  const [error, setError] = useState(false);

  if (error || !src) {
    return (
      <div className="size-12 rounded-lg bg-zinc-100 flex items-center justify-center text-zinc-400 shrink-0 border border-zinc-200">
        <MdImageNotSupported className="text-xl" />
      </div>
    );
  }

  return (
    <div className="relative size-12 rounded-lg overflow-hidden bg-zinc-100 border border-zinc-200 shrink-0">
      <Image
        src={src}
        alt={name}
        fill
        sizes="48px"
        className="object-cover"
        onError={() => setError(true)}
        unoptimized
      />
    </div>
  );
}

function PriceCell({ product }) {
  if (hasDiscount(product)) {
    return (
      <div className="flex flex-col">
        <span className="text-sm font-Vazir-Bold text-red-600">
          {Number(product.price).toLocaleString("fa-IR")}
          <span className="text-[10px] text-zinc-400 font-Vazir-Light mr-0.5">
            تومان
          </span>
        </span>
        <span className="text-xs text-zinc-400 line-through font-Vazir-Light">
          {Number(product.oldPrice).toLocaleString("fa-IR")}
        </span>
      </div>
    );
  }
  return (
    <span className="text-sm font-Vazir-Bold text-zinc-800">
      {Number(product.price || 0).toLocaleString("fa-IR")}
      <span className="text-[10px] text-zinc-400 font-Vazir-Light mr-0.5">
        تومان
      </span>
    </span>
  );
}

function StatCard({ label, value, icon: Icon, color }) {
  return (
    <div className="bg-white rounded-2xl border border-zinc-200 p-4">
      <div className="flex items-center gap-3">
        <div
          className={`size-10 rounded-xl flex items-center justify-center ${color}`}
        >
          <Icon className="text-xl" />
        </div>
        <div className="min-w-0">
          <p className="text-xs text-zinc-500 font-Vazir-Medium truncate">
            {label}
          </p>
          <p className="text-lg font-Vazir-Bold text-zinc-800">
            {Number(value).toLocaleString("fa-IR")}
          </p>
        </div>
      </div>
    </div>
  );
}

function EmptyState({ hasFilters, onClear }) {
  return (
    <div className="p-12 text-center">
      <div className="size-16 mx-auto mb-4 rounded-full bg-zinc-100 flex items-center justify-center">
        {hasFilters ? (
          <MdSearchOff className="text-3xl text-zinc-400" />
        ) : (
          <MdInventory2 className="text-3xl text-zinc-400" />
        )}
      </div>
      <h3 className="text-lg font-Vazir-Bold text-zinc-800 mb-2">
        {hasFilters ? "نتیجه‌ای یافت نشد" : "محصولی وجود ندارد"}
      </h3>
      <p className="text-sm text-zinc-500 font-Vazir-Medium mb-4">
        {hasFilters
          ? "با فیلترهای فعلی محصولی پیدا نشد. فیلترها را تغییر دهید."
          : "برای شروع، اولین محصول خود را اضافه کنید."}
      </p>
      {hasFilters ? (
        <button
          onClick={onClear}
          className="inline-flex items-center gap-1.5 h-10 px-5 rounded-lg bg-btn text-white font-Vazir-Medium text-sm hover:opacity-90 transition"
        >
          پاک کردن فیلترها
        </button>
      ) : (
        <a
          href="/admin/product/new"
          className="inline-flex items-center gap-1.5 h-10 px-5 rounded-lg bg-btn text-white font-Vazir-Medium text-sm hover:opacity-90 transition"
        >
          <MdAdd className="text-lg" />
          افزودن اولین محصول
        </a>
      )}
    </div>
  );
}

function ActionsMenu({
  product,
  isOpen,
  loading,
  onToggle,
  onView,
  onEdit,
  onDelete,
  onToggleFeatured,
}) {
  // ✅ اصلاح: استفاده از useRef به‌جای useState برای ref
  const menuRef = useRef(null);
  const buttonRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    const handler = (e) => {
      console.log("DOCUMENT MOUSEDOWN:", {
        target: e.target,
        insideMenu: menuRef.current?.contains(e.target),
        insideButton: buttonRef.current?.contains(e.target),
      });

      if (
        menuRef.current &&
        !menuRef.current.contains(e.target) &&
        buttonRef.current &&
        !buttonRef.current.contains(e.target)
      ) {
        console.log("OUTSIDE CLICK DETECTED");
        onToggle();
      }
    };

    document.addEventListener("mousedown", handler);

    return () => {
      document.removeEventListener("mousedown", handler);
    };
  }, [isOpen, onToggle]);

  const items = [
    {
      icon: (
        <svg
          className="w-4 h-4 shrink-0"
          fill="currentColor"
          viewBox="0 0 24 24"
        >
          <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z" />
        </svg>
      ),
      label: "مشاهده در سایت",
      onClick: () => {
        onView(product);
        onToggle();
      },
    },
    {
      icon: <EditIcon />,
      label: "ویرایش",
      onClick: () => {
        onEdit(product);
        onToggle();
      },
    },

    {
      icon: (
        <MdStar
          className={`text-base ${
            product._isFeatured ? "text-yellow-500" : "text-zinc-500"
          }`}
        />
      ),
      label: product._isFeatured ? "حذف از ویژه‌ها" : "افزودن به ویژه‌ها",
      onClick: () => {
        onToggleFeatured(product);
        onToggle();
      },
    },
    {
      icon: <DeleteIcon />,
      label: "حذف",
      danger: true,
      onClick: () => {
        onDelete(product);
        onToggle();
      },
    },
  ];

  return (
    <div className="relative inline-block">
      <button
        ref={buttonRef}
        onClick={(e) => {
          e.stopPropagation();
          console.log("THREE DOT BUTTON CLICKED");
          onToggle();
        }}
        disabled={loading}
        className="size-9 flex items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800 transition disabled:opacity-50"
        aria-label="عملیات"
      >
        {loading ? (
          <span className="size-4 border-2 border-zinc-400 border-t-transparent rounded-full animate-spin" />
        ) : (
          <svg
            className="w-6 h-6 shrink-0"
            fill="currentColor"
            viewBox="0 0 24 24"
          >
            <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" />
          </svg>
        )}
      </button>

      {isOpen && (
        <div
          ref={menuRef}
          className="absolute left-0 top-full mt-1 z-30 min-w-[200px] bg-white rounded-xl border border-zinc-200 shadow-lg overflow-hidden"
          onMouseDown={() => console.log("MENU MOUSEDOWN")}
          onClick={(e) => {
            console.log("MENU CLICKED");
            e.stopPropagation();
          }}
          onClickCapture={() => console.log("MENU CONTAINER CLICKED")}
        >
          <div className="py-1">
            {items.map((item, idx) => (
              <button
                key={idx}
                onMouseDown={(e) => {
                  e.stopPropagation();
                  console.log("ITEM MOUSEDOWN:", item.label);
                }}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();

                  console.log("ITEM CLICK:", item.label);
                  item.onClick();
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-right font-Vazir-Medium text-sm transition ${
                  item.danger
                    ? "text-red-600 hover:bg-red-50"
                    : "text-zinc-700 hover:bg-header3"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// آیکون‌های ساده
function EditIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 24 24">
      <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34a.9959.9959 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
    </svg>
  );
}

function DeleteIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 24 24">
      <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" />
    </svg>
  );
}

// =====================================================
// ================== Main Component ===================
// =====================================================

export default function ProductsList() {
  const router = useRouter();
  const toast = useToast(); // ✅ توست سفارشی پروژه

  // ===== Data State =====
  const filterOptionsLoadedRef = useRef(false);
  const filterOptionsRequestRef = useRef(false);
  const [products, setProducts] = useState([]);
  const [featuredIds, setFeaturedIds] = useState(new Set());
  const [totalProducts, setTotalProducts] = useState(0);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [brandOptions, setBrandOptions] = useState([]);
  const [serverStats, setServerStats] = useState({
    total: 0,
    in_stock: 0,
    featured: 0,
    discounted: 0,
  });

  // ===== Filters =====
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [filters, setFilters] = useState({
    category_id: "",
    brand_id: "",
    is_active: "",
    is_featured: "",
  });

  // ===== UI State =====
  const [currentPage, setCurrentPage] = useState(1);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  // ===== Fetch Products from API =====
  const fetchProducts = useCallback(async () => {
    try {
      setRefreshing(true);

      const response = await adminProductsAPI.getAll({
        page: currentPage,
        per_page: ITEMS_PER_PAGE,
        search: search || undefined,
        category_id: filters.category_id || undefined,
        brand_id: filters.brand_id || undefined,
        is_active: filters.is_active !== "" ? filters.is_active : undefined,
        is_featured:
          filters.is_featured !== "" ? filters.is_featured : undefined,
      });

      const result = response.data.data;
      setServerStats(
        response.data.stats || {
          total: 0,
          in_stock: 0,
          featured: 0,
          discounted: 0,
        },
      );
      const productWithImage = result.data.find(
        (product) => product.main_image,
      );

      const normalizedProducts = (result.data || []).map((p) => ({
        ...p,

        categorySlug: p.category?.slug || "",
        brand: p.brand?.name || "",
        oldPrice: p.old_price ?? null,

        inStock: Number(p.stock) > 0,
        _isFeatured: Boolean(p.is_featured),

        image: getImageUrl(p.main_image),
      }));

      setProducts(normalizedProducts);
      setTotalProducts(result.total || 0);
    } catch (error) {
      console.error("Error fetching products:", error);
      toast.error("خطا در دریافت محصولات");
    } finally {
      setRefreshing(false);
      setLoading(false);
    }
  }, [currentPage, search, filters, toast]);
  // ===== Fetch Products on Page/Search Change =====
  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);
  const fetchFilterOptions = useCallback(async () => {
    try {
      if (filterOptionsLoadedRef.current || filterOptionsRequestRef.current) {
        return;
      }

      filterOptionsRequestRef.current = true;
      const [categoriesResponse, brandsResponse] = await Promise.all([
        adminCategoriesAPI.getAll(),
        adminBrandsAPI.getAll(),
      ]);

      const categoriesData = categoriesResponse.data.data;
      const brandsData = brandsResponse.data.data;

      setCategories(
        Array.isArray(categoriesData)
          ? categoriesData
          : categoriesData.data || [],
      );

      setBrandOptions(
        Array.isArray(brandsData) ? brandsData : brandsData.data || [],
      );
      filterOptionsLoadedRef.current = true;
    } catch (error) {
      console.error("Error fetching filter options:", error);
      toast.error("خطا در دریافت دسته‌بندی‌ها و برندها");
    } finally {
      filterOptionsRequestRef.current = false;
    }
  }, [toast]);

  useEffect(() => {
    fetchFilterOptions();
  }, [fetchFilterOptions]);

  // ===== Derived Data =====
  const brands = brandOptions.map((brand) => ({
    id: brand.id,
    name: brand.name,
  }));

  const filterCategories = categories.map((category) => ({
    id: category.id,
    name: category.title,
  }));

  const discountedIds = useMemo(() => {
    return new Set(initialProducts.filter(hasDiscount).map((p) => p.id));
  }, []);

  const productsWithMeta = useMemo(() => {
    return products.map((p) => ({
      ...p,
      _isFeatured: p._isFeatured ?? featuredIds.has(p.id),
      _hasDiscount: hasDiscount(p),
      _discountPercent: calculateDiscountPercent(p.price, p.oldPrice),
    }));
  }, [products, featuredIds]);

  const filteredProducts = useMemo(() => {
    return productsWithMeta;
  }, [productsWithMeta]);

  const lastPage = Math.max(1, Math.ceil(totalProducts / ITEMS_PER_PAGE));
  const paginatedProducts = useMemo(() => {
    return filteredProducts;
  }, [filteredProducts]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, filters]);

  // ===== Stats =====
  const stats = useMemo(() => {
    return {
      total: Number(serverStats.total || 0),
      inStock: Number(serverStats.in_stock || 0),
      featured: Number(serverStats.featured || 0),
      discounted: Number(serverStats.discounted || 0),
    };
  }, [serverStats]);

  // ===== Handlers =====
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setSearch(searchInput.trim());
  };

  const handleClearSearch = () => {
    setSearchInput("");
    setSearch("");
  };

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleClearFilters = () => {
    setFilters({
      category_id: "",
      brand_id: "",
      is_active: "",
      is_featured: "",
    });
    handleClearSearch();
  };

  const handleRefresh = async () => {
    await fetchProducts();
    toast.success("لیست محصولات بروزرسانی شد");
  };

  const handlePageChange = (page) => {
    if (page < 1 || page > lastPage) return;
    setOpenMenuId(null);
    setCurrentPage(page);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleView = (product) => {
    window.location.href = `/product/${product.slug}`;
  };

  const handleEdit = (product) => {
    router.push(`/admin/product/${product.id}/edit`);
  };

  const handleDelete = (product) => {
    setDeleteTarget(product);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;

    const target = deleteTarget;

    try {
      setActionLoading(target.id);

      // حذف واقعی محصول از دیتابیس لاراول
      await adminProductsAPI.delete(target.id);

      // فقط پس از موفقیت درخواست، حذف از لیست فرانت‌اند
      setProducts((prev) => prev.filter((p) => p.id !== target.id));

      setFeaturedIds((prev) => {
        const next = new Set(prev);
        next.delete(target.id);
        return next;
      });

      toast.success(`محصول "${getProductTitle(target)}" حذف شد`);
      setDeleteTarget(null);
    } catch (error) {
      console.error("Delete product error:", error);

      toast.error(error.response?.data?.message || "خطا در حذف محصول");
    } finally {
      setActionLoading(null);
    }
  };

  const handleToggleFeatured = async (product) => {
    try {
      setActionLoading(product.id);

      await adminProductsAPI.toggleFeatured(product.id);

      setProducts((prev) =>
        prev.map((p) =>
          p.id === product.id ? { ...p, _isFeatured: !p._isFeatured } : p,
        ),
      );

      toast.success(
        product._isFeatured
          ? "از محصولات ویژه حذف شد"
          : "به محصولات ویژه اضافه شد",
      );
    } catch (error) {
      console.error("Toggle featured error:", error);
      toast.error("تغییر وضعیت محصول ویژه انجام نشد");
    } finally {
      setActionLoading(null);
    }
  };

  const hasFilters =
    !!search || Object.values(filters).some((v) => v !== "" && v !== null);

  // =====================================================
  // ====================== Render =======================
  // =====================================================
  return (
    <div className="container mx-auto py-6 space-y-4">
      {/* هدر صفحه */}
      <AdminPageHeader
        title="مدیریت محصولات"
        description={`${stats.total.toLocaleString("fa-IR")} محصول در سیستم`}
        actionLabel="افزودن محصول"
        actionHref="/admin/product/new"
        actionIcon={<MdAdd className="text-xl" />}
      />

      {/* کارت‌های آماری */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard
          label="کل محصولات"
          value={stats.total}
          icon={FiPackage}
          color="bg-blue-50 text-blue-600"
        />
        <StatCard
          label="موجود"
          value={stats.inStock}
          icon={MdShoppingBag}
          color="bg-green-50 text-green-600"
        />
        <StatCard
          label="ویژه"
          value={stats.featured}
          icon={MdStar}
          color="bg-yellow-50 text-yellow-600"
        />
        <StatCard
          label="تخفیف‌دار"
          value={stats.discounted}
          icon={MdLocalOffer}
          color="bg-red-50 text-red-600"
        />
      </div>

      {/* فیلترها */}
      <ProductFilters
        searchInput={searchInput}
        onSearchChange={setSearchInput}
        onSearchSubmit={handleSearchSubmit}
        onClearSearch={handleClearSearch}
        filters={filters}
        onFilterChange={handleFilterChange}
        onClearFilters={handleClearFilters}
        categories={filterCategories}
        brands={brands}
      />

      {/* نوار ابزار */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <p className="text-sm font-Vazir-Medium text-zinc-600">
          نمایش{" "}
          <span className="font-Vazir-Bold text-zinc-800">
            {paginatedProducts.length.toLocaleString("fa-IR")}
          </span>{" "}
          از{" "}
          <span className="font-Vazir-Bold text-zinc-800">
            {totalProducts.toLocaleString("fa-IR")}
          </span>{" "}
          محصول
        </p>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex items-center gap-1.5 h-9 px-3 rounded-lg border border-zinc-200 bg-white text-zinc-700 font-Vazir-Medium text-sm hover:bg-header3 transition disabled:opacity-50"
        >
          <MdRefresh
            className={`text-base ${refreshing ? "animate-spin" : ""}`}
          />
          {refreshing ? "در حال بروزرسانی..." : "بروزرسانی"}
        </button>
      </div>

      {/* جدول / لیست محصولات */}

      <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center">
            <div className="animate-spin size-8 border-4 border-zinc-200 border-t-btn rounded-full mx-auto mb-4" />
            <p className="text-sm text-zinc-500 font-Vazir-Medium">
              در حال جستجوی محصولات...
            </p>
          </div>
        ) : paginatedProducts.length === 0 ? (
          <EmptyState
            hasFilters={hasFilters}
            onClear={() => {
              handleClearSearch();
              handleClearFilters();
            }}
          />
        ) : (
          <>
            {/* دسکتاپ: جدول */}
            <div className="hidden tablet:block overflow-x-auto">
              <table className="w-full">
                <thead className="bg-header3 border-b border-zinc-200">
                  <tr className="text-right">
                    <th className="px-4 py-3 text-xs font-Vazir-Bold text-zinc-600 w-16">
                      تصویر
                    </th>
                    <th className="px-4 py-3 text-xs font-Vazir-Bold text-zinc-600">
                      محصول
                    </th>
                    <th className="px-4 py-3 text-xs font-Vazir-Bold text-zinc-600">
                      دسته / برند
                    </th>
                    <th className="px-4 py-3 text-xs font-Vazir-Bold text-zinc-600">
                      قیمت
                    </th>
                    <th className="px-4 py-3 text-xs font-Vazir-Bold text-zinc-600">
                      امتیاز
                    </th>
                    <th className="px-4 py-3 text-xs font-Vazir-Bold text-zinc-600">
                      وضعیت
                    </th>
                    <th className="px-4 py-3 text-xs font-Vazir-Bold text-zinc-600 w-12">
                      عملیات
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {paginatedProducts.map((product) => (
                    <tr
                      key={product.id}
                      className={`border-b border-zinc-100 hover:bg-header3 transition relative ${
                        openMenuId === `desktop-${product.id}` ? "z-50" : "z-0"
                      }`}
                    >
                      <td className="px-4 py-3">
                        <ProductImage
                          src={product.image}
                          name={getProductTitle(product)}
                        />
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex flex-col gap-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-Vazir-Bold text-zinc-800 text-sm line-clamp-1">
                              {getProductTitle(product)}
                            </span>
                            <ProductBadge badge={product.badge} />
                          </div>

                          {product._hasDiscount && (
                            <span className="text-xs text-green-600 font-Vazir-Bold">
                              {product._discountPercent}٪ تخفیف
                            </span>
                          )}

                          {product.slug && (
                            <span className="text-[10px] text-zinc-400 font-Vazir-Light truncate">
                              {product.slug}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex flex-col text-xs">
                          <span className="text-zinc-700 font-Vazir-Medium">
                            {getCategoryTitle(product.categorySlug)}
                          </span>
                          <span className="text-zinc-500 font-Vazir-Light">
                            {product.brand || "-"}
                          </span>
                        </div>
                      </td>

                      <td className="px-4 py-3">
                        <PriceCell product={product} />
                      </td>

                      <td className="px-4 py-3">
                        <RatingStars rating={product.rating || 0} />
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <FeaturedBadge featured={product._isFeatured} />
                          <StockBadge inStock={product.inStock} />
                        </div>
                      </td>

                      <td
                        className={`px-4 py-3 relative ${
                          openMenuId === `desktop-${product.id}`
                            ? "z-50"
                            : "z-0"
                        }`}
                      >
                        <ActionsMenu
                          product={product}
                          isOpen={openMenuId === `desktop-${product.id}`}
                          loading={actionLoading === product.id}
                          onToggle={() =>
                            setOpenMenuId((current) =>
                              current === `desktop-${product.id}`
                                ? null
                                : `desktop-${product.id}`,
                            )
                          }
                          onView={handleView}
                          onEdit={handleEdit}
                          onDelete={handleDelete}
                          onToggleFeatured={handleToggleFeatured}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* موبایل: کارت */}
            <div className="tablet:hidden divide-y divide-zinc-100">
              {paginatedProducts.map((product) => (
                <div key={product.id} className="p-4 flex gap-3">
                  <ProductImage
                    src={product.image}
                    name={getProductTitle(product)}
                  />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="font-Vazir-Bold text-zinc-800 text-sm line-clamp-2">
                            {getProductTitle(product)}
                          </h3>
                          <ProductBadge badge={product.badge} />
                        </div>

                        <p className="text-xs text-zinc-500 font-Vazir-Light mt-0.5">
                          {product.brand} •{" "}
                          {getCategoryTitle(product.categorySlug)}
                        </p>
                      </div>

                      <ActionsMenu
                        product={product}
                        isOpen={openMenuId === `mobile-${product.id}`}
                        loading={actionLoading === product.id}
                        onView={handleView}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                        onToggle={() =>
                          setOpenMenuId((current) =>
                            current === `mobile-${product.id}`
                              ? null
                              : `mobile-${product.id}`,
                          )
                        }
                        onToggleFeatured={handleToggleFeatured}
                      />
                    </div>

                    <div className="flex items-center justify-between gap-2 mt-2 flex-wrap">
                      <PriceCell product={product} />
                      <div className="flex items-center gap-1.5">
                        <FeaturedBadge featured={product._isFeatured} />
                        <StockBadge inStock={product.inStock} />
                      </div>
                    </div>

                    {product.rating > 0 && (
                      <div className="mt-2">
                        <RatingStars rating={product.rating} size="text-xs" />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Pagination */}
      {paginatedProducts.length > 0 && (
        <AdminPagination
          currentPage={currentPage}
          lastPage={lastPage}
          total={totalProducts}
          perPage={ITEMS_PER_PAGE}
          onPageChange={handlePageChange}
        />
      )}

      {/* Confirm Dialog */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="حذف محصول"
        message={
          deleteTarget
            ? `آیا از حذف "${getProductTitle(
                deleteTarget,
              )}" مطمئن هستید؟ این عملیات قابل بازگشت نیست.`
            : ""
        }
        confirmText="حذف"
        cancelText="انصراف"
        loading={!!actionLoading}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
        danger
      />
    </div>
  );
}
