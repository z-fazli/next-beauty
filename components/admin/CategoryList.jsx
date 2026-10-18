// components/admin/categories/CategoryList.jsx
"use client";

import { useState, useMemo } from "react";
import {
  MdAdd,
  MdSearch,
  MdEdit,
  MdDelete,
  MdCategory,
  MdClose,
  MdVisibility,
  MdVisibilityOff,
  MdInventory2,
  MdCheckCircle,
  MdBlock,
} from "react-icons/md";
import { products, categoryList } from "@/components/data/product";

const toFa = (n) => Number(n).toLocaleString("fa-IR");
const formatPrice = (n) => toFa(n) + " تومان";

const slugify = (text) =>
  text
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w\u0600-\u06FF\-]/g, "")
    .toLowerCase();

export default function CategoryList() {
  const [categories, setCategories] = useState(
    categoryList.filter((c) => c.slug !== "all")
  );
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const stats = useMemo(() => {
    const total = categories.length;
    const inMenu = categories.filter((c) => c.inMenu).length;
    const orphans = products.filter(
      (p) => !categories.some((c) => c.slug === p.categorySlug)
    ).length;
    return { total, inMenu, productsCount: products.length, orphans };
  }, [categories]);

  const filtered = useMemo(() => {
    if (!search.trim()) return categories;
    const q = search.trim().toLowerCase();
    return categories.filter(
      (c) => c.title.toLowerCase().includes(q) || c.slug.toLowerCase().includes(q)
    );
  }, [categories, search]);

  const productCount = (slug) =>
    products.filter((p) => p.categorySlug === slug).length;

  const openAdd = () => {
    setEditing({ title: "", slug: "", inMenu: true, _isNew: true });
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditing({ ...cat, originalSlug: cat.slug });
    setModalOpen(true);
  };

  const save = () => {
    if (!editing.title.trim()) return;
    const slug = editing.slug.trim() || slugify(editing.title);
    const data = {
      title: editing.title.trim(),
      slug,
      inMenu: !!editing.inMenu,
    };

    if (editing._isNew) {
      setCategories((prev) => [...prev, data]);
    } else {
      setCategories((prev) =>
        prev.map((c) => (c.slug === editing.originalSlug ? data : c))
      );
    }
    setModalOpen(false);
    setEditing(null);
  };

  const confirmDelete = () => {
    setCategories((prev) => prev.filter((c) => c.slug !== deleting));
    setDeleting(null);
  };

  const toggleMenu = (slug) =>
    setCategories((prev) =>
      prev.map((c) => (c.slug === slug ? { ...c, inMenu: !c.inMenu } : c))
    );

  return (
    <div className="space-y-5 font-Vazir-Medium">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-Vazir-Bold text-zinc-800">
            مدیریت دسته‌بندی‌ها
          </h1>
          <p className="text-sm text-zinc-500 font-Vazir-Light mt-1">
            {toFa(categories.length)} دسته‌بندی در سیستم
          </p>
        </div>
        <button
          onClick={openAdd}
          className="h-11 px-5 rounded-xl bg-btn text-white font-Vazir-Bold text-sm hover:opacity-90 transition flex items-center gap-2"
        >
          <MdAdd className="text-lg" />
          افزودن دسته‌بندی
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          icon={<MdCategory />}
          color="btn"
          label="کل دسته‌ها"
          value={toFa(stats.total)}
        />
        <StatCard
          icon={<MdCheckCircle />}
          color="green"
          label="نمایش در منو"
          value={toFa(stats.inMenu)}
        />
        <StatCard
          icon={<MdInventory2 />}
          color="blue"
          label="کل محصولات"
          value={toFa(stats.productsCount)}
        />
        <StatCard
          icon={<MdBlock />}
          color="red"
          label="بدون دسته"
          value={toFa(stats.orphans)}
        />
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden">
        <div className="p-4 border-b border-zinc-200 flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <MdSearch className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 text-lg" />
            <input
              type="text"
              placeholder="جستجو در دسته‌بندی‌ها..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-11 pr-10 pl-4 rounded-xl bg-header3 border border-transparent focus:border-btn focus:bg-white outline-none font-Vazir-Medium text-sm transition"
            />
          </div>
          <p className="text-xs text-zinc-500 font-Vazir-Medium">
            نمایش {toFa(filtered.length)} از {toFa(categories.length)} دسته
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px]">
            <thead className="bg-header3">
              <tr>
                <Th>عنوان</Th>
                <Th>شناسه (slug)</Th>
                <Th>تعداد محصولات</Th>
                <Th>نمایش در منو</Th>
                <Th className="text-left pl-4">عملیات</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filtered.map((cat) => {
                const count = productCount(cat.slug);
                return (
                  <tr
                    key={cat.slug}
                    className="hover:bg-header3/40 transition"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="size-9 rounded-lg bg-btn/10 text-btn flex items-center justify-center">
                          <MdCategory className="text-lg" />
                        </div>
                        <span className="font-Vazir-Bold text-sm text-zinc-800">
                          {cat.title}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <code className="text-xs font-Vazir-Medium text-zinc-600 bg-header3 px-2 py-1 rounded-md">
                        {cat.slug}
                      </code>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm font-Vazir-Bold text-zinc-700">
                        {toFa(count)}
                      </span>
                      <span className="text-xs text-zinc-400 font-Vazir-Light mr-1">
                        محصول
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => toggleMenu(cat.slug)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-Vazir-Medium transition ${
                          cat.inMenu
                            ? "bg-green-50 text-green-700"
                            : "bg-zinc-100 text-zinc-500"
                        }`}
                      >
                        {cat.inMenu ? (
                          <>
                            <MdVisibility className="text-sm" /> فعال
                          </>
                        ) : (
                          <>
                            <MdVisibilityOff className="text-sm" /> مخفی
                          </>
                        )}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 justify-end">
                        <IconBtn
                          onClick={() => openEdit(cat)}
                          color="blue"
                          title="ویرایش"
                        >
                          <MdEdit />
                        </IconBtn>
                        <IconBtn
                          onClick={() => setDeleting(cat.slug)}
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
            {editing._isNew ? "افزودن دسته‌بندی" : "ویرایش دسته‌بندی"}
          </h3>
          <p className="text-xs text-zinc-500 font-Vazir-Light mb-5">
            اطلاعات دسته‌بندی را وارد کنید
          </p>

          <div className="space-y-4">
            <Field label="عنوان">
              <input
                type="text"
                value={editing.title}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    title: e.target.value,
                    slug: editing._isNew ? slugify(e.target.value) : editing.slug,
                  })
                }
                placeholder="مثلاً: کرم دست و صورت"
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
                placeholder="cream"
                dir="ltr"
                className="input font-Vazir-Medium"
              />
              <p className="text-xs text-zinc-400 font-Vazir-Light mt-1">
                فقط حروف انگلیسی، اعداد و خط تیره
              </p>
            </Field>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={editing.inMenu}
                onChange={(e) =>
                  setEditing({ ...editing, inMenu: e.target.checked })
                }
                className="size-4 accent-btn"
              />
              <span className="text-sm font-Vazir-Medium text-zinc-700">
                نمایش در منوی اصلی
              </span>
            </label>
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
              حذف دسته‌بندی
            </h3>
            <p className="text-sm text-zinc-600 font-Vazir-Medium mb-6">
              مطمئنید می‌خواهید این دسته‌بندی را حذف کنید؟
              <br />
              <span className="text-xs text-red-600 font-Vazir-Light">
                محصولات این دسته بدون دسته خواهند شد.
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
          height: 2.75rem;
          padding: 0 1rem;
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
    green: "bg-green-50 text-green-600",
    blue: "bg-blue-50 text-blue-600",
    red: "bg-red-50 text-red-600",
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