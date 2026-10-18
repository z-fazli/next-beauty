"use client";

import { useState, useMemo, useEffect } from "react";
import {
  MdSearch,
  MdVisibility,
  MdDelete,
  MdClose,
  MdMessage,
  MdMarkEmailUnread,
  MdPhone,
  MdEmail,
  MdCalendarToday,
  MdCheckCircle,
} from "react-icons/md";
import { adminMessagesAPI } from "@/lib/api";
import { useToast } from "@/context/ToastContext";

// ============================================
//  Helpers
// ============================================

const toFa = (n) => Number(n || 0).toLocaleString("fa-IR");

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

const mapMessageFromApi = (m) => ({
  id: m.id,
  name: m.name || "—",
  lastName: m.last_name || "—",
  phone: m.phone || "—",
  email: m.email || "—",
  message: m.message || "—",
  isRead: m.is_read,
  date: formatJalaliDate(m.created_at),
  raw: m,
});

// ============================================
//  Main Component
// ============================================

export default function MessagesList() {
  const toast = useToast();

  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [readFilter, setReadFilter] = useState("all");
  const [viewing, setViewing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  // ────────────────────────────────────────
  //  بارگذاری لیست پیام‌ها
  // ────────────────────────────────────────

  const fetchMessages = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (readFilter !== "all")
        params.is_read = readFilter === "read" ? "1" : "0";

      const res = await adminMessagesAPI.getAll(params);

      let rawData = [];
      if (Array.isArray(res.data)) {
        rawData = res.data;
      } else if (res.data?.data && Array.isArray(res.data.data)) {
        rawData = res.data.data;
      } else if (res.data?.data?.data && Array.isArray(res.data.data.data)) {
        rawData = res.data.data.data;
      }

      setMessages(rawData.map(mapMessageFromApi));
    } catch (err) {
      console.error("خطا در دریافت پیام‌ها:", err);
      toast.error("خطا در دریافت لیست پیام‌ها");
      setMessages([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ────────────────────────────────────────
  //  Stats
  // ────────────────────────────────────────

  const stats = useMemo(
    () => ({
      total: messages.length,
      unread: messages.filter((m) => !m.isRead).length,
      read: messages.filter((m) => m.isRead).length,
    }),
    [messages]
  );
  const fetchStats = async () => {
  try {
    const res = await adminMessagesAPI.getStatistics();
    const data = res.data?.data;
    if (data) {
      setStats({
        total: data.total || 0,
        unread: data.unread || 0,
        read: data.read || 0,
      });
    }
  } catch (err) {
    console.error("خطا در دریافت آمار:", err);
  }
};

  // ────────────────────────────────────────
  //  Filtering
  // ────────────────────────────────────────

  const filtered = useMemo(() => {
    let list = messages;
    if (readFilter !== "all") {
      list = list.filter((m) =>
        readFilter === "read" ? m.isRead : !m.isRead
      );
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (m) =>
          (m.name || "").toLowerCase().includes(q) ||
          (m.lastName || "").toLowerCase().includes(q) ||
          (m.phone || "").includes(q) ||
          (m.email || "").toLowerCase().includes(q) ||
          (m.message || "").toLowerCase().includes(q)
      );
    }
    return list;
  }, [messages, search, readFilter]);

  // ────────────────────────────────────────
  //  Actions
  // ────────────────────────────────────────

  const handleView = async (msg) => {
    setViewing(msg);
    if (!msg.isRead) {
      try {
        await adminMessagesAPI.markAsRead(msg.id);
        setMessages((p) =>
          p.map((m) => (m.id === msg.id ? { ...m, isRead: true } : m))
        );
        setViewing((v) => (v ? { ...v, isRead: true } : v));
      } catch (err) {
        console.error(err);
      }
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      await adminMessagesAPI.delete(deleting);
      setMessages((p) => p.filter((m) => m.id !== deleting));
      toast.success("پیام حذف شد");
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "خطا در حذف پیام");
    } finally {
      setDeleting(null);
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
          <h1 className="text-2xl font-Vazir-Bold text-zinc-800">
            مدیریت پیام‌ها
          </h1>
          <p className="text-sm text-zinc-500 font-Vazir-Light mt-1">
            {toFa(messages.length)} پیام در سیستم
          </p>
        </div>
        <button
          onClick={fetchMessages}
          disabled={loading}
          className="px-4 h-10 rounded-xl bg-btn text-white font-Vazir-Medium text-sm hover:opacity-90 transition disabled:opacity-50"
        >
          {loading ? "در حال بارگذاری..." : "↻ بروزرسانی"}
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
        <StatCard
          icon={<MdMessage />}
          color="btn"
          label="کل پیام‌ها"
          value={toFa(stats.total)}
        />
        <StatCard
          icon={<MdMarkEmailUnread />}
          color="red"
          label="خوانده نشده"
          value={toFa(stats.unread)}
        />
        <StatCard
          icon={<MdCheckCircle />}
          color="green"
          label="خوانده شده"
          value={toFa(stats.read)}
        />
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-zinc-200 p-4 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[240px]">
          <MdSearch className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 text-lg" />
          <input
            type="text"
            placeholder="جستجو نام، موبایل، ایمیل یا متن پیام..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-11 pr-10 pl-4 rounded-xl bg-header3 border border-transparent focus:border-btn focus:bg-white outline-none font-Vazir-Medium text-sm transition"
          />
        </div>
        <div className="flex gap-1.5">
          {[
            { value: "all", label: "همه" },
            { value: "unread", label: "خوانده نشده" },
            { value: "read", label: "خوانده شده" },
          ].map((f) => (
            <button
              key={f.value}
              onClick={() => setReadFilter(f.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-Vazir-Medium transition ${
                readFilter === f.value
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
          <table className="w-full min-w-[720px]">
            <thead className="bg-header3">
              <tr>
                <Th>نام</Th>
                <Th>شماره تماس</Th>
                <Th>ایمیل</Th>
                <Th>پیام</Th>
                <Th>تاریخ</Th>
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
                      <MdMessage className="text-2xl" />
                    </div>
                    <p className="text-sm text-zinc-500 font-Vazir-Medium">
                      پیامی یافت نشد
                    </p>
                  </td>
                </tr>
              ) : (
                filtered.map((m) => (
                  <tr
                    key={m.id}
                    className={`hover:bg-header3/40 transition ${
                      !m.isRead ? "bg-blue-50/30" : ""
                    }`}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="size-10 rounded-full bg-gradient-to-br from-btn to-btn/70 text-white flex items-center justify-center font-Vazir-Bold text-sm shrink-0">
                          {(m.name || "؟").charAt(0)}
                        </div>
                        <div className="min-w-0">
                          <p className="font-Vazir-Bold text-sm text-zinc-800 truncate">
                            {m.name} {m.lastName}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td
                      className="px-4 py-3 text-sm font-Vazir-Medium text-zinc-700"
                      dir="ltr"
                    >
                      {m.phone}
                    </td>
                    <td
                      className="px-4 py-3 text-sm font-Vazir-Medium text-zinc-600"
                      dir="ltr"
                    >
                      {m.email !== "—" ? m.email : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm text-zinc-600 font-Vazir-Medium truncate max-w-[200px]">
                        {m.message}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs font-Vazir-Medium text-zinc-600">
                      {m.date}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-Vazir-Medium ${
                          m.isRead
                            ? "bg-green-50 text-green-700"
                            : "bg-blue-50 text-blue-700"
                        }`}
                      >
                        {m.isRead ? (
                          <>
                            <MdCheckCircle className="text-sm" /> خوانده شده
                          </>
                        ) : (
                          <>
                            <MdMarkEmailUnread className="text-sm" /> خوانده
                            نشده
                          </>
                        )}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 justify-end">
                        <IconBtn
                          onClick={() => handleView(m)}
                          color="blue"
                          title="مشاهده"
                        >
                          <MdVisibility />
                        </IconBtn>
                        <IconBtn
                          onClick={() => setDeleting(m.id)}
                          color="red"
                          title="حذف"
                        >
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
              <h3 className="text-lg font-Vazir-Bold text-zinc-800">
                {viewing.name} {viewing.lastName}
              </h3>
              <p className="text-xs text-zinc-500 font-Vazir-Light">
                {viewing.isRead ? "خوانده شده" : "خوانده نشده"}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <InfoRow
              icon={<MdPhone />}
              label="شماره تماس"
              value={viewing.phone}
              dir="ltr"
            />
                        <InfoRow
              icon={<MdEmail />}
              label="ایمیل"
              value={viewing.email}
              dir="ltr"
            />
            <InfoRow
              icon={<MdCalendarToday />}
              label="تاریخ ارسال"
              value={viewing.date}
            />
            <div className="pt-3 border-t border-zinc-200">
              <p className="text-xs font-Vazir-Bold text-zinc-700 mb-1.5">
                متن پیام:
              </p>
              <p className="text-sm text-zinc-600 font-Vazir-Medium bg-header3 p-4 rounded-lg leading-7 whitespace-pre-wrap">
                {viewing.message}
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

      {/* Delete Confirm */}
      {deleting && (
        <Modal onClose={() => setDeleting(null)} small>
          <div className="text-center">
            <div className="size-14 mx-auto mb-4 rounded-full bg-btn/10 flex items-center justify-center text-btn">
              <MdDelete className="text-2xl" />
            </div>
            <h3 className="text-lg font-Vazir-Bold text-zinc-800 mb-2">
              حذف پیام
            </h3>
            <p className="text-sm text-zinc-600 font-Vazir-Medium mb-6">
              مطمئنید می‌خواهید این پیام را حذف کنید؟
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
//  Helper Components
// ============================================

function StatCard({ icon, label, value, color = "btn" }) {
  const colors = {
    btn: "bg-btn/10 text-btn",
    red: "bg-red-50 text-red-600",
    green: "bg-green-50 text-green-600",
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
    red: "hover:bg-btn/10 text-zinc-500 hover:text-btn",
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