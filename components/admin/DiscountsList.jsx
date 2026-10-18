"use client";

import { useState, useMemo } from "react";
import {
  MdAdd,
  MdSearch,
  MdEdit,
  MdDelete,
  MdClose,
  MdLocalOffer,
  MdCheckCircle,
  MdBlock,
  MdEvent,
  MdNumbers,
  MdPercent,
  MdAttachMoney,
  MdCalendarToday,
} from "react-icons/md";

const toFa = (n) => Number(n).toLocaleString("fa-IR");
const formatPrice = (n) => toFa(n) + " تومان";

const initialDiscounts = [
  {
    id: 1,
    code: "WELCOME20",
    title: "خوش‌آمدگویی",
    type: "percent",
    value: 20,
    maxDiscount: 500000,
    minPurchase: 1000000,
    usageLimit: 100,
    used: 23,
    startDate: "۱۴۰۴/۰۹/۰۱",
    endDate: "۱۴۰۴/۱۲/۲۹",
    active: true,
  },
  {
    id: 2,
    code: "BEAUTY100",
    title: "تخفیف ثابت محصولات آرایشی",
    type: "fixed",
    value: 100000,
    maxDiscount: null,
    minPurchase: 500000,
    usageLimit: 500,
    used: 142,
    startDate: "۱۴۰۴/۰۸/۱۵",
    endDate: "۱۴۰۴/۱۰/۳۰",
    active: true,
  },
  {
    id: 3,
    code: "VIP50",
    title: "کاربران ویژه",
    type: "percent",
    value: 50,
    maxDiscount: 2000000,
    minPurchase: 5000000,
    usageLimit: 50,
    used: 50,
    startDate: "۱۴۰۴/۰۷/۰۱",
    endDate: "۱۴۰۴/۰۹/۰۱",
    active: false,
  },
  {
    id: 4,
    code: "FREESHIP",
    title: "ارسال رایگان",
    type: "fixed",
    value: 50000,
    maxDiscount: null,
    minPurchase: 300000,
    usageLimit: null,
    used: 89,
    startDate: "۱۴۰۴/۰۹/۰۵",
    endDate: "۱۴۰۴/۱۰/۱۵",
    active: true,
  },
];

export default function DiscountsList() {
  const [list, setList] = useState(initialDiscounts);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const stats = useMemo(() => ({
    total: list.length,
    active: list.filter((d) => d.active).length,
    expired: list.filter((d) => d.used >= (d.usageLimit || Infinity)).length,
    totalUsage: list.reduce((s, d) => s + d.used, 0),
  }), [list]);

  const filtered = useMemo(() => {
    if (!search.trim()) return list;
    const q = search.trim().toLowerCase();
    return list.filter(
      (d) =>
        d.code.toLowerCase().includes(q) ||
        d.title.toLowerCase().includes(q)
    );
  }, [list, search]);

  const openAdd = () => {
    setEditing({
      code: "",
      title: "",
      type: "percent",
      value: "",
      maxDiscount: "",
      minPurchase: "",
      usageLimit: "",
      startDate: "",
      endDate: "",
      active: true,
      _isNew: true,
    });
    setModalOpen(true);
  };

  const openEdit = (d) => {
    setEditing({ ...d, originalId: d.id });
    setModalOpen(true);
  };

  const save = () => {
    if (!editing.code.trim() || !editing.title.trim()) return;
    const data = {
      ...editing,
      code: editing.code.trim().toUpperCase(),
      value: Number(editing.value) || 0,
      maxDiscount: editing.maxDiscount ? Number(editing.maxDiscount) : null,
      minPurchase: Number(editing.minPurchase) || 0,
      usageLimit: editing.usageLimit ? Number(editing.usageLimit) : null,
    };
    delete data._isNew;
    delete data.originalId;

    if (editing._isNew) {
      data.id = Date.now();
      data.used = 0;
      setList((p) => [...p, data]);
    } else {
      setList((p) => p.map((d) => (d.id === editing.originalId ? { ...d, ...data } : d)));
    }
    setModalOpen(false);
    setEditing(null);
  };

  const confirmDelete = () => {
    setList((p) => p.filter((d) => d.id !== deleting));
    setDeleting(null);
  };

  const toggleActive = (id) =>
    setList((p) => p.map((d) => (d.id === id ? { ...d, active: !d.active } : d)));

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-Vazir-Bold text-zinc-800">مدیریت تخفیف‌ها</h1>
          <p className="text-sm text-zinc-500 font-Vazir-Light mt-1">
            {toFa(list.length)} کد تخفیف در سیستم
          </p>
        </div>
        <button
          onClick={openAdd}
          className="h-11 px-5 rounded-xl bg-btn text-white font-Vazir-Bold text-sm hover:opacity-90 transition flex items-center gap-2"
        >
          <MdAdd className="text-lg" />
          افزودن کد تخفیف
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard icon={<MdLocalOffer />} color="btn" label="کل کدها" value={toFa(stats.total)} />
        <StatCard icon={<MdCheckCircle />} color="green" label="فعال" value={toFa(stats.active)} />
        <StatCard icon={<MdBlock />} color="red" label="منقضی شده" value={toFa(stats.expired)} />
        <StatCard icon={<MdNumbers />} color="blue" label="کل استفاده‌ها" value={toFa(stats.totalUsage)} />
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden">
        <div className="p-4 border-b border-zinc-200 flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <MdSearch className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 text-lg" />
            <input
              type="text"
              placeholder="جستجوی کد یا عنوان..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-11 pr-10 pl-4 rounded-xl bg-header3 border border-transparent focus:border-btn focus:bg-white outline-none font-Vazir-Medium text-sm transition"
            />
          </div>
          <p className="text-xs text-zinc-500 font-Vazir-Medium">
            نمایش {toFa(filtered.length)} از {toFa(list.length)}
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px]">
            <thead className="bg-header3">
              <tr>
                <Th>کد تخفیف</Th>
                <Th>عنوان</Th>
                <Th>مقدار</Th>
                <Th>تاریخ شروع / پایان</Th>
                <Th>سقف استفاده</Th>
                <Th>وضعیت</Th>
                <Th className="text-left pl-4">عملیات</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filtered.map((d) => (
                <tr key={d.id} className="hover:bg-header3/40 transition">
                  <td className="px-4 py-3">
                    <code className="text-sm font-Vazir-Bold text-btn bg-btn/5 px-3 py-1.5 rounded-lg">
                      {d.code}
                    </code>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-Vazir-Bold text-sm text-zinc-800">{d.title}</p>
                    {d.minPurchase > 0 && (
                      <p className="text-xs text-zinc-500 font-Vazir-Light mt-0.5">
                        حداقل خرید: {formatPrice(d.minPurchase)}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      {d.type === "percent" ? (
                        <MdPercent className="text-btn text-base" />
                      ) : (
                        <MdAttachMoney className="text-btn text-base" />
                      )}
                      <span className="font-Vazir-Bold text-sm text-zinc-800">
                        {toFa(d.value)}
                        {d.type === "percent" ? "٪" : ""}
                      </span>
                    </div>
                    {d.maxDiscount && (
                      <p className="text-xs text-zinc-500 font-Vazir-Light mt-0.5">
                        سقف: {formatPrice(d.maxDiscount)}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs font-Vazir-Medium text-zinc-600">
                    <div className="flex items-center gap-1.5">
                      <MdCalendarToday className="text-zinc-400 text-sm" />
                      <span>{d.startDate}</span>
                    </div>
                    <div className="text-zinc-400 text-xs mt-0.5">تا {d.endDate}</div>
                  </td>
                  <td className="px-4 py-3">
                    {d.usageLimit ? (
                      <div>
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-Vazir-Bold text-zinc-800">
                            {toFa(d.used)} / {toFa(d.usageLimit)}
                          </span>
                        </div>
                        <div className="w-24 h-1.5 bg-header3 rounded-full overflow-hidden mt-1.5">
                          <div
                            className="h-full bg-btn rounded-full transition-all"
                            style={{ width: `${Math.min((d.used / d.usageLimit) * 100, 100)}%` }}
                          />
                        </div>
                      </div>
                    ) : (
                      <span className="text-xs text-zinc-500 font-Vazir-Light">
                        {toFa(d.used)} استفاده
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => toggleActive(d.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-Vazir-Medium transition ${
                        d.active ? "bg-green-50 text-green-700" : "bg-zinc-100 text-zinc-500"
                      }`}
                    >
                      {d.active ? (
                        <>
                          <MdCheckCircle className="text-sm" /> فعال
                        </>
                      ) : (
                        <>
                          <MdBlock className="text-sm" /> غیرفعال
                        </>
                      )}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1 justify-end">
                      <IconBtn onClick={() => openEdit(d)} color="blue" title="ویرایش">
                        <MdEdit />
                      </IconBtn>
                      <IconBtn onClick={() => setDeleting(d.id)} color="red" title="حذف">
                        <MdDelete />
                      </IconBtn>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="p-12 text-center">
              <div className="size-14 mx-auto mb-3 rounded-full bg-header3 flex items-center justify-center text-zinc-400">
                <MdSearch className="text-2xl" />
              </div>
              <p className="text-sm text-zinc-500 font-Vazir-Medium">نتیجه‌ای یافت نشد</p>
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {modalOpen && editing && (
        <Modal onClose={() => setModalOpen(false)}>
          <h3 className="text-lg font-Vazir-Bold text-zinc-800 mb-1">
            {editing._isNew ? "افزودن کد تخفیف" : "ویرایش کد تخفیف"}
          </h3>
          <p className="text-xs text-zinc-500 font-Vazir-Light mb-5">
            اطلاعات کد تخفیف را وارد کنید
          </p>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Field label="کد تخفیف">
                <input
                  type="text"
                  value={editing.code}
                  onChange={(e) =>
                    setEditing({ ...editing, code: e.target.value.toUpperCase() })
                  }
                  placeholder="WELCOME20"
                  dir="ltr"
                  className="input font-Vazir-Bold"
                />
              </Field>
              <Field label="عنوان">
                <input
                  type="text"
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  placeholder="مثلاً: خوش‌آمدگویی"
                  className="input"
                />
              </Field>
            </div>

            <Field label="نوع تخفیف">
              <div className="grid grid-cols-2 gap-2">
                <TypeBtn
                  active={editing.type === "percent"}
                  onClick={() => setEditing({ ...editing, type: "percent" })}
                  icon={<MdPercent />}
                  label="درصدی"
                />
                <TypeBtn
                  active={editing.type === "fixed"}
                  onClick={() => setEditing({ ...editing, type: "fixed" })}
                  icon={<MdAttachMoney />}
                  label="مبلغ ثابت"
                />
              </div>
            </Field>

            <div className="grid grid-cols-2 gap-3">
              <Field label={`مقدار (${editing.type === "percent" ? "درصد" : "تومان"})`}>
                <input
                  type="number"
                  value={editing.value}
                  onChange={(e) => setEditing({ ...editing, value: e.target.value })}
                  placeholder="20"
                  className="input"
                />
              </Field>
              {editing.type === "percent" && (
                <Field label="سقف تخفیف (تومان)">
                  <input
                    type="number"
                    value={editing.maxDiscount}
                    onChange={(e) => setEditing({ ...editing, maxDiscount: e.target.value })}
                    placeholder="500000"
                    className="input"
                  />
                </Field>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Field label="حداقل خرید (تومان)">
                <input
                  type="number"
                  value={editing.minPurchase}
                  onChange={(e) => setEditing({ ...editing, minPurchase: e.target.value })}
                  placeholder="0"
                  className="input"
                />
              </Field>
              <Field label="سقف استفاده">
                <input
                  type="number"
                  value={editing.usageLimit}
                  onChange={(e) => setEditing({ ...editing, usageLimit: e.target.value })}
                  placeholder="بدون محدودیت"
                  className="input"
                />
              </Field>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Field label="تاریخ شروع">
                <input
                  type="text"
                  value={editing.startDate}
                  onChange={(e) => setEditing({ ...editing, startDate: e.target.value })}
                  placeholder="۱۴۰۴/۰۹/۰۱"
                  className="input"
                />
              </Field>
              <Field label="تاریخ پایان">
                <input
                  type="text"
                  value={editing.endDate}
                  onChange={(e) => setEditing({ ...editing, endDate: e.target.value })}
                  placeholder="۱۴۰۴/۱۲/۲۹"
                  className="input"
                />
              </Field>
            </div>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={editing.active}
                onChange={(e) => setEditing({ ...editing, active: e.target.checked })}
                className="size-4 accent-btn"
              />
              <span className="text-sm font-Vazir-Medium text-zinc-700">فعال باشد</span>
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
            <h3 className="text-lg font-Vazir-Bold text-zinc-800 mb-2">حذف کد تخفیف</h3>
            <p className="text-sm text-zinc-600 font-Vazir-Medium mb-6">
              مطمئنید می‌خواهید این کد تخفیف را حذف کنید؟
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

// ===== Helpers =====
function StatCard({ icon, label, value, color = "btn" }) {
  const colors = {
    btn: "bg-btn/10 text-btn",
    green: "bg-green-50 text-green-600",
    red: "bg-red-50 text-red-600",
    blue: "bg-blue-50 text-blue-600",
  };
  return (
    <div className="bg-white rounded-2xl border border-zinc-200 p-4 flex items-center gap-3">
      <div className={`size-12 rounded-xl flex items-center justify-center text-xl ${colors[color]}`}>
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
    <th className={`px-4 py-3 text-right text-xs font-Vazir-Bold text-zinc-600 ${className}`}>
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
    <button onClick={onClick} title={title} className={`size-9 rounded-lg flex items-center justify-center transition ${colors[color]}`}>
      {children}
    </button>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="block text-xs font-Vazir-Bold text-zinc-700 mb-1.5">{label}</label>
      {children}
    </div>
  );
}

function TypeBtn({ active, onClick, icon, label }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center justify-center gap-2 p-3 rounded-xl border-2 transition ${
        active ? "border-btn bg-btn/5 text-btn" : "border-zinc-100 text-zinc-600 hover:border-zinc-300"
      }`}
    >
      {icon}
      <span className="text-sm font-Vazir-Bold">{label}</span>
    </button>
  );
}

function Modal({ children, onClose, small }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div
        className={`relative bg-white rounded-2xl w-full ${
          small ? "max-w-sm" : "max-w-lg"
        } p-6 shadow-2xl max-h-[90vh] overflow-y-auto`}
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