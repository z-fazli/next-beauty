// components/admin/blog/BlogList.jsx
"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  MdAdd,
  MdSearch,
  MdEdit,
  MdDelete,
  MdClose,
  MdArticle,
  MdVisibility,
  MdComment,
  MdCalendarToday,
  MdOpenInNew,
} from "react-icons/md";

import almondoil from "@/public/images/almondoil.jpg";
import arganoil from "@/public/images/arganoil.jpg";
import cleanergel from "@/public/images/cleanergel.jpg";
import handcream from "@/public/images/handcream.jpg";

import AdminPageHeader from "@/components/admin/AdminPageHeader";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import SingleBlog from "@/components/SingleBlog";

const toFa = (n) => Number(n).toLocaleString("fa-IR");

const initialBlogs = [
  {
    id: 1,
    slug: "almond-oil",
    title: "افزایش لطافت پوست دست با استفاده از روغن بادام",
    excerpt: "روغن بادام یکی از بهترین روغن‌های طبیعی برای مرطوب کردن پوست است.",
    caption: "ارسال توسط ادمین - ۱۲ بهمن ۱۴۰۴",
    author: "ادمین",
    image: almondoil,
    subtitle1: "طرز استفاده از روغن بادام",
    subtitle2: "تفاوت بین انواع روغن بادام موجود در بازار",
    description1:
      "روغن بادام یکی از بهترین روغن‌های طبیعی برای مرطوب کردن پوست است. این روغن سرشار از ویتامین E و اسیدهای چرب مفید است که به تغذیه پوست کمک می‌کند...",
    description2:
      "دو نوع اصلی روغن بادام در بازار وجود دارد: روغن بادام شیرین و روغن بادام تلخ. هر کدام کاربردهای متفاوتی دارند...",
    date: "۱۲ بهمن ۱۴۰۴",
    timestamp: "۱۴۰۴/۱۱/۱۲",
    comments: 1,
    status: "published",
    link: "/blog/almond-oil",
  },
  {
    id: 2,
    slug: "cleanser-gel",
    title: "راهنمای کامل پاک کردن آرایش بدون آسیب به پوست",
    excerpt: "پاک کردن صحیح آرایش اولین و مهم‌ترین قدم برای داشتن پوستی سالم است.",
    caption: "ارسال توسط کاربر - ۱۸ آبان ۱۴۰۴",
    author: "ادمین",
    image: cleanergel,
    subtitle1: "روش استفاده صحیح از پاک کننده",
    subtitle2: "چرا پاکسازی پوست مهم است",
    description1:
      "پاک کردن صحیح آرایش اولین و مهم‌ترین قدم برای داشتن پوستی سالم است. استفاده از پاک کننده مناسب با نوع پوست شما...",
    description2:
      "پاکسازی منظم پوست به جلوگیری از جوش، لک و پیری زودرس کمک می‌کند. بهتر است روزی دو بار پوست خود را پاکسازی کنید...",
    date: "۱۸ آبان ۱۴۰۴",
    timestamp: "۱۴۰۴/۰۸/۱۸",
    comments: 0,
    status: "published",
    link: "/blog/cleanser-gel",
  },
  {
    id: 3,
    slug: "argan-oil",
    title: "مزایای استفاده از روغن آرگان برای تقویت مو",
    excerpt: "روغن آرگان که به طلای مایع معروف است، سرشار از ویتامین E است.",
    caption: "ارسال توسط ادمین - ۱۰ شهریور ۱۴۰۴",
    author: "ادمین",
    image: arganoil,
    subtitle1: "خواص روغن آرگان برای مو",
    subtitle2: "نحوه استفاده صحیح",
    description1:
      "روغن آرگان که به طلای مایع معروف است، سرشار از ویتامین E و اسیدهای چرب ضروری است که به تقویت و درخشان شدن مو کمک می‌کند...",
    description2:
      "برای بهترین نتیجه، روغن آرگان را روی موهای مرطوب بمالید و به آرامی ماساژ دهید. این کار به جذب بهتر مواد مغذی کمک می‌کند...",
    date: "۱۰ شهریور ۱۴۰۴",
    timestamp: "۱۴۰۴/۰۶/۱۰",
    comments: 0,
    status: "draft",
    link: "/blog/argan-oil",
  },
  {
    id: 4,
    slug: "hand-cream",
    title: "نکات مراقبت از پوست دست",
    excerpt: "نکات مهم برای مراقبت روزانه از پوست دست در فصول مختلف.",
    caption: "ارسال توسط ادمین - ۱۲ خرداد ۱۴۰۴",
    author: "ادمین",
    image: handcream,
    subtitle1: "مراقبت روزانه از دست‌ها",
    subtitle2: "نکات مهم برای پوست دست",
    description1:
      "مراقبت از پوست دست یکی از مهم‌ترین کارهایی است که باید به صورت روزانه انجام دهید. استفاده از کرم مرطوب‌کننده...",
    description2:
      "برای محافظت بیشتر، در فصل سرما حتماً از دستکش استفاده کنید و قبل از خواب یک لایه کرم غلیظ روی دست‌ها بمالید...",
    date: "۱۲ خرداد ۱۴۰۴",
    timestamp: "۱۴۰۴/۰۳/۱۲",
    comments: 1,
    status: "published",
    link: "/blog/hand-cream",
  },
];

export default function BlogList() {
  const [blogs, setBlogs] = useState(initialBlogs);
  const [search, setSearch] = useState("");
  const [previewing, setPreviewing] = useState(null);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const stats = useMemo(
    () => ({
      total: blogs.length,
      published: blogs.filter((b) => b.status === "published").length,
      draft: blogs.filter((b) => b.status === "draft").length,
      totalComments: blogs.reduce((s, b) => s + b.comments, 0),
    }),
    [blogs]
  );

  const filtered = useMemo(() => {
    if (!search.trim()) return blogs;
    const q = search.trim();
    return blogs.filter(
      (b) => b.title.includes(q) || b.author.includes(q) || b.slug.includes(q)
    );
  }, [blogs, search]);

  const handleDelete = () => {
    setBlogs((p) => p.filter((b) => b.id !== deleting));
    setDeleting(null);
  };

  const toggleStatus = (id) =>
    setBlogs((p) =>
      p.map((b) =>
        b.id === id
          ? { ...b, status: b.status === "published" ? "draft" : "published" }
          : b
      )
    );

  const saveEdit = () => {
    setBlogs((p) => p.map((b) => (b.id === editing.id ? editing : b)));
    setEditing(null);
  };

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="مدیریت مقالات"
        description={`${toFa(blogs.length)} مقاله در سیستم`}
        actionLabel="افزودن مقاله"
        actionIcon={<MdAdd className="text-xl" />}
        onAction={() => alert("به‌زودی به ویرایشگر متصل می‌شود")}
      />

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard icon={<MdArticle />} color="btn" label="کل مقالات" value={toFa(stats.total)} />
        <StatCard icon={<MdVisibility />} color="green" label="منتشر شده" value={toFa(stats.published)} />
        <StatCard icon={<MdEdit />} color="amber" label="پیش‌نویس" value={toFa(stats.draft)} />
        <StatCard icon={<MdComment />} color="blue" label="کل نظرات" value={toFa(stats.totalComments)} />
      </div>

      {/* Search */}
      <div className="bg-white rounded-2xl border border-zinc-200 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <MdSearch className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 text-lg" />
          <input
            type="text"
            placeholder="جستجو در مقالات..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-11 pr-10 pl-4 rounded-xl bg-header3 border border-transparent focus:border-btn focus:bg-white outline-none font-Vazir-Medium text-sm transition"
          />
        </div>
        <p className="text-xs text-zinc-500 font-Vazir-Medium">
          نمایش {toFa(filtered.length)} از {toFa(blogs.length)} مقاله
        </p>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((blog) => (
          <article
            key={blog.id}
            className="bg-white rounded-2xl border border-zinc-200 overflow-hidden hover:shadow-lg transition group"
          >
            <div className="relative aspect-[16/9] overflow-hidden">
              <Image
                src={blog.image}
                alt={blog.title}
                fill
                className="object-cover group-hover:scale-105 transition duration-500"
              />
              <div className="absolute top-3 right-3">
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-Vazir-Bold backdrop-blur ${
                    blog.status === "published" ? "bg-green-500/90 text-white" : "bg-amber-500/90 text-white"
                  }`}
                >
                  {blog.status === "published" ? "منتشر شده" : "پیش‌نویس"}
                </span>
              </div>
            </div>

            <div className="p-4 space-y-3">
              <h3 className="font-Vazir-Bold text-base text-zinc-800 line-clamp-2 min-h-[3rem]">
                {blog.title}
              </h3>
              <p className="text-xs text-zinc-600 font-Vazir-Medium line-clamp-2 min-h-[2.5rem]">
                {blog.excerpt}
              </p>

              <div className="flex items-center justify-between text-xs text-zinc-500 font-Vazir-Light pt-2 border-t border-zinc-100">
                <div className="flex items-center gap-1">
                  <MdCalendarToday className="text-sm" />
                  {blog.date}
                </div>
                <div className="flex items-center gap-1">
                  <MdComment className="text-sm" />
                  {toFa(blog.comments)} نظر
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setPreviewing(blog)}
                  className="flex-1 h-9 rounded-lg bg-header3 text-zinc-700 font-Vazir-Bold text-xs hover:bg-zinc-200 transition flex items-center justify-center gap-1"
                >
                  <MdVisibility />
                  پیش‌نمایش
                </button>
                <IconBtn onClick={() => setEditing({ ...blog })} color="amber" title="ویرایش">
                  <MdEdit />
                </IconBtn>
                <IconBtn onClick={() => setDeleting(blog.id)} color="red" title="حذف">
                  <MdDelete />
                </IconBtn>
              </div>
            </div>
          </article>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="bg-white rounded-2xl border border-zinc-200 p-12 text-center">
          <div className="size-14 mx-auto mb-3 rounded-full bg-header3 flex items-center justify-center text-zinc-400">
            <MdSearch className="text-2xl" />
          </div>
          <p className="text-sm text-zinc-500 font-Vazir-Medium">مقاله‌ای یافت نشد</p>
        </div>
      )}

      {/* ⭐ Preview Modal با SingleBlog ⭐ */}
      {previewing && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-0 md:p-4">
          <div className="relative bg-white w-full max-w-4xl max-h-screen md:max-h-[90vh] rounded-none md:rounded-2xl overflow-y-auto shadow-2xl">
            <div className="sticky top-0 z-20 bg-white/95 backdrop-blur px-4 py-3 border-b border-zinc-200 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-xs font-Vazir-Bold text-zinc-700 bg-header3 px-3 py-1 rounded-lg">
                  پیش‌نمایش
                </span>
                <Link
                  href={previewing.link}
                  target="_blank"
                  className="text-xs font-Vazir-Medium text-btn hover:underline flex items-center gap-1"
                >
                  <MdOpenInNew />
                  نسخه اصلی
                </Link>
              </div>
              <button
                onClick={() => setPreviewing(null)}
                className="size-9 rounded-lg hover:bg-header3 flex items-center justify-center text-zinc-600"
              >
                <MdClose />
              </button>
            </div>

            <SingleBlog
              title={previewing.title}
              caption={previewing.caption}
              image={previewing.image}
              subtitle1={previewing.subtitle1}
              subtitle2={previewing.subtitle2}
              description1={previewing.description1}
              description2={previewing.description2}
            />
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editing && (
        <Modal onClose={() => setEditing(null)} title="ویرایش مقاله">
          <div className="space-y-4">
            <Field label="عنوان مقاله">
              <input
                type="text"
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                className="input"
              />
            </Field>
            <Field label="نامک (slug)">
              <input
                type="text"
                value={editing.slug}
                onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                dir="ltr"
                className="input font-Vazir-Medium"
              />
            </Field>
            <Field label="چکیده">
              <textarea
                value={editing.excerpt}
                onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })}
                rows={3}
                className="input py-2 h-auto min-h-[80px] resize-none"
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="تاریخ">
                <input
                  type="text"
                  value={editing.date}
                  onChange={(e) => setEditing({ ...editing, date: e.target.value })}
                  className="input"
                  placeholder="۱۲ بهمن ۱۴۰۴"
                />
              </Field>
              <Field label="وضعیت">
                <select
                  value={editing.status}
                  onChange={(e) => setEditing({ ...editing, status: e.target.value })}
                  className="input"
                >
                  <option value="published">منتشر شده</option>
                  <option value="draft">پیش‌نویس</option>
                </select>
              </Field>
            </div>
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
      <ConfirmDialog
        isOpen={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        title="حذف مقاله"
        message={
          <>
            مطمئنید می‌خواهید مقاله{" "}
            <span className="font-Vazir-Bold text-zinc-800">
              {blogs.find((b) => b.id === deleting)?.title}
            </span>{" "}
            را حذف کنید؟
          </>
        }
        confirmText="حذف مقاله"
      />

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

// ===== Helpers =====
function StatCard({ icon, label, value, color = "btn" }) {
  const colors = {
    btn: "bg-btn/10 text-btn",
    green: "bg-green-50 text-green-600",
    amber: "bg-amber-50 text-amber-600",
    blue: "bg-blue-50 text-blue-600",
  };
  return (
    <div className="bg-white rounded-2xl border border-zinc-200 p-4 flex items-center gap-3">
      <div className={`size-12 rounded-xl flex items-center justify-center text-xl ${colors[color]}`}>{icon}</div>
      <div>
        <p className="text-xs text-zinc-500 font-Vazir-Light">{label}</p>
        <p className="text-xl font-Vazir-Bold text-zinc-800">{value}</p>
      </div>
    </div>
  );
}

function IconBtn({ children, onClick, color = "blue", title }) {
  const colors = {
    blue: "hover:bg-blue-50 text-zinc-500 hover:text-blue-600",
    amber: "hover:bg-amber-50 text-zinc-500 hover:text-amber-600",
    red: "hover:bg-red-50 text-zinc-500 hover:text-red-600",
  };
  return (
    <button onClick={onClick} title={title} className={`size-9 rounded-lg flex items-center justify-center transition ${colors[color]}`}>
      {children}
    </button>
  );
}
// ادامه از خط قطع شده در components/admin/blog/BlogList.jsx

function Field({ label, children }) {
  return (
    <div>
      <label className="block text-xs font-Vazir-Bold text-zinc-700 mb-1.5">{label}</label>
      {children}
    </div>
  );
}

function Modal({ children, onClose, title, small }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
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