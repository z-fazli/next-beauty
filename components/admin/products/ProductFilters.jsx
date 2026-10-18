// components/admin/products/ProductFilters.jsx
"use client";

import { useState, useEffect } from "react";
import { MdSearch, MdClear } from "react-icons/md";

export default function ProductFilters({
  searchInput,
  onSearchChange,
  onSearchSubmit,
  onClearSearch,
  filters,
  onFilterChange,
  onClearFilters,
  categories,
  brands,
}) {
  const hasActiveFilters =
    filters.category_id || filters.brand_id || filters.is_active !== "" || filters.is_featured !== "";

  return (
    <div className="bg-white rounded-2xl border border-zinc-200 p-4 mb-4">
      {/* Search Row */}
      <div className="flex items-center gap-2 mb-3">
        <form onSubmit={onSearchSubmit} className="flex-1">
          <div className="relative">
            <MdSearch className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 text-xl pointer-events-none" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="جستجو در نام، اسلاگ یا توضیحات محصول..."
              className="w-full h-11 pr-10 pl-10 rounded-xl border border-btnLink1 bg-white outline-none focus:border-btn focus:ring-2 focus:ring-btn/20 transition font-Vazir-Medium text-sm"
            />
            {searchInput && (
              <button
                type="button"
                onClick={onClearSearch}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 transition"
                aria-label="پاک کردن"
              >
                <MdClear className="text-xl" />
              </button>
            )}
          </div>
        </form>

        {hasActiveFilters && (
          <button
            onClick={onClearFilters}
            className="h-11 px-4 rounded-xl border border-zinc-300 bg-white text-zinc-700 font-Vazir-Medium text-sm hover:bg-zinc-100 transition flex items-center gap-1"
          >
            <MdClear className="text-base" />
            پاک کردن فیلترها
          </button>
        )}
      </div>

      {/* Filter Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        {/* Category */}
        <select
          value={filters.category_id}
          onChange={(e) => onFilterChange("category_id", e.target.value)}
          className="h-11 px-3 rounded-xl border border-btnLink1 bg-white outline-none focus:border-btn focus:ring-2 focus:ring-btn/20 transition font-Vazir-Medium text-sm"
        >
          <option value="">همه دسته‌ها</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>

        {/* Brand */}
        <select
          value={filters.brand_id}
          onChange={(e) => onFilterChange("brand_id", e.target.value)}
          className="h-11 px-3 rounded-xl border border-btnLink1 bg-white outline-none focus:border-btn focus:ring-2 focus:ring-btn/20 transition font-Vazir-Medium text-sm"
        >
          <option value="">همه برندها</option>
          {brands.map((brand) => (
            <option key={brand.id} value={brand.id}>
              {brand.name}
            </option>
          ))}
        </select>

        {/* Active Status */}
        <select
          value={filters.is_active}
          onChange={(e) => onFilterChange("is_active", e.target.value)}
          className="h-11 px-3 rounded-xl border border-btnLink1 bg-white outline-none focus:border-btn focus:ring-2 focus:ring-btn/20 transition font-Vazir-Medium text-sm"
        >
          <option value="">همه وضعیت‌ها</option>
          <option value="1">فعال</option>
          <option value="0">غیرفعال</option>
        </select>

        {/* Featured Status */}
        <select
          value={filters.is_featured}
          onChange={(e) => onFilterChange("is_featured", e.target.value)}
          className="h-11 px-3 rounded-xl border border-btnLink1 bg-white outline-none focus:border-btn focus:ring-2 focus:ring-btn/20 transition font-Vazir-Medium text-sm"
        >
          <option value="">ویژه و عادی</option>
          <option value="1">فقط ویژه</option>
          <option value="0">فقط عادی</option>
        </select>
      </div>
    </div>
  );
}