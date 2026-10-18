// components/admin/orders/OrdersList.jsx
"use client";

import { useState, useMemo, useEffect } from "react";
import {
  MdSearch,
  MdVisibility,
  MdDelete,
  MdClose,
  MdShoppingBag,
  MdPendingActions,
  MdLocalShipping,
  MdCheckCircle,
  MdCancel,
  MdPayments,
  MdPerson,
  MdPhone,
  MdCalendarToday,
  MdInventory2,
  MdListAlt,
  MdRefresh,
} from "react-icons/md";
import { ordersAPI } from "@/lib/api";
import { useToast } from "@/context/ToastContext"; // ✅ جایگزین react-hot-toast

// ============================================
//  Helpers
// ============================================

const toFa = (n) => Number(n || 0).toLocaleString("fa-IR");
const formatPrice = (n) => toFa(n) + " تومان";

const formatJalaliDate = (dateStr, withTime = false) => {
  if (!dateStr) return "—";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return "—";
    if (withTime) {
      const date = d.toLocaleDateString("fa-IR");
      const time = d.toLocaleTimeString("fa-IR", {
        hour: "2-digit",
        minute: "2-digit",
      });
      return `${date} - ${time}`;
    }
    return d.toLocaleDateString("fa-IR");
  } catch {
    return "—";
  }
};

const STATUSES = [
  { value: "pending", label: "در انتظار پرداخت", color: "amber", icon: MdPendingActions },
  { value: "processing", label: "در حال پردازش", color: "blue", icon: MdInventory2 },
  { value: "shipped", label: "ارسال شده", color: "purple", icon: MdLocalShipping },
  { value: "delivered", label: "تحویل شده", color: "green", icon: MdCheckCircle },
  { value: "cancelled", label: "لغو شده", color: "red", icon: MdCancel },
];
const STATUS_MAP = Object.fromEntries(STATUSES.map((s) => [s.value, s]));

const PAYMENT_LABELS = {
  online: "آنلاین",
  card: "کارت به کارت",
  cash: "نقدی",
  wallet: "کیف پول",
  cod: "پرداخت در محل",
};

/**
 * استخراج آرایه از پاسخ لاراول - نسخه قوی‌تر
 */
const extractArray = (data) => {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  
  // حالت paginate لاراول: {data: {data: [...], current_page: ...}}
  if (data.data && typeof data.data === "object" && Array.isArray(data.data.data)) {
    return data.data.data;
  }
  
  // حالت resource collection: {data: [...]}
  if (Array.isArray(data.data)) return data.data;
  
  return [];
};

/**
 * استخراج اطلاعات صفحه‌بندی از پاسخ لاراول
 */
const extractPagination = (data) => {
  if (!data) return null;
  if (data.data && typeof data.data === "object" && !Array.isArray(data.data)) {
    return {
      currentPage: data.data.current_page,
      lastPage: data.data.last_page,
      total: data.data.total,
      perPage: data.data.per_page,
    };
  }
  return null;
};

/**
 * نگاشت سفارش از API به UI
 */
const mapOrderFromApi = (o) => {
  console.log("🔄 Mapping order:", o);

  // آیتم‌های سفارش
  const items = (o.items || []).map((item) => ({
    name:
      item.product?.name ||
      item.product_name ||
      item.name ||
      "محصول",
    qty: Number(item.quantity || item.qty || 1),
    price: Number(item.price || item.unit_price || 0),
  }));

  // محاسبه مبلغ کل
  const total =
    Number(
      o.total_amount ?? o.total ?? o.final_amount ?? o.amount ?? 0
    ) || items.reduce((sum, i) => sum + i.qty * i.price, 0);

  // اطلاعات مشتری
  const customer =
    o.user?.name || o.customer_name || o.customer || "—";
  const phone =
    o.user?.phone ||
    o.shipping_phone ||
    o.phone ||
    "—";

  // آدرس
  let address = "—";
  if (typeof o.shipping_address === "string") {
    address = o.shipping_address;
  } else if (o.shipping_address?.address) {
    address = o.shipping_address.address;
  } else if (o.address) {
    if (typeof o.address === "string") address = o.address;
    else if (o.address.address) address = o.address.address;
  }

  return {
    id: o.id,
    orderNumber:
      o.order_number || o.code || `ORD-${o.id}`,
    customer,
    phone,
    date: formatJalaliDate(o.created_at),
    timestamp: formatJalaliDate(o.created_at, true),
    items,
    total,
    status: o.status || "pending",
    payment:
      PAYMENT_LABELS[o.payment_method] ||
      o.payment_method ||
      "—",
    address,
    raw: o,
  };
};

// ============================================
//  Main Component
// ============================================

export default function OrdersList() {
  // ✅ توست سفارشی پروژه (فونت وزیر + تم قهوه‌ای)
  const toast = useToast();

  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    processing: 0,
    revenue: 0,
  });
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [viewing, setViewing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [changingStatus, setChangingStatus] = useState(null);
  const [filterParams, setFilterParams] = useState({
    search: "",
    status: "all",
    page: 1,
  });

  // ────────────────────────────────────────
  //  بارگذاری سفارشات از API
  // ────────────────────────────────────────
  const fetchOrders = async (customParams = {}) => {
    try {
      setLoading(true);

      // ساخت پارامترها - فقط فیلترهایی که مقدار دارند
      const params = {};
      const merged = { ...filterParams, ...customParams };

      if (merged.search && merged.search.trim()) {
        params.search = merged.search.trim();
      }
      if (merged.status && merged.status !== "all") {
        params.status = merged.status;
      }
      if (merged.page && merged.page > 1) {
        params.page = merged.page;
      }

      console.log("📤 Sending request with params:", params);

      const res = await ordersAPI.getAll(params);
      console.log("📦 Orders Full Response:", res);
      console.log("📦 res.data:", res.data);
      console.log("📦 res.data.data:", res.data?.data);
      console.log(
        "📦 Array check - res.data?.data?.data:",
        Array.isArray(res.data?.data?.data)
      );

      // استخراج آرایه
      const rawData = extractArray(res.data);
      console.log("✅ Extracted array length:", rawData.length);
      console.log("✅ First item sample:", rawData);

      const mapped = rawData.map(mapOrderFromApi);
      setOrders(mapped);

      // استخراج pagination
      const pag = extractPagination(res.data);
      setPagination(pag);
      console.log("📄 Pagination:", pag);

      // آمار
      setStats({
        total: pag?.total ?? mapped.length,
        pending: mapped.filter((o) => o.status === "pending").length,
        processing: mapped.filter(
          (o) => o.status === "processing" || o.status === "shipped"
        ).length,
        revenue: mapped
          .filter((o) => o.status !== "cancelled")
          .reduce((s, o) => s + o.total, 0),
      });
    } catch (err) {
      console.error("❌ خطا در دریافت سفارشات:", err);
      console.error("❌ Response data:", err.response?.data);
      console.error("❌ Status:", err.response?.status);

      if (err.response?.status === 401) {
        toast.error("لطفاً دوباره وارد شوید");
      } else if (err.response?.status === 403) {
        toast.error("دسترسی ندارید");
      } else {
        toast.error(
          err.response?.data?.message || "خطا در دریافت لیست سفارشات"
        );
      }
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  // دریافت جزئیات یک سفارش
  const fetchOrderDetails = async (id) => {
    try {
      const res = await ordersAPI.getOne(id);
      console.log("📦 Order Detail Response:", res);
      const raw = res.data?.data || res.data;
      return mapOrderFromApi(raw);
    } catch (err) {
      console.error("❌ خطا در دریافت جزئیات:", err);
      toast.error("خطا در دریافت جزئیات سفارش");
      return null;
    }
  };

  // ────────────────────────────────────────
  //  Effects
  // ────────────────────────────────────────
  useEffect(() => {
    fetchOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // وقتی فیلتر تغییر کرد، دوباره لود کن
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchOrders({ search, status: statusFilter, page: 1 });
    }, 300); // debounce برای جستجو

    return () => clearTimeout(timeoutId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, statusFilter]);

  // ────────────────────────────────────────
  //  Client-side filtering (برای پاسخگویی سریع)
  // ────────────────────────────────────────
  const filtered = useMemo(() => {
    return orders; // فیلتر سمت سرور انجام می‌شود
  }, [orders]);

  // ────────────────────────────────────────
  //  Actions
  // ────────────────────────────────────────
  const handleDelete = async () => {
    if (!deleting) return;
    try {
      await ordersAPI.delete(deleting);
      setOrders((prev) => prev.filter((o) => o.id !== deleting));
      toast.success("سفارش حذف شد");
      setDeleting(null);
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "خطا در حذف سفارش");
    }
  };

  const changeStatus = async (id, newStatus) => {
    try {
      const previousOrders = [...orders];
      setOrders((prev) =>
        prev.map((o) => (o.id === id ? { ...o, status: newStatus } : o))
      );
      setChangingStatus(null);

      await ordersAPI.updateStatus(id, newStatus);
      toast.success("وضعیت سفارش تغییر کرد");
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "خطا در تغییر وضعیت");
      setOrders(orders); // rollback
    }
  };

  const handleView = async (order) => {
    const details = await fetchOrderDetails(order.id);
    if (details) {
      setViewing(details);
    } else {
      setViewing(order);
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
            مدیریت سفارشات
          </h1>
          <p className="text-sm text-zinc-500 font-Vazir-Light mt-1">
            {toFa(stats.total)} سفارش در سیستم
          </p>
        </div>
        <button
          onClick={() => fetchOrders({ page: 1 })}
          disabled={loading}
          className="px-4 h-10 rounded-xl bg-btn text-white font-Vazir-Medium text-sm hover:opacity-90 transition disabled:opacity-50 flex items-center gap-2"
        >
          <MdRefresh className={loading ? "animate-spin" : ""} />
          {loading ? "در حال بارگذاری..." : "بروزرسانی"}
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          icon={<MdShoppingBag />}
          color="btn"
          label="کل سفارشات"
          value={toFa(stats.total)}
        />
        <StatCard
          icon={<MdPendingActions />}
          color="amber"
          label="در انتظار پرداخت"
          value={toFa(stats.pending)}
        />
        <StatCard
          icon={<MdLocalShipping />}
          color="blue"
          label="در حال ارسال"
          value={toFa(stats.processing)}
        />
        <StatCard
          icon={<MdPayments />}
          color="green"
          label="درآمد کل"
          value={formatPrice(stats.revenue)}
          small
        />
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-zinc-200 p-4 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[240px]">
          <MdSearch className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 text-lg" />
          <input
            type="text"
            placeholder="جستجو شماره، نام یا شماره تماس..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-11 pr-10 pl-4 rounded-xl bg-header3 border border-transparent focus:border-btn focus:bg-white outline-none font-Vazir-Medium text-sm transition"
          />
        </div>
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          <FilterChip
            active={statusFilter === "all"}
            onClick={() => setStatusFilter("all")}
            label="همه"
          />
          {STATUSES.map((s) => (
            <FilterChip
              key={s.value}
              active={statusFilter === s.value}
              onClick={() => setStatusFilter(s.value)}
              label={s.label}
            />
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px]">
            <thead className="bg-header3">
              <tr>
                <Th>شماره سفارش</Th>
                <Th>مشتری</Th>
                <Th>تاریخ</Th>
                <Th>محصولات</Th>
                <Th>مبلغ</Th>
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
                      <MdListAlt className="text-2xl" />
                    </div>
                    <p className="text-sm text-zinc-500 font-Vazir-Medium">
                      سفارشی یافت نشد
                    </p>
                    <p className="text-xs text-zinc-400 font-Vazir-Light mt-1">
                      کنسول مرورگر (F12) را برای جزئیات بیشتر بررسی کنید
                    </p>
                  </td>
                </tr>
              ) : (
                filtered.map((o) => {
                  const st = STATUS_MAP[o.status] || STATUS_MAP.pending;
                  const Icon = st.icon;
                  const totalQty = o.items.reduce((s, i) => s + i.qty, 0);
                  return (
                    <tr key={o.id} className="hover:bg-header3/40 transition">
                      <td className="px-4 py-3">
                        <code className="text-xs font-Vazir-Bold text-zinc-700 bg-header3 px-2 py-1 rounded-md">
                          {o.orderNumber}
                        </code>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-Vazir-Bold text-sm text-zinc-800">
                          {o.customer}
                        </p>
                        <p
                          className="text-xs text-zinc-500 font-Vazir-Light"
                          dir="ltr"
                        >
                          {o.phone}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs font-Vazir-Medium text-zinc-600">
                        {o.date}
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-sm font-Vazir-Bold text-zinc-700">
                          {toFa(totalQty)}
                        </span>
                        <span className="text-xs text-zinc-400 font-Vazir-Light mr-1">
                          محصول
                        </span>
                      </td>
                      <td className="px-4 py-3 font-Vazir-Bold text-sm text-zinc-800">
                        {formatPrice(o.total)}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => setChangingStatus(o.id)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-Vazir-Medium hover:opacity-80 transition ${badgeColor(
                            st.color
                          )}`}
                        >
                          <Icon className="text-sm" />
                          {st.label}
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1 justify-end">
                          <IconBtn
                            onClick={() => handleView(o)}
                            color="blue"
                            title="جزئیات"
                          >
                            <MdVisibility />
                          </IconBtn>
                          <IconBtn
                            onClick={() => setDeleting(o.id)}
                            color="red"
                            title="حذف"
                          >
                            <MdDelete />
                          </IconBtn>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination && pagination.lastPage > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-zinc-200">
            <p className="text-xs text-zinc-500 font-Vazir-Light">
              صفحه {toFa(pagination.currentPage)} از {toFa(pagination.lastPage)}
              {" "}- مجموع {toFa(pagination.total)} مورد
            </p>
            <div className="flex gap-1">
              <button
                onClick={() => fetchOrders({ page: pagination.currentPage - 1 })}
                disabled={pagination.currentPage <= 1 || loading}
                className="px-3 h-8 rounded-lg bg-header3 text-zinc-700 text-xs font-Vazir-Medium hover:bg-zinc-200 transition disabled:opacity-50"
              >
                قبلی
              </button>
              <button
                onClick={() => fetchOrders({ page: pagination.currentPage + 1 })}
                disabled={pagination.currentPage >= pagination.lastPage || loading}
                className="px-3 h-8 rounded-lg bg-header3 text-zinc-700 text-xs font-Vazir-Medium hover:bg-zinc-200 transition disabled:opacity-50"
              >
                بعدی
              </button>
            </div>
          </div>
        )}
      </div>

      {/* View Modal */}
      {viewing && (
        <Modal
          onClose={() => setViewing(null)}
          title={`جزئیات سفارش ${viewing.orderNumber}`}
        >
          <p className="text-xs text-zinc-500 font-Vazir-Light mb-5">
            {viewing.timestamp}
          </p>
          <div className="space-y-4">
            <InfoRow icon={<MdPerson />} label="مشتری" value={viewing.customer} />
            <InfoRow
              icon={<MdPhone />}
              label="شماره تماس"
              value={viewing.phone}
              dir="ltr"
            />
            <InfoRow
              icon={<MdCalendarToday />}
              label="تاریخ ثبت"
              value={viewing.timestamp}
            />
            <InfoRow
              icon={<MdPayments />}
              label="روش پرداخت"
              value={viewing.payment}
            />

            {(() => {
              const st = STATUS_MAP[viewing.status] || STATUS_MAP.pending;
              const Icon = st.icon;
              return (
                <div className="flex items-center gap-3">
                  <div
                    className={`size-9 rounded-lg flex items-center justify-center ${badgeColor(
                      st.color
                    )}`}
                  >
                    <Icon />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-zinc-500 font-Vazir-Light">
                      وضعیت
                    </p>
                    <p className="text-sm font-Vazir-Bold text-zinc-800">
                      {st.label}
                    </p>
                  </div>
                </div>
              );
            })()}

            <div className="pt-3 border-t border-zinc-200">
              <p className="text-xs font-Vazir-Bold text-zinc-700 mb-2">آدرس:</p>
              <p className="text-sm text-zinc-600 font-Vazir-Medium bg-header3 p-3 rounded-lg">
                {viewing.address}
              </p>
            </div>

            <div className="pt-3 border-t border-zinc-200">
              <p className="text-xs font-Vazir-Bold text-zinc-700 mb-2">
                محصولات ({toFa(viewing.items.length)}):
              </p>
              {viewing.items.length === 0 ? (
                <p className="text-sm text-zinc-500 font-Vazir-Light bg-header3 p-3 rounded-lg text-center">
                  موردی یافت نشد
                </p>
              ) : (
                <div className="space-y-2">
                  {viewing.items.map((item, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between bg-header3 p-3 rounded-lg"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-Vazir-Bold text-zinc-800 truncate">
                          {item.name}
                        </p>
                        <p className="text-xs text-zinc-500 font-Vazir-Light">
                          {toFa(item.qty)} × {formatPrice(item.price)}
                        </p>
                      </div>
                      <p className="text-sm font-Vazir-Bold text-btn shrink-0 mr-2">
                        {formatPrice(item.qty * item.price)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-zinc-200">
              <p className="text-sm font-Vazir-Bold text-zinc-700">
                مبلغ نهایی:
              </p>
              <p className="text-xl font-Vazir-Bold text-btn">
                {formatPrice(viewing.total)}
              </p>
            </div>
          </div>
        </Modal>
      )}

      {/* Change Status Modal */}
      {changingStatus && (
        <Modal onClose={() => setChangingStatus(null)} title="تغییر وضعیت" small>
          <p className="text-xs text-zinc-500 font-Vazir-Light mb-4">
            سفارش{" "}
            <span className="font-Vazir-Bold text-zinc-700">
              {orders.find((o) => o.id === changingStatus)?.orderNumber ||
                changingStatus}
            </span>
          </p>
          <div className="space-y-2">
            {STATUSES.map((s) => {
              const Icon = s.icon;
              const current = orders.find((o) => o.id === changingStatus)?.status;
              return (
                <button
                  key={s.value}
                  onClick={() => changeStatus(changingStatus, s.value)}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl border-2 transition text-right ${
                    current === s.value
                      ? "border-btn bg-btn/5"
                      : "border-zinc-100 hover:border-zinc-300"
                  }`}
                >
                  <div
                    className={`size-10 rounded-lg flex items-center justify-center ${badgeColor(
                      s.color
                    )}`}
                  >
                    <Icon />
                  </div>
                  <span className="text-sm font-Vazir-Bold text-zinc-800">
                    {s.label}
                  </span>
                </button>
              );
            })}
          </div>
        </Modal>
      )}

      {/* Delete Confirm */}
      {deleting && (
        <Modal onClose={() => setDeleting(null)} title="حذف سفارش" small>
          <div className="text-center">
            <div className="size-14 mx-auto mb-4 rounded-full bg-btn/10 flex items-center justify-center text-btn">
              <MdDelete className="text-2xl" />
            </div>
            <h3 className="text-lg font-Vazir-Bold text-zinc-800 mb-2">
              حذف سفارش
            </h3>
            <p className="text-sm text-zinc-600 font-Vazir-Medium mb-6">
              مطمئنید می‌خواهید سفارش{" "}
              <span className="font-Vazir-Bold text-zinc-800">
                {orders.find((o) => o.id === deleting)?.orderNumber || deleting}
              </span>{" "}
              را حذف کنید؟
            </p>
            <div className="flex gap-2">
              <button
                onClick={handleDelete}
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

function badgeColor(color) {
  const map = {
    amber: "bg-amber-50 text-amber-700",
    blue: "bg-blue-50 text-blue-700",
    purple: "bg-purple-50 text-purple-700",
    green: "bg-green-50 text-green-700",
    red: "bg-red-50 text-red-700",
  };
  return map[color] || "bg-zinc-50 text-zinc-700";
}

function StatCard({ icon, label, value, color = "btn", small }) {
  const colors = {
    btn: "bg-btn/10 text-btn",
    amber: "bg-amber-50 text-amber-600",
    blue: "bg-blue-50 text-blue-600",
    green: "bg-green-50 text-green-600",
  };
  return (
    <div className="bg-white rounded-2xl border border-zinc-200 p-4 flex items-center gap-3">
      <div
        className={`size-12 rounded-xl flex items-center justify-center text-xl ${
          colors[color]
        }`}
      >
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs text-zinc-500 font-Vazir-Light">{label}</p>
        <p
          className={`${
            small ? "text-sm" : "text-xl"
          } font-Vazir-Bold text-zinc-800 truncate`}
        >
          {value}
        </p>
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
      className={`size-9 rounded-lg flex items-center justify-center transition ${
        colors[color]
      }`}
    >
      {children}
    </button>
  );
}

function FilterChip({ active, onClick, label }) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1.5 rounded-lg text-xs font-Vazir-Medium whitespace-nowrap transition ${
        active
          ? "bg-btn text-white"
          : "bg-header3 text-zinc-600 hover:bg-zinc-200"
      }`}
    >
      {label}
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
        <p
          className="text-sm font-Vazir-Bold text-zinc-800 truncate"
          dir={dir}
        >
          {value}
        </p>
      </div>
    </div>
  );
}

function Modal({ children, onClose, title, small }) {
  return (
    <div className="fixed inset-0 z- flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div
        className={`relative bg-white rounded-2xl w-full ${
          small ? "max-w-sm" : "max-w-lg"
        } shadow-2xl max-h-[90vh] overflow-y-auto`}
      >
        <div className="sticky top-0 bg-white px-6 py-4 border-b border-zinc-200 flex items-center justify-between z-10">
          <h3 className="text-lg font-Vazir-Bold text-zinc-800">{title}</h3>
          <button
            onClick={onClose}
            className="size-8 rounded-lg hover:bg-header3 flex items-center justify-center text-zinc-500"
          >
            <MdClose />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}