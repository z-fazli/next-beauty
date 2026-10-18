"use client";

import { useState, useMemo, useEffect } from "react";
import {
  MdSearch,
  MdVisibility,
  MdEdit,
  MdDelete,
  MdClose,
  MdPeople,
  MdAdminPanelSettings,
  MdPerson,
  MdBlock,
  MdCheckCircle,
  MdPhone,
  MdEmail,
  MdShoppingBag,
  MdCalendarToday,
} from "react-icons/md";
import { adminUsersAPI } from "@/lib/api";
import { useToast } from "@/context/ToastContext"; // ✅ جایگزین react-hot-toast

// ============================================
//  Helpers
// ============================================

const toFa = (n) => Number(n || 0).toLocaleString("fa-IR");
const formatPrice = (n) => toFa(n) + " تومان";

/**
 * تبدیل تاریخ میلادی به شمسی
 */
const formatJalaliDate = (dateStr) => {
  if (!dateStr) return "—";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return "—";
    return d.toLocaleDateString("fa-IR");
  } catch {
    return "—";
  }
};

/**
 * نگاشت اطلاعات کاربر از بک‌اند به UI
 */
const mapUserFromApi = (u) => ({
  id: u.id,
  name: u.name || "بدون نام",
  email: u.email || "—",
  phone: u.phone || "—",
  role: u.is_admin ? "admin" : "user",
  registered: formatJalaliDate(u.created_at),
  orders: u.orders_count ?? 0,
  totalSpent: u.total_spent ?? 0,
  status: u.is_blocked ? "blocked" : "active",
  address: u.addresses?.address || "—", // ✅ تمیز‌شده
  raw: u,
});

// ✅ کلاس مشترک input/select (جایگزین <style jsx> که در App Router کار نمی‌کرد)
const inputClass =
  "w-full h-11 px-4 rounded-xl bg-header3 border border-transparent outline-none text-sm font-Vazir-Medium transition focus:border-btn focus:bg-white";

// ============================================
//  Main Component
// ============================================

export default function UsersList() {
  // ✅ توست سفارشی پروژه (فونت وزیر + تم قهوه‌ای)
  const toast = useToast();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [viewing, setViewing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [editing, setEditing] = useState(null);

  // ────────────────────────────────────────
  //  بارگذاری لیست کاربران از API
  // ────────────────────────────────────────
  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await adminUsersAPI.getAll();

      console.log("📦 Response کامل:", res);
      console.log("📦 res.data:", res.data);

      // استخراج آرایه از هر ساختار ممکن
      let rawData = [];

      if (Array.isArray(res.data)) {
        rawData = res.data;
      } else if (res.data?.data && Array.isArray(res.data.data)) {
        rawData = res.data.data;
      } else if (res.data?.data?.data && Array.isArray(res.data.data.data)) {
        rawData = res.data.data.data;
      } else if (res.data && typeof res.data === "object") {
        console.warn("⚠️ ساختار پاسخ ناشناخته:", res.data);
        rawData = [];
      }

      console.log("✅ کاربران استخراج‌شده:", rawData);
      setUsers(rawData.map(mapUserFromApi));
    } catch (err) {
      console.error("خطا در دریافت کاربران:", err);
      toast.error("خطا در دریافت لیست کاربران");
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ────────────────────────────────────────
  //  Stats
  // ────────────────────────────────────────
  const stats = useMemo(
    () => ({
      total: users.length,
      admins: users.filter((u) => u.role === "admin").length,
      active: users.filter((u) => u.status === "active").length,
      blocked: users.filter((u) => u.status === "blocked").length,
    }),
    [users]
  );

  // ────────────────────────────────────────
  //  Filtering
  // ────────────────────────────────────────
  const filtered = useMemo(() => {
    let list = users;
    if (roleFilter !== "all") list = list.filter((u) => u.role === roleFilter);
    if (statusFilter !== "all")
      list = list.filter((u) => u.status === statusFilter);
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (u) =>
          (u.name || "").toLowerCase().includes(q) ||
          (u.email || "").toLowerCase().includes(q) ||
          (u.phone || "").includes(q)
      );
    }
    return list;
  }, [users, search, roleFilter, statusFilter]);

  // ────────────────────────────────────────
  //  Actions
  // ────────────────────────────────────────
  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      await adminUsersAPI.delete(deleting);
      setUsers((p) => p.filter((u) => u.id !== deleting));
      toast.success("کاربر حذف شد");
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "خطا در حذف کاربر");
    } finally {
      setDeleting(null);
    }
  };

  const toggleBlock = async (id, currentStatus) => {
    try {
      // بهینه‌سازی: آپدیت خوش‌بینانه در UI قبل از درخواست
      setUsers((p) =>
        p.map((u) =>
          u.id === id
            ? { ...u, status: currentStatus === "active" ? "blocked" : "active" }
            : u
        )
      );
      // ⚠️ اگر endpoint جدا داری، فعالش کن:
      // await adminUsersAPI.toggleBlock(id);
      toast.success("وضعیت کاربر تغییر کرد");
    } catch (err) {
      // rollback
      setUsers((p) =>
        p.map((u) =>
          u.id === id ? { ...u, status: currentStatus } : u
        )
      );
      toast.error("خطا در تغییر وضعیت");
    }
  };

  const toggleAdminRole = async (id) => {
    try {
      await adminUsersAPI.toggleAdmin(id);
      setUsers((p) =>
        p.map((u) =>
          u.id === id
            ? { ...u, role: u.role === "admin" ? "user" : "admin" }
            : u
        )
      );
      toast.success("نقش کاربر تغییر کرد");
    } catch (err) {
      toast.error("خطا در تغییر نقش");
    }
  };

  const saveEdit = async () => {
    if (!editing) return;
    try {
      await adminUsersAPI.update(editing.id, {
        name: editing.name,
        is_admin: editing.role === "admin",
      });
      setUsers((p) => p.map((u) => (u.id === editing.id ? editing : u)));
      toast.success("اطلاعات کاربر به‌روزرسانی شد");
      setEditing(null);
    } catch (err) {
      toast.error(err.response?.data?.message || "خطا در ویرایش");
    }
  };

  // ============================================
  //  Render
  // ============================================
  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-Vazir-Bold text-zinc-800">مدیریت کاربران</h1>
          <p className="text-sm text-zinc-500 font-Vazir-Light mt-1">
            {toFa(users.length)} کاربر در سیستم
          </p>
        </div>
        <button
          onClick={fetchUsers}
          disabled={loading}
          className="px-4 h-10 rounded-xl bg-btn text-white font-Vazir-Medium text-sm hover:opacity-90 transition disabled:opacity-50"
        >
          {loading ? "در حال بارگذاری..." : "↻ بروزرسانی"}
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard icon={<MdPeople />} color="btn" label="کل کاربران" value={toFa(stats.total)} />
        <StatCard icon={<MdAdminPanelSettings />} color="purple" label="مدیران" value={toFa(stats.admins)} />
        <StatCard icon={<MdCheckCircle />} color="green" label="فعال" value={toFa(stats.active)} />
        <StatCard icon={<MdBlock />} color="red" label="مسدود شده" value={toFa(stats.blocked)} />
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-zinc-200 p-4 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[240px]">
          <MdSearch className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 text-lg" />
          <input
            type="text"
            placeholder="جستجو نام، ایمیل یا موبایل..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-11 pr-10 pl-4 rounded-xl bg-header3 border border-transparent focus:border-btn focus:bg-white outline-none font-Vazir-Medium text-sm transition"
          />
        </div>
        <div className="flex gap-1.5">
          {[
            { value: "all", label: "همه" },
            { value: "admin", label: "مدیران" },
            { value: "user", label: "کاربران" },
          ].map((f) => (
            <button
              key={f.value}
              onClick={() => setRoleFilter(f.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-Vazir-Medium transition ${
                roleFilter === f.value
                  ? "bg-btn text-white"
                  : "bg-header3 text-zinc-600 hover:bg-zinc-200"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px]">
            <thead className="bg-header3">
              <tr>
                <Th>کاربر</Th>
                <Th>نقش</Th>
                <Th>تاریخ ثبت‌نام</Th>
                <Th>سفارشات</Th>
                <Th>مجموع خرید</Th>
                <Th>وضعیت</Th>
                <Th className="text-left pl-4">عملیات</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-12 text-center">
                    <div className="size-10 mx-auto mb-3 border-4 border-zinc-200 border-t-btn rounded-full animate-spin" />
                    <p className="text-sm text-zinc-500 font-Vazir-Medium">
                      در حال بارگذاری...
                    </p>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-12 text-center">
                    <div className="size-14 mx-auto mb-3 rounded-full bg-header3 flex items-center justify-center text-zinc-400">
                      <MdSearch className="text-2xl" />
                    </div>
                    <p className="text-sm text-zinc-500 font-Vazir-Medium">
                      کاربری یافت نشد
                    </p>
                  </td>
                </tr>
              ) : (
                filtered.map((u) => (
                  <tr key={u.id} className="hover:bg-header3/40 transition">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="size-10 rounded-full bg-gradient-to-br from-btn to-btn/70 text-white flex items-center justify-center font-Vazir-Bold text-sm shrink-0">
                          {(u.name || "؟").charAt(0)}
                        </div>
                        <div className="min-w-0">
                          <p className="font-Vazir-Bold text-sm text-zinc-800 truncate">
                            {u.name}
                          </p>
                          <p className="text-xs text-zinc-500 font-Vazir-Light truncate" dir="ltr">
                            {u.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => toggleAdminRole(u.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-Vazir-Medium transition ${
                          u.role === "admin"
                            ? "bg-purple-50 text-purple-700 hover:bg-purple-100"
                            : "bg-blue-50 text-blue-700 hover:bg-blue-100"
                        }`}
                      >
                        {u.role === "admin" ? (
                          <MdAdminPanelSettings className="text-sm" />
                        ) : (
                          <MdPerson className="text-sm" />
                        )}
                        {u.role === "admin" ? "مدیر" : "کاربر"}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-xs font-Vazir-Medium text-zinc-600">
                      {u.registered}
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm font-Vazir-Bold text-zinc-700">
                        {toFa(u.orders)}
                      </span>
                      <span className="text-xs text-zinc-400 font-Vazir-Light mr-1">
                        سفارش
                      </span>
                    </td>
                    <td className="px-4 py-3 font-Vazir-Bold text-sm text-zinc-800">
                      {u.totalSpent ? formatPrice(u.totalSpent) : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => toggleBlock(u.id, u.status)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-Vazir-Medium transition ${
                          u.status === "active"
                            ? "bg-green-50 text-green-700 hover:bg-green-100"
                            : "bg-red-50 text-red-700 hover:bg-red-100"
                        }`}
                      >
                        {u.status === "active" ? (
                          <>
                            <MdCheckCircle className="text-sm" /> فعال
                          </>
                        ) : (
                          <>
                            <MdBlock className="text-sm" /> مسدود
                          </>
                        )}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 justify-end">
                        <IconBtn onClick={() => setViewing(u)} color="blue" title="مشاهده">
                          <MdVisibility />
                        </IconBtn>
                        <IconBtn onClick={() => setEditing({ ...u })} color="amber" title="ویرایش">
                          <MdEdit />
                        </IconBtn>
                        <IconBtn onClick={() => setDeleting(u.id)} color="red" title="حذف">
                          <MdDelete />
                        </IconBtn>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Modal */}
      {viewing && (
        <Modal onClose={() => setViewing(null)}>
          <div className="flex items-center gap-4 mb-5">
            <div className="size-14 rounded-full bg-gradient-to-br from-btn to-btn/70 text-white flex items-center justify-center font-Vazir-Bold text-xl">
              {(viewing.name || "؟").charAt(0)}
            </div>
            <div>
              <h3 className="text-lg font-Vazir-Bold text-zinc-800">{viewing.name}</h3>
              <p className="text-xs text-zinc-500 font-Vazir-Light">
                {viewing.role === "admin" ? "مدیر سیستم" : "کاربر عادی"}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <InfoRow icon={<MdEmail />} label="ایمیل" value={viewing.email} dir="ltr" />
            <InfoRow icon={<MdPhone />} label="شماره تماس" value={viewing.phone} dir="ltr" />
            <InfoRow icon={<MdCalendarToday />} label="تاریخ ثبت‌نام" value={viewing.registered} />
            <InfoRow icon={<MdShoppingBag />} label="تعداد سفارشات" value={toFa(viewing.orders)} />
            <InfoRow
              icon={<MdPeople />}
              label="مجموع خرید"
              value={viewing.totalSpent ? formatPrice(viewing.totalSpent) : "—"}
            />
            <div className="pt-3 border-t border-zinc-200">
              <p className="text-xs font-Vazir-Bold text-zinc-700 mb-1.5">آدرس:</p>
              <p className="text-sm text-zinc-600 font-Vazir-Medium bg-header3 p-3 rounded-lg">
                {viewing.address}
              </p>
            </div>
          </div>

          <button
            onClick={() => setViewing(null)}
            className="w-full h-11 mt-6 rounded-xl bg-header3 text-zinc-700 font-Vazir-Bold text-sm hover:bg-zinc-200 transition"
          >
            بستن
          </button>
        </Modal>
      )}

      {/* Edit Modal */}
      {editing && (
        <Modal onClose={() => setEditing(null)}>
          <h3 className="text-lg font-Vazir-Bold text-zinc-800 mb-1">ویرایش کاربر</h3>
          <p className="text-xs text-zinc-500 font-Vazir-Light mb-5">
            اطلاعات کاربر را ویرایش کنید
          </p>

          <div className="space-y-4">
            <Field label="نام و نام خانوادگی">
              <input
                type="text"
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="نقش">
              <select
                value={editing.role}
                onChange={(e) => setEditing({ ...editing, role: e.target.value })}
                className={inputClass}
              >
                <option value="user">کاربر</option>
                <option value="admin">مدیر</option>
              </select>
            </Field>
          </div>

          <div className="flex gap-2 mt-6">
            <button
              onClick={saveEdit}
              className="flex-1 h-11 rounded-xl bg-btn text-white font-Vazir-Bold text-sm hover:opacity-90 transition"
            >
              ذخیره
            </button>
            <button
              onClick={() => setEditing(null)}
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
            <div className="size-14 mx-auto mb-4 rounded-full bg-btn/10 flex items-center justify-center text-btn">
              <MdDelete className="text-2xl" />
            </div>
            <h3 className="text-lg font-Vazir-Bold text-zinc-800 mb-2">حذف کاربر</h3>
            <p className="text-sm text-zinc-600 font-Vazir-Medium mb-6">
              مطمئنید می‌خواهید این کاربر را حذف کنید؟
            </p>
            <div className="flex gap-2">
              <button
                onClick={confirmDelete}
                className="flex-1 h-11 rounded-xl bg-btn text-white font-Vazir-Bold text-sm hover:bg-[#5d3a26] transition"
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
    </div>
  );
}

// ============================================
//  Helpers Components
// ============================================

function StatCard({ icon, label, value, color = "btn" }) {
  const colors = {
    btn: "bg-btn/10 text-btn",
    purple: "bg-purple-50 text-purple-600",
    green: "bg-green-50 text-green-600",
    red: "bg-red-50 text-red-600",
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
    amber: "hover:bg-amber-50 text-zinc-500 hover:text-amber-600",
    red: "hover:bg-btn/10 text-zinc-500 hover:text-btn", // ✅ قهوه‌ای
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

function InfoRow({ icon, label, value, dir }) {
  return (
    <div className="flex items-center gap-3">
      <div className="size-9 rounded-lg bg-header3 text-btn flex items-center justify-center">
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-zinc-500 font-Vazir-Light">{label}</p>
        <p className="text-sm font-Vazir-Bold text-zinc-800 truncate" dir={dir}>
          {value}
        </p>
      </div>
    </div>
  );
}

function Modal({ children, onClose, small }) {
  return (
    <div className="fixed inset-0 z- flex items-center justify-center p-4">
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