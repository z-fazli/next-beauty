
"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import {
  MdAdd,
  MdSearch,
  MdEdit,
  MdDelete,
  MdBrandingWatermark,
  MdClose,
  MdInventory2,
  MdStar,
} from "react-icons/md";

import { adminBrandsAPI, adminProductsAPI } from "@/lib/api";
import { useToast } from "@/context/ToastContext";

const toFa = (n) => Number(n || 0).toLocaleString("fa-IR");
const formatPrice = (n) => toFa(n) + " تومان";

const slugify = (text) =>
  text
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w\u0600-\u06FF\-]/g, "")
    .toLowerCase();

export default function BrandList() {
  const toast = useToast();

  // Data
  const [brands, setBrands] = useState([]);
  const [products, setProducts] = useState([]);

  // Loading states
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingLoading, setDeletingLoading] = useState(false);

  // UI states
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  // دریافت برندها و محصولات
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);

      const [brandsResponse, productsResponse] = await Promise.all([
        adminBrandsAPI.getAll(),
        adminProductsAPI.getAll({
          per_page: 100,
        }),
      ]);

      // Brands
      const brandPayload = brandsResponse.data.data;

      const brandsData = Array.isArray(brandPayload.data)
        ? brandPayload.data
        : [];

      setBrands(brandsData);

      // Products
      const productPayload = productsResponse.data.data;

      const productsData = Array.isArray(productPayload.data)
        ? productPayload.data
        : [];

      setProducts(productsData);
    } catch (error) {
      console.error("Error fetching brands:", error);

      toast.error(
        error.response?.data?.message ||
          "دریافت اطلاعات برندها با خطا مواجه شد"
      );
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // آمار کلی
  const stats = useMemo(() => {
    const total = brands.length;
    const productsCount = products.length;

    const avgRating = productsCount
      ? products.reduce(
          (sum, product) => sum + Number(product.rating || 0),
          0
        ) / productsCount
      : 0;

    return {
      total,
      productsCount,
      avgRating: avgRating.toFixed(1),
    };
  }, [brands, products]);

  // جستجوی برندها
  const filtered = useMemo(() => {
    if (!search.trim()) return brands;

    const q = search.trim().toLowerCase();

    return brands.filter(
      (brand) =>
        (brand.name || "").toLowerCase().includes(q) ||
        (brand.slug || "").toLowerCase().includes(q)
    );
  }, [brands, search]);

  // محاسبه آمار هر برند
  const brandStats = useCallback(
    (brand) => {
      const list = products.filter(
        (product) =>
          Number(product.brand_id) === Number(brand.id) ||
          Number(product.brand?.id) === Number(brand.id)
      );

      const count = list.length;

      const avgPrice = count
        ? Math.round(
            list.reduce(
              (sum, product) => sum + Number(product.price || 0),
              0
            ) / count
          )
        : 0;

      const avgRating = count
        ? (
            list.reduce(
              (sum, product) => sum + Number(product.rating || 0),
              0
            ) / count
          ).toFixed(1)
        : "0.0";

      return {
        count,
        avgPrice,
        avgRating,
      };
    },
    [products]
  );

  // باز کردن فرم افزودن
  const openAdd = () => {
    setEditing({
      name: "",
      slug: "",
      description: "",
      _isNew: true,
    });

    setModalOpen(true);
  };

  // باز کردن فرم ویرایش
  const openEdit = (brand) => {
    setEditing({
      ...brand,
      name: brand.name || "",
      slug: brand.slug || "",
      description: brand.description || "",
      originalSlug: brand.slug,
      _isNew: false,
    });

    setModalOpen(true);
  };

  // ذخیره برند
  const save = async () => {
    if (!editing?.name?.trim()) {
      toast.error("لطفاً نام برند را وارد کنید");
      return;
    }

    const data = {
      name: editing.name.trim(),
      slug: editing.slug.trim() || slugify(editing.name),
      description: editing.description?.trim() || "",
    };

    try {
      setSaving(true);

      if (editing._isNew) {
        await adminBrandsAPI.create(data);
        toast.success("برند با موفقیت اضافه شد");
      } else {
        await adminBrandsAPI.update(editing.id, data);
        toast.success("برند با موفقیت ویرایش شد");
      }

      setModalOpen(false);
      setEditing(null);

      await fetchData();
    } catch (error) {
      console.error("Error saving brand:", error);

      toast.error(
        error.response?.data?.message ||
          "ذخیره اطلاعات برند با خطا مواجه شد"
      );
    } finally {
      setSaving(false);
    }
  };

  // حذف برند
  const confirmDelete = async () => {
    if (!deleting?.id) return;

    try {
      setDeletingLoading(true);

      await adminBrandsAPI.delete(deleting.id);

      toast.success("برند با موفقیت حذف شد");

      setDeleting(null);

      await fetchData();
    } catch (error) {
      console.error("Error deleting brand:", error);

      toast.error(
        error.response?.data?.message ||
          "حذف برند با خطا مواجه شد"
      );
    } finally {
      setDeletingLoading(false);
    }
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
          type="button"
          onClick={openAdd}
          disabled={loading}
          className="h-11 px-5 rounded-xl bg-btn text-white font-Vazir-Bold text-sm hover:opacity-90 transition flex items-center gap-2 disabled:opacity-50"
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
              {!loading &&
                filtered.map((brand) => {
                  const s = brandStats(brand);

                  return (
                    <tr
                      key={brand.id}
                      className="hover:bg-header3/40 transition"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="size-9 rounded-lg bg-gradient-to-br from-btn to-btn/70 text-white flex items-center justify-center font-Vazir-Bold text-sm">
                            {brand.name?.charAt(0)}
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
                          <IconBtn
                            onClick={() => openEdit(brand)}
                            title="ویرایش"
                          >
                            <MdEdit />
                          </IconBtn>

                          <IconBtn
                            onClick={() => setDeleting(brand)}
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

          {loading && (
            <div className="p-12 text-center text-sm text-zinc-500">
              در حال دریافت اطلاعات برندها...
            </div>
          )}

          {!loading && filtered.length === 0 && (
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
        <Modal onClose={() => !saving && setModalOpen(false)}>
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
                  setEditing((prev) => ({
                    ...prev,
                    name: e.target.value,
                    slug: prev._isNew
                      ? slugify(e.target.value)
                      : prev.slug,
                  }))
                }
                placeholder="مثلاً: میبلین"
                className="input"
                disabled={saving}
              />
            </Field>

            <Field label="شناسه (slug)">
              <input
                type="text"
                value={editing.slug}
                onChange={(e) =>
                  setEditing((prev) => ({
                    ...prev,
                    slug: slugify(e.target.value),
                  }))
                }
                placeholder="maybelline"
                dir="ltr"
                className="input font-Vazir-Medium"
                disabled={saving}
              />
            </Field>

            <Field label="توضیحات (اختیاری)">
              <textarea
                value={editing.description}
                onChange={(e) =>
                  setEditing((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
                placeholder="توضیح کوتاه درباره برند..."
                rows={3}
                className="input py-2 h-auto min-h-[80px] resize-none"
                disabled={saving}
              />
            </Field>
          </div>

          <div className="flex gap-2 mt-6">
            <button
              type="button"
              onClick={save}
              disabled={saving}
              className="flex-1 h-11 rounded-xl bg-btn text-white font-Vazir-Bold text-sm hover:opacity-90 transition disabled:opacity-50"
            >
              {saving ? "در حال ذخیره..." : "ذخیره"}
            </button>

            <button
              type="button"
              onClick={() => setModalOpen(false)}
              disabled={saving}
              className="flex-1 h-11 rounded-xl bg-header3 text-zinc-700 font-Vazir-Bold text-sm hover:bg-zinc-200 transition disabled:opacity-50"
            >
              انصراف
            </button>
          </div>
        </Modal>
      )}

      {/* Delete Confirm */}
      {deleting && (
        <Modal onClose={() => !deletingLoading && setDeleting(null)} small>
          <div className="text-center">
            <div className="size-14 mx-auto mb-4 rounded-full bg-red-50 flex items-center justify-center text-btn">
              <MdDelete className="text-2xl" />
            </div>

            <h3 className="text-lg font-Vazir-Bold text-zinc-800 mb-2">
              حذف برند
            </h3>

            <p className="text-sm text-zinc-600 font-Vazir-Medium mb-6">
              مطمئنید می‌خواهید برند «{deleting.name}» را حذف کنید؟
              <br />

              <span className="text-xs text-red-600 font-Vazir-Light">
                اگر این برند محصول داشته باشد، حذف آن امکان‌پذیر نیست.
              </span>
            </p>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={confirmDelete}
                disabled={deletingLoading}
                className="flex-1 h-11 rounded-xl bg-btn text-white font-Vazir-Bold text-sm hover:bg-header transition disabled:opacity-50"
              >
                {deletingLoading ? "در حال حذف..." : "حذف"}
              </button>

              <button
                type="button"
                onClick={() => setDeleting(null)}
                disabled={deletingLoading}
                className="flex-1 h-11 rounded-xl bg-btnLink1 text-zinc-700 font-Vazir-Bold text-sm hover:bg-header transition disabled:opacity-50"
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
      type="button"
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
      <div
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
      />

      <div
        className={`relative bg-white rounded-2xl w-full ${
          small ? "max-w-sm" : "max-w-md"
        } p-6 shadow-2xl`}
      >
        <button
          type="button"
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
