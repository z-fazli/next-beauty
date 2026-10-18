// app/profile/page.jsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  MdPerson,
  MdPhone,
  MdEmail,
  MdLock,
  MdLogout,
  MdEdit,
  MdCheck,
  MdClose,
  MdAdminPanelSettings,
} from "react-icons/md";
import { useAuth } from "@/context/AuthContext";
import ProtectedRoute from "@/components/auth/ProtectedRoute";

function ProfilePageContent() {
  const router = useRouter();
  const {
    user,
    isAdmin,
    loading,
    updateProfile,
    changePassword,
    logout,
  } = useAuth();

  // ---- State ویرایش اطلاعات ----
  const [editing, setEditing] = useState(false);
  const [editData, setEditData] = useState({ name: "", email: "" });
  const [editLoading, setEditLoading] = useState(false);
  const [editMessage, setEditMessage] = useState({ type: "", text: "" });

  // ---- State تغییر رمز ----
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [pwdData, setPwdData] = useState({
    current_password: "",
    new_password: "",
    new_password_confirmation: "",
  });
  const [pwdLoading, setPwdLoading] = useState(false);
  const [pwdMessage, setPwdMessage] = useState({ type: "", text: "" });

  // مقداردهی اولیه فرم ویرایش
  useEffect(() => {
    if (user) {
      setEditData({
        name: user.name || "",
        email: user.email || "",
      });
    }
  }, [user]);

  // ---- ویرایش پروفایل ----
  const handleEdit = async () => {
    setEditLoading(true);
    setEditMessage({ type: "", text: "" });

    const result = await updateProfile({
      name: editData.name,
      email: editData.email || null,
    });

    setEditLoading(false);

    if (result.success) {
      setEditMessage({ type: "success", text: "پروفایل با موفقیت ویرایش شد" });
      setEditing(false);
      setTimeout(() => setEditMessage({ type: "", text: "" }), 3000);
    } else {
      setEditMessage({ type: "error", text: result.message });
    }
  };

  // ---- تغییر رمز ----
  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwdMessage({ type: "", text: "" });

    if (pwdData.new_password !== pwdData.new_password_confirmation) {
      setPwdMessage({ type: "error", text: "تکرار رمز عبور جدید مطابقت ندارد" });
      return;
    }
    if (pwdData.new_password.length < 6) {
      setPwdMessage({
        type: "error",
        text: "رمز عبور جدید باید حداقل ۶ کاراکتر باشد",
      });
      return;
    }

    setPwdLoading(true);
    const result = await changePassword({
      current_password: pwdData.current_password,
      new_password: pwdData.new_password,
      new_password_confirmation: pwdData.new_password_confirmation,
    });
    setPwdLoading(false);

    if (result.success) {
      setPwdMessage({ type: "success", text: result.message });
      setPwdData({
        current_password: "",
        new_password: "",
        new_password_confirmation: "",
      });
      setTimeout(() => {
        setShowPasswordForm(false);
        setPwdMessage({ type: "", text: "" });
      }, 2000);
    } else {
      setPwdMessage({ type: "error", text: result.message });
    }
  };

  // ---- خروج ----
  const handleLogout = async () => {
    if (!confirm("آیا از خروج مطمئن هستید؟")) return;
    await logout();
    router.push("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-btn border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="mt-4 text-zinc-600 font-Vazir-Medium">
            در حال بارگذاری...
          </p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-zinc-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* هدر پروفایل */}
        <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-header3 flex items-center justify-center">
              <MdPerson className="text-3xl text-btn" />
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="font-Vazir-Bold text-2xl text-zinc-800 truncate">
                {user.name}
              </h1>
              <p className="font-Vazir-Medium text-sm text-zinc-500 mt-1">
                {isAdmin ? "👑 مدیر سیستم" : "کاربر عادی"}
              </p>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 h-11 rounded-xl border border-red-300 text-red-600 font-Vazir-Medium hover:bg-red-50 transition"
            >
              <MdLogout />
              <span className="hidden sm:inline">خروج</span>
            </button>
          </div>

          {isAdmin && (
            <button
              onClick={() => router.push("/admin/dashboard")}
              className="mt-4 w-full h-11 rounded-xl bg-btn text-white font-Vazir-Bold hover:opacity-90 transition flex items-center justify-center gap-2"
            >
              <MdAdminPanelSettings className="text-xl" />
              ورود به پنل مدیریت
            </button>
          )}
        </div>

        {/* پیام ویرایش */}
        {editMessage.text && (
          <div
            className={`mb-4 p-3 rounded-xl text-sm font-Vazir-Medium ${
              editMessage.type === "success"
                ? "bg-green-50 border border-green-200 text-green-700"
                : "bg-red-50 border border-red-200 text-red-600"
            }`}
          >
            {editMessage.text}
          </div>
        )}

        {/* اطلاعات حساب */}
        <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-Vazir-Bold text-lg text-zinc-800">
              اطلاعات حساب
            </h2>
            {!editing ? (
              <button
                onClick={() => {
                  setEditing(true);
                  setEditMessage({ type: "", text: "" });
                }}
                className="flex items-center gap-2 text-btn font-Vazir-Medium text-sm hover:underline"
              >
                <MdEdit />
                ویرایش
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={handleEdit}
                  disabled={editLoading}
                  className="flex items-center gap-1 px-3 h-9 rounded-lg bg-btn text-white text-sm font-Vazir-Medium disabled:opacity-50"
                >
                  <MdCheck />
                  {editLoading ? "..." : "ذخیره"}
                </button>
                <button
                  onClick={() => {
                    setEditing(false);
                    setEditData({
                      name: user.name || "",
                      email: user.email || "",
                    });
                    setEditMessage({ type: "", text: "" });
                  }}
                  className="flex items-center gap-1 px-3 h-9 rounded-lg border border-zinc-300 text-zinc-600 text-sm font-Vazir-Medium"
                >
                  <MdClose />
                  انصراف
                </button>
              </div>
            )}
          </div>

          {/* Name */}
          <div className="mb-5">
            <label className="flex items-center gap-2 mb-2 text-sm font-Vazir-Medium text-zinc-600">
              <MdPerson className="text-zinc-400" />
              نام و نام خانوادگی
            </label>
            {editing ? (
              <input
                type="text"
                value={editData.name}
                onChange={(e) =>
                  setEditData({ ...editData, name: e.target.value })
                }
                className="w-full h-12 rounded-xl border border-btnLink1 px-4 outline-none focus:border-btn focus:ring-2 focus:ring-btn/20 transition font-Vazir-Medium"
              />
            ) : (
              <p className="font-Vazir-Medium text-zinc-800">{user.name}</p>
            )}
          </div>

          {/* Phone */}
          <div className="mb-5">
            <label className="flex items-center gap-2 mb-2 text-sm font-Vazir-Medium text-zinc-600">
              <MdPhone className="text-zinc-400" />
              شماره تلفن
            </label>
            <p className="font-Vazir-Medium text-zinc-800" dir="ltr">
              {user.phone}
            </p>
            <p className="text-xs text-zinc-400 mt-1 font-Vazir-Light">
              شماره تلفن قابل تغییر نیست
            </p>
          </div>

          {/* Email */}
          <div>
            <label className="flex items-center gap-2 mb-2 text-sm font-Vazir-Medium text-zinc-600">
              <MdEmail className="text-zinc-400" />
              ایمیل
            </label>
            {editing ? (
              <input
                type="email"
                value={editData.email}
                onChange={(e) =>
                  setEditData({ ...editData, email: e.target.value })
                }
                placeholder="example@email.com"
                dir="ltr"
                className="w-full h-12 rounded-xl border border-btnLink1 px-4 outline-none focus:border-btn focus:ring-2 focus:ring-btn/20 transition font-Vazir-Medium"
              />
            ) : (
              <p className="font-Vazir-Medium text-zinc-800" dir="ltr">
                {user.email || (
                  <span className="text-zinc-400">ثبت نشده</span>
                )}
              </p>
            )}
          </div>
        </div>

        {/* تغییر رمز عبور */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <MdLock className="text-zinc-500" />
              <h2 className="font-Vazir-Bold text-lg text-zinc-800">
                رمز عبور
              </h2>
            </div>
            {!showPasswordForm && (
              <button
                onClick={() => {
                  setShowPasswordForm(true);
                  setPwdMessage({ type: "", text: "" });
                }}
                className="text-btn font-Vazir-Medium text-sm hover:underline"
              >
                تغییر رمز عبور
              </button>
            )}
          </div>

          {showPasswordForm ? (
            <form onSubmit={handleChangePassword}>
              {pwdMessage.text && (
                <div
                  className={`mb-4 p-3 rounded-xl text-sm font-Vazir-Medium ${
                    pwdMessage.type === "success"
                      ? "bg-green-50 border border-green-200 text-green-700"
                      : "bg-red-50 border border-red-200 text-red-600"
                  }`}
                >
                  {pwdMessage.text}
                </div>
              )}

              <div className="mb-4">
                <label className="block mb-2 text-sm font-Vazir-Medium text-zinc-700">
                  رمز عبور فعلی
                </label>
                <input
                  type="password"
                  value={pwdData.current_password}
                  onChange={(e) =>
                    setPwdData({ ...pwdData, current_password: e.target.value })
                  }
                  className="w-full h-12 rounded-xl border border-btnLink1 px-4 outline-none focus:border-btn focus:ring-2 focus:ring-btn/20 transition font-Vazir-Medium"
                  autoComplete="current-password"
                />
              </div>

              <div className="mb-4">
                <label className="block mb-2 text-sm font-Vazir-Medium text-zinc-700">
                  رمز عبور جدید
                </label>
                <input
                  type="password"
                  value={pwdData.new_password}
                  onChange={(e) =>
                    setPwdData({ ...pwdData, new_password: e.target.value })
                  }
                  placeholder="حداقل ۶ کاراکتر"
                  className="w-full h-12 rounded-xl border border-btnLink1 px-4 outline-none focus:border-btn focus:ring-2 focus:ring-btn/20 transition font-Vazir-Medium"
                  autoComplete="new-password"
                />
              </div>

              <div className="mb-6">
                <label className="block mb-2 text-sm font-Vazir-Medium text-zinc-700">
                  تکرار رمز عبور جدید
                </label>
                <input
                  type="password"
                  value={pwdData.new_password_confirmation}
                  onChange={(e) =>
                    setPwdData({
                      ...pwdData,
                      new_password_confirmation: e.target.value,
                    })
                  }
                  className="w-full h-12 rounded-xl border border-btnLink1 px-4 outline-none focus:border-btn focus:ring-2 focus:ring-btn/20 transition font-Vazir-Medium"
                  autoComplete="new-password"
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={pwdLoading}
                  className="flex-1 h-11 rounded-xl bg-btn text-white font-Vazir-Bold hover:opacity-90 transition disabled:opacity-50"
                >
                  {pwdLoading ? "در حال تغییر..." : "تغییر رمز عبور"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowPasswordForm(false);
                    setPwdData({
                      current_password: "",
                      new_password: "",
                      new_password_confirmation: "",
                    });
                    setPwdMessage({ type: "", text: "" });
                  }}
                  className="px-6 h-11 rounded-xl border border-zinc-300 text-zinc-600 font-Vazir-Medium hover:bg-zinc-50 transition"
                >
                  انصراف
                </button>
              </div>
            </form>
          ) : (
            <p className="text-sm text-zinc-500 font-Vazir-Medium">
              برای تغییر رمز عبور روی دکمه بالا کلیک کنید
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <ProtectedRoute>
      <ProfilePageContent />
    </ProtectedRoute>
  );
}