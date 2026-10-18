"use client";

import { toPersianNumber } from "@/lib/formatNumber";

const Sidebar = ({
  selectedCategory,
  setSelectedCategory,
  selectedBrand,
  setSelectedBrand,
  maxPrice,
  setMaxPrice,
  brands,
  categories,
  resetFilters,
}) => {
  const maxPriceLimit = 2000000;

  return (
    <aside className="w-full md:w-72 shrink-0 bg-white rounded-xl shadow border border-btnLink1 p-6 font-Vazir-Medium">
      <h2 className="text-xl font-Vazir-Bold text-zinc-800 mb-6">
        فیلتر محصولات
      </h2>

      {/* ── دسته‌بندی ── */}
      <div className="mb-6">
        <h3 className="font-Vazir-Bold text-zinc-700 mb-3">دسته بندی</h3>
        <div className="space-y-2">
          {/* همه */}
          <label className="flex items-center gap-2 cursor-pointer group">
            <input
              type="radio"
              name="category"
              checked={selectedCategory === "all"}
              onChange={() => setSelectedCategory("all")}
              className="size-4 accent-btn"
            />
            <span className="text-sm text-zinc-700 group-hover:text-btn transition">
              همه
            </span>
          </label>

          {/* دسته‌های پویا از دیتا */}
          {categories.map((cat) => (
            <label
              key={cat.slug}
              className="flex items-center gap-2 cursor-pointer group"
            >
              <input
                type="radio"
                name="category"
                checked={selectedCategory === cat.slug}
                onChange={() => setSelectedCategory(cat.slug)}
                className="size-4 accent-btn"
              />
              <span className="text-sm text-zinc-700 group-hover:text-btn transition">
                {cat.name}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* ── برند ── */}
      <div className="mb-6">
        <h3 className="font-Vazir-Bold text-zinc-700 mb-3">برند</h3>
        <select
          value={selectedBrand}
          onChange={(e) => setSelectedBrand(e.target.value)}
          className="w-full border border-btnLink1 rounded-lg px-3 py-2 text-sm outline-none focus:border-btn bg-white"
        >
          <option value="همه">همه برندها</option>
          {brands.map((brand) => (
            <option key={brand} value={brand}>
              {brand}
            </option>
          ))}
        </select>
      </div>

      {/* ── حداکثر قیمت ── */}
      <div className="mb-6">
        <h3 className="font-Vazir-Bold text-zinc-700 mb-3">حداکثر قیمت</h3>
        <input
          type="range"
          min={0}
          max={maxPriceLimit}
          step={50000}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-btn cursor-pointer"
        />
        <div className="text-sm text-zinc-600 mt-2 text-left">
          {toPersianNumber(maxPrice.toLocaleString("fa-IR"))} تومان
        </div>
      </div>

      {/* ── حذف فیلترها ── */}
      <button
        onClick={resetFilters}
        className="w-full bg-btnLink1 text-white font-Vazir-Medium py-2.5 rounded-lg hover:bg-btn transition-colors"
      >
        حذف فیلترها
      </button>
    </aside>
  );
};

export default Sidebar;