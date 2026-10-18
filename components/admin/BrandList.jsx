// components/admin/brands/BrandList.jsx
"use client";

import { useState, useMemo } from "react";
import {
  MdAdd,
  MdSearch,
  MdEdit,
  MdDelete,
  MdBrandingWatermark,
  MdClose,
  MdInventory2,
  MdAttachMoney,
  MdStar,
} from "react-icons/md";
import { products } from "@/components/data/product";

const toFa = (n) => Number(n).toLocaleString("fa-IR");
const formatPrice = (n) => toFa(n) + " تومان";

const slugify = (text) =>
  text
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w\u0600-\u06FF\-]/g, "")
    .toLowerCase();

const initialBrands = (() => {
  const map = new Map();
  products.forEach((p) => {
    if (!p.brand || map.has(p.brand)) return;
    map.set(p.brand, {
      name: p.brand,
      slug: slugify(p.brand),
      description: "",
    });
  });
  return Array.from(map.values());
})();

export default function BrandList() {
  const [brands, setBrands] = useState(initialBrands);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const stats = useMemo(() => {
    const total = brands.length;
    const productsCount = products.length;
    const avgRating =
      products.reduce((sum, p) => sum + (p.rating || 0), 0) / products.length;
    return { total, productsCount, avgRating: avgRating.toFixed(1) };
  }, [brands]);

  const filtered = useMemo(() => {
    if (!search.trim()) return brands;
    const q = search.trim().toLowerCase();
    return brands.filter(
      (b) => b.name.toLowerCase().includes(q) || b.slug.toLowerCase().includes(q)
    );
  }, [brands, search]);

  const brandStats = (name) => {
    const list = products.filter((p) => p.brand === name);
    const count = list.length;
    const avgPrice = count
      ? Math.round(list.reduce((s, p) => s + p.price, 0) / count)
      : 0;
    const avgRating = count
      ? (
          list.reduce((s, p) => s + (p.rating || 0), 0) / count
        ).toFixed(1)
      : "0";
    return { count, avgPrice, avgRating };
  };

  const openAdd = () => {
    setEditing({ name: "", slug: "", description: "", _isNew: true });
    setModalOpen(true);
  };

  const openEdit = (brand) => {
    setEditing({ ...brand, originalSlug: brand.slug });
    setModalOpen(true);
  };

  const save = () => {
    if (!editing.name.trim()) return;
    const slug = editing.slug.trim() || slugify(editing.name);
    const data = {
      name: editing.name.trim(),
      slug,
      description: editing.description.trim(),
    };

    if (editing._isNew) {
      setBrands((prev) => [...prev, data]);
    } else {
      setBrands((prev) =>
        prev.map((b) => (b.slug === editing.originalSlug ? data : b))
      );
    }
    setModalOpen(false);
    setEditing(null);
  };

  const confirmDelete = () => {
    setBrands((prev) => prev.filter((b) => b.slug !== deleting));
    setDeleting(null);
  };

  return (
    <div className="space-y-5 font-Vazir-Medium">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-Vazir-Bold text-zinc-800">
            مدیریت برندها
          </h1>
          <p className="text-sm text-zinc-500 font-Vazir-Light mt-1">
            {toFa(brands.length)} برند در سیستم
          </p>
        </div>
        <button
          onClick={openAdd}
          className="h-11 px-5 rounded-xl bg-btn text-white font-Vazir-Bold text-sm hover:opacity-90 transition flex items-center gap-2"
        >
          <MdAdd className="text-lg" />
          افزودن برند
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
        <StatCard
          icon={<MdBrandingWatermark />}
          color="btn"
          label="کل برندها"
          value={toFa(stats.total)}
        />
        <StatCard
          icon={<MdInventory2 />}
          color="blue"
          label="کل محصولات"
          value={toFa(stats.productsCount)}
        />
        <StatCard
          icon={<MdStar />}
          color="yellow"
          label="میانگین امتیاز"
          value={toFa(stats.avgRating)}
        />
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden">
        <div className="p-4 border-b border-zinc-200 flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <MdSearch className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 text-lg" />
            <input
              type="text"
              placeholder="جستجو در برندها..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-11 pr-10 pl-4 rounded-xl bg-header3 border border-transparent focus:border-btn focus:bg-white outline-none font-Vazir-Medium text-sm transition"
            />
          </div>
          <p className="text-xs text-zinc-500 font-Vazir-Medium">
            نمایش {toFa(filtered.length)} از {toFa(brands.length)} برند
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px]">
            <thead className="bg-header3">
              <tr>
                <Th>نام برند</Th>
                <Th>شناسه</Th>
                <Th>تعداد محصولات</Th>
                <Th>میانگین قیمت</Th>
                <Th>میانگین امتیاز</Th>
                <Th className="text-left pl-4">عملیات</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filtered.map((brand) => {
                const s = brandStats(brand.name);
                return (
                  <tr
                    key={brand.slug}
                    className="hover:bg-header3/40 transition"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="size-9 rounded-lg bg-gradient-to-br from-btn to-btn/70 text-white flex items-center justify-center font-Vazir-Bold text-sm">
                          {brand.name.charAt(0)}
                        </div>
                        <span className="font-Vazir-Bold text-sm text-zinc-800">
                          {brand.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <code className="text-xs font-Vazir-Medium text-zinc-600 bg-header3 px-2 py-1 rounded-md">
                        {brand.slug}
                      </code>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm font-Vazir-Bold text-zinc-700">
                        {toFa(s.count)}
                      </span>
                      <span className="text-xs text-zinc-400 font-Vazir-Light mr-1">
                        محصول
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm font-Vazir-Medium text-zinc-700">
                      {s.avgPrice ? formatPrice(s.avgPrice) : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1 text-sm font-Vazir-Bold text-amber-600">
                        <MdStar className="text-base" />
                        {toFa(s.avgRating)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 justify-end">
                        <IconBtn onClick={() => openEdit(brand)} title="ویرایش">
                          <MdEdit />
                        </IconBtn>
                        <IconBtn
                          onClick={() => setDeleting(brand.slug)}
                          color="red"
                          title="حذف"
                        >
                          <MdDelete />
                        </IconBtn>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filtered.length === 0 && (
            <div className="p-12 text-center">
              <div className="size-14 mx-auto mb-3 rounded-full bg-header3 flex items-center justify-center text-zinc-400">
                <MdSearch className="text-2xl" />
              </div>
              <p className="text-sm text-zinc-500 font-Vazir-Medium">
                نتیجه‌ای یافت نشد
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {modalOpen && editing && (
        <Modal onClose={() => setModalOpen(false)}>
          <h3 className="text-lg font-Vazir-Bold text-zinc-800 mb-1">
            {editing._isNew ? "افزودن برند" : "ویرایش برند"}
          </h3>
          <p className="text-xs text-zinc-500 font-Vazir-Light mb-5">
            اطلاعات برند را وارد کنید
          </p>

          <div className="space-y-4">
            <Field label="نام برند">
              <input
                type="text"
                value={editing.name}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    name: e.target.value,
                    slug: editing._isNew ? slugify(e.target.value) : editing.slug,
                  })
                }
                placeholder="مثلاً: میبلین"
                className="input"
              />
            </Field>

            <Field label="شناسه (slug)">
              <input
                type="text"
                value={editing.slug}
                onChange={(e) =>
                  setEditing({ ...editing, slug: slugify(e.target.value) })
                }
                placeholder="maybelline"
                dir="ltr"
                className="input font-Vazir-Medium"
              />
            </Field>

            <Field label="توضیحات (اختیاری)">
              <textarea
                value={editing.description}
                onChange={(e) =>
                  setEditing({ ...editing, description: e.target.value })
                }
                placeholder="توضیح کوتاه درباره برند..."
                rows={3}
                className="input py-2 h-auto min-h-[80px] resize-none"
              />
            </Field>
          </div>

          <div className="flex gap-2 mt-6">
            <button
              onClick={save}
              className="flex-1 h-11 rounded-xl bg-btn text-white font-Vazir-Bold text-sm hover:opacity-90 transition"
            >
              ذخیره
            </button>
            <button
              onClick={() => setModalOpen(false)}
              className="flex-1 h-11 rounded-xl bg-header3 text-zinc-700 font-Vazir-Bold text-sm hover:bg-zinc-200 transition"
            >
              انصراف
            </button>
          </div>
        </Modal>
      )}

      {/* Delete Confirm */}
      {deleting && (
        <Modal onClose={() => setDeleting(null)} small>
          <div className="text-center">
            <div className="size-14 mx-auto mb-4 rounded-full bg-red-50 flex items-center justify-center text-red-600">
              <MdDelete className="text-2xl" />
            </div>
            <h3 className="text-lg font-Vazir-Bold text-zinc-800 mb-2">
              حذف برند
            </h3>
            <p className="text-sm text-zinc-600 font-Vazir-Medium mb-6">
              مطمئنید می‌خواهید این برند را حذف کنید؟
              <br />
              <span className="text-xs text-red-600 font-Vazir-Light">
                محصولات این برند بدون برند خواهند شد.
              </span>
            </p>
            <div className="flex gap-2">
              <button
                onClick={confirmDelete}
                className="flex-1 h-11 rounded-xl bg-red-600 text-white font-Vazir-Bold text-sm hover:bg-red-700 transition"
              >
                حذف
              </button>
              <button
                onClick={() => setDeleting(null)}
                className="flex-1 h-11 rounded-xl bg-header3 text-zinc-700 font-Vazir-Bold text-sm hover:bg-zinc-200 transition"
              >
                انصراف
              </button>
            </div>
          </div>
        </Modal>
      )}

      <style jsx>{`
        .input {
          width: 100%;
          padding: 0.5rem 1rem;
          border-radius: 0.75rem;
          background-color: rgb(var(--header3) / 1);
          border: 1px solid transparent;
          outline: none;
          font-size: 0.875rem;
          transition: all 0.15s;
        }
        .input:focus {
          border-color: rgb(var(--btn) / 1);
          background-color: white;
        }
      `}</style>
    </div>
  );
}

// ===== Sub Components =====
function StatCard({ icon, label, value, color = "btn" }) {
  const colors = {
    btn: "bg-btn/10 text-btn",
    blue: "bg-blue-50 text-blue-600",
    yellow: "bg-amber-50 text-amber-600",
  };
  return (
    <div className="bg-white rounded-2xl border border-zinc-200 p-4 flex items-center gap-3">
      <div
        className={`size-12 rounded-xl flex items-center justify-center text-xl ${colors[color]}`}
      >
        {icon}
      </div>
      <div>
        <p className="text-xs text-zinc-500 font-Vazir-Light">{label}</p>
        <p className="text-xl font-Vazir-Bold text-zinc-800">{value}</p>
      </div>
    </div>
  );
}

function Th({ children, className = "" }) {
  return (
    <th
      className={`px-4 py-3 text-right text-xs font-Vazir-Bold text-zinc-600 ${className}`}
    >
      {children}
    </th>
  );
}

function IconBtn({ children, onClick, color = "blue", title }) {
  const colors = {
    blue: "hover:bg-blue-50 text-zinc-500 hover:text-blue-600",
    red: "hover:bg-red-50 text-zinc-500 hover:text-red-600",
  };
  return (
    <button
      onClick={onClick}
      title={title}
      className={`size-9 rounded-lg flex items-center justify-center transition ${colors[color]}`}
    >
      {children}
    </button>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="block text-xs font-Vazir-Bold text-zinc-700 mb-1.5">
        {label}
      </label>
      {children}
    </div>
  );
}

function Modal({ children, onClose, small }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div
        className={`relative bg-white rounded-2xl w-full ${
          small ? "max-w-sm" : "max-w-md"
        } p-6 shadow-2xl`}
      >
        <button
          onClick={onClose}
          className="absolute top-4 left-4 size-8 rounded-lg hover:bg-header3 flex items-center justify-center text-zinc-500"
        >
          <MdClose />
        </button>
        {children}
      </div>
    </div>
  );
}