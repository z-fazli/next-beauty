// components/admin/CommentsList.jsx
"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  MdRefresh,
  MdDelete,
  MdCheckCircle,
  MdCancel,
  MdSearch,
  MdComment,
} from "react-icons/md";

const API_URL = "http://localhost:8000/api";

export default function CommentsList() {
  const { token } = useAuth(); // ✅ توکن مستقیم از context

  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);

  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const [deleteTarget, setDeleteTarget] = useState(null);

  // ✅ هدرهای مشترک — توکن از context
  const getHeaders = () => ({
    Accept: "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  });

  // ─── دریافت لیست ───
  const fetchComments = useCallback(async () => {
    if (!token) {
      setError("توکن معتبر نیست. لطفاً دوباره لاگین کنید.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      let url = `${API_URL}/admin/comments?page=${currentPage}`;
      if (filter !== "all") {
        url += `&is_approved=${filter === "approved" ? "true" : "false"}`;
      }

      const res = await fetch(url, { headers: getHeaders() });
      const json = await res.json();

      if (res.ok) {
        setComments(json.data || []);
        setLastPage(json.last_page || 1);
      } else if (res.status === 401) {
        setError("توکن منقضی شده. لطفاً دوباره لاگین کنید.");
      } else {
        setError(json.message || "خطا در دریافت نظرات.");
      }
    } catch (err) {
      console.error(err);
      setError("خطا در ارتباط با سرور.");
    } finally {
      setLoading(false);
    }
  }, [currentPage, filter, token]);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  // ─── تایید / رد ───
  const toggleApproval = async (comment) => {
    try {
      const res = await fetch(`${API_URL}/admin/comments/${comment.id}`, {
        method: "PATCH",
        headers: { ...getHeaders(), "Content-Type": "application/json" },
        body: JSON.stringify({ is_approved: !comment.is_approved }),
      });
      const json = await res.json();
      if (res.ok) {
        setComments((prev) =>
          prev.map((c) =>
            c.id === comment.id ? { ...c, is_approved: !c.is_approved } : c
          )
        );
      } else {
        alert(json.message || "خطا در به‌روزرسانی.");
      }
    } catch (err) {
      alert("خطا در ارتباط با سرور.");
    }
  };

  // ─── حذف ───
  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      const res = await fetch(`${API_URL}/admin/comments/${deleteTarget.id}`, {
        method: "DELETE",
        headers: getHeaders(),
      });
      if (res.ok) {
        setComments((prev) => prev.filter((c) => c.id !== deleteTarget.id));
      } else {
        const json = await res.json();
        alert(json.message || "خطا در حذف.");
      }
    } catch (err) {
      alert("خطا در ارتباط با سرور.");
    } finally {
      setDeleteTarget(null);
    }
  };

  // ─── فیلتر محلی ───
  const filteredComments = comments.filter((c) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      c.name?.toLowerCase().includes(q) ||
      c.email?.toLowerCase().includes(q) ||
      c.comment?.toLowerCase().includes(q) ||
      c.blog_slug?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* هدر */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-xl bg-btn flex items-center justify-center text-white">
            <MdComment className="text-xl" />
          </div>
          <div>
            <h1 className="text-xl font-Vazir-Bold text-zinc-800">
              نظرات کاربران
            </h1>
            <p className="text-xs text-zinc-500 font-Vazir-Medium">
              مدیریت نظرات ثبت‌شده در مقالات
            </p>
          </div>
        </div>

        <button
          onClick={fetchComments}
          className="flex items-center gap-2 px-4 py-2 bg-btn text-white rounded-xl font-Vazir-Medium text-sm hover:opacity-90 transition"
        >
          <MdRefresh className={`text-lg ${loading ? "animate-spin" : ""}`} />
          <span>بازخوانی</span>
        </button>
      </div>

      {/* فیلترها */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <MdSearch className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جستجو در نام، ایمیل، نظر یا اسلاگ..."
            className="w-full pr-10 pl-4 py-2.5 border border-zinc-200 rounded-xl font-Vazir-Medium text-sm focus:outline-none focus:ring-2 focus:ring-btn/30"
          />
        </div>

        <div className="flex gap-2">
          {[
            { value: "all", label: "همه" },
            { value: "approved", label: "تاییدشده" },
            { value: "pending", label: "در انتظار" },
          ].map((f) => (
            <button
              key={f.value}
              onClick={() => {
                setFilter(f.value);
                setCurrentPage(1);
              }}
              className={`px-4 py-2 rounded-xl font-Vazir-Medium text-sm transition ${
                filter === f.value
                  ? "bg-btn text-white"
                  : "bg-white border border-zinc-200 text-zinc-600 hover:bg-zinc-50"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* خطا */}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 font-Vazir-Medium text-sm">
          {error}
        </div>
      )}

      {/* محتوا */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <MdRefresh className="text-4xl animate-spin text-btn" />
        </div>
      ) : filteredComments.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-zinc-400">
          <MdComment className="text-5xl mb-3" />
          <p className="font-Vazir-Medium">نظری یافت نشد.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-zinc-200">
          <table className="w-full text-sm font-Vazir-Medium">
            <thead>
              <tr className="bg-header3 text-zinc-700">
                <th className="p-3 text-right">#</th>
                <th className="p-3 text-right">نام</th>
                <th className="p-3 text-right">ایمیل</th>
                <th className="p-3 text-right">مقاله</th>
                <th className="p-3 text-right">نظر</th>
                <th className="p-3 text-right">وضعیت</th>
                <th className="p-3 text-right">تاریخ</th>
                <th className="p-3 text-right">عملیات</th>
              </tr>
            </thead>
            <tbody>
              {filteredComments.map((c, idx) => (
                <tr
                  key={c.id}
                  className="border-t border-zinc-100 hover:bg-zinc-50 transition"
                >
                  <td className="p-3 text-zinc-500">
                    {(currentPage - 1) * 15 + idx + 1}
                  </td>
                  <td className="p-3 font-Vazir-Bold text-zinc-800">{c.name}</td>
                  <td className="p-3 text-zinc-600" dir="ltr">{c.email}</td>
                  <td className="p-3">
                    <span className="bg-btnLink1/30 text-btn px-2 py-0.5 rounded text-xs">
                      {c.blog_slug}
                    </span>
                  </td>
                  <td className="p-3 max-w-[250px]">
                    <p className="text-zinc-700 line-clamp-2 leading-5">{c.comment}</p>
                  </td>
                  <td className="p-3">
                    {c.is_approved ? (
                      <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs">
                        <MdCheckCircle className="text-sm" /> تاییدشده
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs">
                        <MdCancel className="text-sm" /> در انتظار
                      </span>
                    )}
                  </td>
                  <td className="p-3 text-zinc-500 text-xs whitespace-nowrap">
                    {new Date(c.created_at).toLocaleDateString("fa-IR")}
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => toggleApproval(c)}
                        title={c.is_approved ? "رد کردن" : "تایید کردن"}
                        className={`p-2 rounded-lg transition ${
                          c.is_approved
                            ? "text-yellow-600 hover:bg-yellow-50"
                            : "text-green-600 hover:bg-green-50"
                        }`}
                      >
                        {c.is_approved ? (
                          <MdCancel className="text-lg" />
                        ) : (
                          <MdCheckCircle className="text-lg" />
                        )}
                      </button>
                      <button
                        onClick={() => setDeleteTarget(c)}
                        title="حذف"
                        className="p-2 rounded-lg text-btn hover:bg-red-50 transition"
                      >
                        <MdDelete className="text-lg" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* صفحه‌بندی */}
      {lastPage > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="px-4 py-2 rounded-xl border border-zinc-200 font-Vazir-Medium text-sm disabled:opacity-40 hover:bg-zinc-50 transition"
          >
            قبلی
          </button>
          <span className="px-3 py-2 font-Vazir-Medium text-sm text-zinc-600">
            صفحه {currentPage} از {lastPage}
          </span>
          <button
            onClick={() => setCurrentPage((p) => Math.min(lastPage, p + 1))}
            disabled={currentPage === lastPage}
            className="px-4 py-2 rounded-xl border border-zinc-200 font-Vazir-Medium text-sm disabled:opacity-40 hover:bg-zinc-50 transition"
          >
            بعدی
          </button>
        </div>
      )}

      {/* مودال حذف */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm mx-4 shadow-2xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="size-10 rounded-full bg-red-100 flex items-center justify-center">
                <MdDelete className="text-btn text-xl" />
              </div>
              <h3 className="font-Vazir-Bold text-zinc-800">حذف نظر</h3>
            </div>
            <p className="text-sm text-zinc-600 font-Vazir-Medium mb-6">
              آیا از حذف نظر{" "}
              <span className="font-Vazir-Bold text-zinc-800">
                {deleteTarget.name}
              </span>{" "}
              مطمئن هستید؟
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl border border-zinc-200 font-Vazir-Medium text-sm text-zinc-600 hover:bg-zinc-50 transition"
              >
                انصراف
              </button>
              <button
                onClick={confirmDelete}
                className="px-4 py-2 rounded-xl bg-header text-white font-Vazir-Medium text-sm hover:bg-btn transition"
              >
                بله، حذف شود
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}