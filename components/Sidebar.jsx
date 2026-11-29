
"use client";

export default function Sidebar({
  selectedCategory,
  setSelectedCategory,
  maxPrice,
  setMaxPrice,
  selectedBrand,
  setSelectedBrand,
  brands = [],
  categories = [],
  resetFilters,
}) {
  const formatPrice = (price) =>
    new Intl.NumberFormat("fa-IR").format(price);

  return (
    <aside
      className="hidden md:block bg-white rounded-xl shadow border border-btnLink1 p-6 top-6 w-full
      md:w-[250px]
      lg:w-[300px]
      xl:w-[320px]
      shrink-0 font-Vazir-Medium"
    >
      <h2 className="text-xl font-Vazir-Bold mb-6">
        فیلتر محصولات
      </h2>

      {/* دسته‌بندی */}
      <div className="mb-8">
        <h3 className="font-Vazir-Bold mb-3">
          دسته بندی
        </h3>

        <div className="space-y-2">
          <label className="flex items-center gap-2 cursor-pointer hover:text-btn duration-200">
            <input
              type="radio"
              name="category"
              checked={selectedCategory === "all"}
              onChange={() => setSelectedCategory("all")}
              className="accent-btn"
            />
            <span>همه دسته‌بندی‌ها</span>
          </label>

          {categories.map((cat) => (
            <label
              key={cat.id}
              className="flex items-center gap-2 cursor-pointer hover:text-btn duration-200"
            >
              <input
                type="radio"
                name="category"
                checked={selectedCategory === String(cat.id)}
                onChange={() =>
                  setSelectedCategory(String(cat.id))
                }
                className="accent-btn"
              />

              <span>{cat.title}</span>
            </label>
          ))}
        </div>
      </div>

      {/* برند */}
      <div className="mb-8">
        <h3 className="font-Vazir-Bold mb-3">
          برند
        </h3>

        <select
          value={selectedBrand}
          onChange={(e) => setSelectedBrand(e.target.value)}
          className="w-full border rounded-lg p-2 outline-none"
        >
          <option value="all">همه برندها</option>

          {brands.map((brand) => (
            <option
              key={brand.id}
              value={String(brand.id)}
            >
              {brand.name}
            </option>
          ))}
        </select>
      </div>

      {/* قیمت */}
      <div className="mb-8">
        <h3 className="font-Vazir-Bold mb-3">
          حداکثر قیمت
        </h3>

        <input
          type="range"
          min={0}
          max={2000000}
          step={50000}
          value={maxPrice}
          onChange={(e) =>
            setMaxPrice(Number(e.target.value))
          }
          className="w-full accent-btn"
        />

        <div className="flex justify-between mt-2 text-sm">
          <span>۰</span>
          <span>{formatPrice(maxPrice)} تومان</span>
        </div>
      </div>

      {/* حذف فیلترها */}
      <button
        type="button"
        onClick={resetFilters}
        className="w-full bg-btn text-white rounded-lg py-3 hover:bg-header duration-300"
      >
        حذف فیلترها
      </button>
    </aside>
  );
}
