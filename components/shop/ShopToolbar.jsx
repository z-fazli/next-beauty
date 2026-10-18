"use client";

import { FiSearch } from "react-icons/fi";

export default function ShopToolbar({
  search,
  setSearch,
  sort,
  setSort,
  total,
}) {
  return (
    <div className="bg-gray-50 rounded-xl shadow border border-btnLink1 p-6 mb-8 font-Vazir-Medium">

      <div className="flex flex-col lg:flex-row gap-6 justify-between items-center text-gray-600 ">

        {/* Search */}

        <div className="relative w-full lg:max-w-md">

          <FiSearch
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
            size={20}
          />

          <input
            type="text"
            placeholder="جستجوی محصول..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border text-btn border-btnLink1 rounded-lg pr-10 pl-4 py-2 outline-none focus:border-btn"
          />

        </div>

        {/* Sort */}

        <div className="flex w-full lg:w-auto items-center justify-between lg:justify-start gap-4 font-Vazir-Medium">

          <span className="font-Vazir-Medium  text-nowrap">

            مرتب سازی

          </span>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="border border-btnLink1 rounded-lg px-3 py-2 w-44 focus:border-btn outline-none"

          >

            <option value="default">
              پیش فرض
            </option>

            <option value="cheap">
              ارزان ترین
            </option>

            <option value="expensive">
              گران ترین
            </option>

            <option value="rate">
              بیشترین امتیاز
            </option>

          </select>

        </div>

      </div>

      <div className="mt-4 text-gray-600 font-Vazir-Medium">

        {total} محصول یافت شد

      </div>

    </div>
  );
}