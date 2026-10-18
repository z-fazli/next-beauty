// components/admin/AdminPagination.jsx
"use client";

import { MdChevronRight, MdChevronLeft } from "react-icons/md";

export default function AdminPagination({
  currentPage,
  lastPage,
  total,
  perPage = 20,
  onPageChange,
}) {
  if (lastPage <= 1) {
    if (total > 0) {
      return (
        <div className="flex items-center justify-between mt-6 pt-4 border-t border-zinc-200">
          <p className="text-sm font-Vazir-Medium text-zinc-600">
            نمایش{" "}
            <span className="font-Vazir-Bold text-zinc-800">
              {total.toLocaleString("fa-IR")}
            </span>{" "}
            مورد
          </p>
        </div>
      );
    }
    return null;
  }

  const getPageNumbers = () => {
    const pages = [];
    const delta = 2;

    for (let i = 1; i <= lastPage; i++) {
      if (
        i === 1 ||
        i === lastPage ||
        (i >= currentPage - delta && i <= currentPage + delta)
      ) {
        pages.push(i);
      } else if (pages[pages.length - 1] !== "...") {
        pages.push("...");
      }
    }
    return pages;
  };

  const start = (currentPage - 1) * perPage + 1;
  const end = Math.min(currentPage * perPage, total);

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-6 pt-4 border-t border-zinc-200">
      <p className="text-sm font-Vazir-Medium text-zinc-600">
        نمایش{" "}
        <span className="font-Vazir-Bold text-zinc-800">
          {start.toLocaleString("fa-IR")}
        </span>{" "}
        تا{" "}
        <span className="font-Vazir-Bold text-zinc-800">
          {end.toLocaleString("fa-IR")}
        </span>{" "}
        از{" "}
        <span className="font-Vazir-Bold text-zinc-800">
          {total.toLocaleString("fa-IR")}
        </span>{" "}
        مورد
      </p>

      <div className="flex items-center gap-1">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="size-9 flex items-center justify-center rounded-lg border border-zinc-200 hover:bg-header3 disabled:opacity-40 disabled:cursor-not-allowed transition"
          aria-label="صفحه قبل"
        >
          <MdChevronRight className="text-xl" />
        </button>

        {getPageNumbers().map((page, idx) =>
          page === "..." ? (
            <span
              key={`dots-${idx}`}
              className="size-9 flex items-center justify-center text-zinc-500"
            >
              ...
            </span>
          ) : (
            <button
              key={page}
              onClick={() => onPageChange(page)}
              className={`min-w-9 h-9 px-3 flex items-center justify-center rounded-lg font-Vazir-Medium text-sm transition ${
                currentPage === page
                  ? "bg-btn text-white"
                  : "border border-zinc-200 hover:bg-header3"
              }`}
            >
              {page.toLocaleString("fa-IR")}
            </button>
          )
        )}

        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === lastPage}
          className="size-9 flex items-center justify-center rounded-lg border border-zinc-200 hover:bg-header3 disabled:opacity-40 disabled:cursor-not-allowed transition"
          aria-label="صفحه بعد"
        >
          <MdChevronLeft className="text-xl" />
        </button>
      </div>
    </div>
  );
}