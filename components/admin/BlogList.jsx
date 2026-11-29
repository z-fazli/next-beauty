// components/admin/blog/BlogList.jsx
"use client";

import { useState, useMemo, useEffect } from "react";
import Image from "next/image";
import { useToast } from "@/context/ToastContext";
import { adminBlogsAPI, getImageUrl } from "@/lib/api";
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
    excerpt:
      "روغن بادام یکی از بهترین روغن‌های طبیعی برای مرطوب کردن پوست است.",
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
    excerpt:
      "پاک کردن صحیح آرایش اولین و مهم‌ترین قدم برای داشتن پوستی سالم است.",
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
  const toast = useToast();
  const [blogs, setBlogs] = useState(initialBlogs);
  const [search, setSearch] = useState("");
  const [previewing, setPreviewing] = useState(null);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [creating, setCreating] = useState(false);
  const [editImageFile, setEditImageFile] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const [newBlog, setNewBlog] = useState({
    title: "",
    slug: "",
    image: "",
    caption: "",
    excerpt: "",
    subtitle1: "",
    description1: "",
    subtitle2: "",
    description2: "",
    is_published: true,
  });

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  useEffect(() => {
    if (!imageFile) {
      setImagePreview(null);
      return;
    }

    const objectUrl = URL.createObjectURL(imageFile);
    setImagePreview(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [imageFile]);

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const response = await adminBlogsAPI.getAll();

        const blogImages = {
          "almond-oil": almondoil,
          "argan-oil": arganoil,
          "cleanser-gel": cleanergel,
          "hand-cream": handcream,
        };

        const apiBlogs = response.data.data.data;

        const formattedBlogs = apiBlogs.map((blog) => {
          const date = blog.created_at
            ? new Date(blog.created_at).toLocaleDateString("fa-IR")
            : "";

          return {
            ...blog,
            author: "ادمین",
            image: blogImages[blog.slug] || blog.image || almondoil,
            date,
            timestamp: date,
            comments: blog.comments_count || 0,
            status: blog.is_published ? "published" : "draft",
            link: `/blog/${blog.slug}`,
          };
        });

        setBlogs(formattedBlogs);

        console.log("Blogs loaded successfully:", formattedBlogs);
      } catch (error) {
        console.error(
          "Error fetching admin blogs:",
          error.response?.data || error.message,
        );
      }
    };

    fetchBlogs();
  }, []);

  const stats = useMemo(
    () => ({
      total: blogs.length,
      published: blogs.filter((b) => b.status === "published").length,
      draft: blogs.filter((b) => b.status === "draft").length,
      totalComments: blogs.reduce((s, b) => s + b.comments, 0),
    }),
    [blogs],
  );

  const filtered = useMemo(() => {
    if (!search.trim()) return blogs;
    const q = search.trim();
    return blogs.filter(
      (b) => b.title.includes(q) || b.author.includes(q) || b.slug.includes(q),
    );
  }, [blogs, search]);

  const handleDelete = async () => {
    try {
      await adminBlogsAPI.delete(deleting);

      setBlogs((prev) => prev.filter((blog) => blog.id !== deleting));
      setDeleting(null);

      toast.success("مقاله با موفقیت حذف شد.");
    } catch (error) {
      console.error("Error deleting blog:", error);
      toast.error("حذف مقاله انجام نشد. لطفاً دوباره تلاش کن.");
    }
  };
  const handleCreate = async () => {
    // بررسی فیلدهای ضروری
    if (!newBlog.title.trim()) {
      toast.warning("لطفاً عنوان مقاله را وارد کن.");
      return;
    }

    if (!newBlog.slug.trim()) {
      toast.warning("لطفاً تیتر مقاله را وارد کن.");
      return;
    }

    if (!newBlog.excerpt.trim()) {
      toast.warning("لطفاً چکیده مقاله را وارد کن.");
      return;
    }

    try {
      setIsSaving(true);

      const response = await adminBlogsAPI.create({
        ...newBlog,
        title: newBlog.title.trim(),
        slug: newBlog.slug.trim(),
        excerpt: newBlog.excerpt.trim(),
        image: imageFile,
      });

      const createdBlog = response.data.data;

      const date = createdBlog.created_at
        ? new Date(createdBlog.created_at).toLocaleDateString("fa-IR")
        : "";

      const formattedBlog = {
        ...createdBlog,
        author: "ادمین",
        image: createdBlog.image || newBlog.image,
        date,
        timestamp: date,
        comments: createdBlog.comments_count || 0,
        status: createdBlog.is_published ? "published" : "draft",
        link: `/blog/${createdBlog.slug}`,
      };

      setBlogs((prev) => [formattedBlog, ...prev]);

      setNewBlog({
        title: "",
        slug: "",
        image: "/images/almondoil.jpg",
        caption: "",
        excerpt: "",
        subtitle1: "",
        description1: "",
        subtitle2: "",
        description2: "",
        is_published: true,
      });

      setImageFile(null);
      setCreating(false);

      toast.success("مقاله با موفقیت ذخیره شد.");
    } catch (error) {
      console.error(
        "Error creating blog:",
        error.response?.data || error.message,
      );

      toast.error(
        error.response?.data?.message || "ذخیره مقاله با خطا مواجه شد.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const toggleStatus = async (id) => {
    try {
      const response = await adminBlogsAPI.togglePublished(id);

      const updatedBlog = response.data.data;

      setBlogs((prev) =>
        prev.map((blog) =>
          blog.id === id
            ? {
                ...blog,
                is_published: updatedBlog.is_published,
                status: updatedBlog.is_published ? "published" : "draft",
              }
            : blog,
        ),
      );
      toast.success(
        updatedBlog.is_published
          ? "مقاله با موفقیت منتشر شد."
          : "مقاله به پیش‌نویس تغییر کرد.",
      );
    } catch (error) {
      console.error("Error changing blog status:", error);
      toast.error("تغییر وضعیت انتشار مقاله انجام نشد.");
    }
  };

  const saveEdit = async () => {
    try {
      const updateData = {
        ...editing,
        is_published: editing.status === "published",
      };

      // حذف فیلدهای مخصوص رابط کاربری
      delete updateData.status;
      delete updateData.date;
      delete updateData.image;

      // فقط در صورت انتخاب تصویر جدید، فایل ارسال شود
      if (editImageFile) {
        updateData.image = editImageFile;
      }

      const response = await adminBlogsAPI.update(editing.id, updateData);

      const updatedBlog = response.data.data;

      setBlogs((prev) =>
        prev.map((blog) =>
          blog.id === editing.id
            ? {
                ...editing,
                image: editImageFile ? updatedBlog.image : editing.image,
                is_published: updatedBlog.is_published,
                status: updatedBlog.is_published ? "published" : "draft",
              }
            : blog,
        ),
      );

      setEditImageFile(null);
      setEditing(null);

      toast.success("تغییرات مقاله با موفقیت ذخیره شد.");
    } catch (error) {
      console.error("Error updating blog:", error);
      console.log("Response data:", error.response?.data);

      toast.error("ذخیره تغییرات مقاله انجام نشد.");
    }
  };

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="مدیریت مقالات"
        description={`${toFa(blogs.length)} مقاله در سیستم`}
        actionLabel="افزودن مقاله"
        actionIcon={<MdAdd className="text-xl" />}
        onAction={() => setCreating(true)}
      />

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          icon={<MdArticle />}
          color="btn"
          label="کل مقالات"
          value={toFa(stats.total)}
        />
        <StatCard
          icon={<MdVisibility />}
          color="green"
          label="منتشر شده"
          value={toFa(stats.published)}
        />
        <StatCard
          icon={<MdEdit />}
          color="amber"
          label="پیش‌نویس"
          value={toFa(stats.draft)}
        />
        <StatCard
          icon={<MdComment />}
          color="blue"
          label="کل نظرات"
          value={toFa(stats.totalComments)}
        />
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
                src={
                  typeof blog.image === "string" &&
                  (blog.image.startsWith("blogs/") ||
                    blog.image.startsWith("http://") ||
                    blog.image.startsWith("https://"))
                    ? getImageUrl(blog.image)
                    : blog.image
                }
                alt={blog.title}
                fill
                unoptimized={
                  typeof blog.image === "string" &&
                  (blog.image.startsWith("blogs/") ||
                    blog.image.startsWith("http://") ||
                    blog.image.startsWith("https://"))
                }
                className="object-cover group-hover:scale-105 transition duration-500"
              />
              <div className="absolute top-3 right-3">
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-Vazir-Bold backdrop-blur ${
                    blog.status === "published"
                      ? "bg-green-500/90 text-white"
                      : "bg-amber-500/90 text-white"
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
                  onClick={() =>
                    setPreviewing({
                      ...blog,
                      image:
                        typeof blog.image === "string" &&
                        (blog.image.startsWith("blogs/") ||
                          blog.image.startsWith("http://") ||
                          blog.image.startsWith("https://"))
                          ? getImageUrl(blog.image)
                          : blog.image,
                    })
                  }
                  className="flex-1 h-9 rounded-lg bg-header3 text-zinc-700 font-Vazir-Bold text-xs hover:bg-zinc-200 transition flex items-center justify-center gap-1"
                >
                  <MdVisibility />
                  پیش‌نمایش
                </button>

                <button
                  onClick={() => toggleStatus(blog.id)}
                  className={`flex-1 h-9 rounded-lg text-zinc-700 font-Vazir-Bold text-xs transition ${
                    blog.status === "published"
                      ? "bg-btnLink1 hover:bg-header"
                      : "bg-green-600 hover:bg-green-700"
                  }`}
                >
                  {blog.status === "published" ? "پیش‌نویس" : "انتشار"}
                </button>

                <IconBtn
                  onClick={() => setEditing({ ...blog })}
                  color="amber"
                  title="ویرایش"
                >
                  <MdEdit />
                </IconBtn>

                <IconBtn
                  onClick={() => setDeleting(blog.id)}
                  color="red"
                  title="حذف"
                >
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
          <p className="text-sm text-zinc-500 font-Vazir-Medium">
            مقاله‌ای یافت نشد
          </p>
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

      {/* Add Blog Modal */}
      {creating && (
        <Modal onClose={() => setCreating(false)} title="افزودن مقاله جدید">
          <div className="space-y-4 border border-btnLink1 p-4 sm:p-6 md:p-10 rounded-xl">
            <Field label="عنوان مقاله">
              <input
                type="text"
                value={newBlog.title}
                onChange={(e) =>
                  setNewBlog({ ...newBlog, title: e.target.value })
                }
                className="input font-Vazir-Medium"
                placeholder="عنوان مقاله را وارد کنید"
              />
            </Field>

            <Field label="تیتر  (Slug)">
              <input
                type="text"
                dir="rtl"
                value={newBlog.slug}
                onChange={(e) =>
                  setNewBlog({ ...newBlog, slug: e.target.value })
                }
                className="input font-Vazir-Medium"
                placeholder="یک تیتر انتخاب کنید"
              />
            </Field>

            <Field label="تصویر مقاله">
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  setImageFile(e.target.files?.[0] || null);
                }}
                className="w-full rounded-lg border border-[#c8a27c] bg-white p-2 font-vazir text-sm"
              />

              {imagePreview && (
                <div className="mt-3">
                  <p className="mb-2 text-sm text-[#795548]">
                    پیش‌نمایش تصویر انتخاب‌شده:
                  </p>
                  <img
                    src={imagePreview}
                    alt="پیش‌نمایش تصویر مقاله"
                    className="h-40 w-full rounded-lg object-cover"
                  />
                </div>
              )}
            </Field>

            <Field label="کپشن تصویر">
              <input
                type="text"
                value={newBlog.caption}
                onChange={(e) =>
                  setNewBlog({ ...newBlog, caption: e.target.value })
                }
                className="input font-Vazir-Medium"
              />
            </Field>

            <Field label="چکیده مقاله">
              <textarea
                value={newBlog.excerpt}
                onChange={(e) =>
                  setNewBlog({ ...newBlog, excerpt: e.target.value })
                }
                rows={3}
                className="input py-2 h-auto resize-none"
              />
            </Field>

            <Field label="زیرعنوان اول">
              <input
                type="text"
                value={newBlog.subtitle1}
                onChange={(e) =>
                  setNewBlog({ ...newBlog, subtitle1: e.target.value })
                }
                className="input font-Vazir-Medium"
              />
            </Field>

            <Field label="توضیحات اول">
              <textarea
                value={newBlog.description1}
                onChange={(e) =>
                  setNewBlog({ ...newBlog, description1: e.target.value })
                }
                rows={4}
                className="input py-2 h-auto resize-none"
              />
            </Field>

            <Field label="زیرعنوان دوم">
              <input
                type="text"
                value={newBlog.subtitle2}
                onChange={(e) =>
                  setNewBlog({ ...newBlog, subtitle2: e.target.value })
                }
                className="input font-Vazir-Medium"
              />
            </Field>

            <Field label="توضیحات دوم">
              <textarea
                value={newBlog.description2}
                onChange={(e) =>
                  setNewBlog({ ...newBlog, description2: e.target.value })
                }
                rows={4}
                className="input py-2 h-auto resize-none"
              />
            </Field>

            <Field label="وضعیت انتشار">
              <select
                value={newBlog.is_published ? "published" : "draft"}
                onChange={(e) =>
                  setNewBlog({
                    ...newBlog,
                    is_published: e.target.value === "published",
                  })
                }
                className="input font-Vazir-Medium"
              >
                <option value="published">منتشر شده</option>
                <option value="draft">پیش‌نویس</option>
              </select>
            </Field>
          </div>

          <div className="flex gap-2 mt-6">
            <button
              onClick={() => setCreating(false)}
              disabled={isSaving}
              className="flex-1 h-11 rounded-xl bg-btnLink1 text-zinc-700 font-Vazir-Bold text-sm hover:bg-header transition disabled:opacity-50"
            >
              انصراف
            </button>

            <button
              onClick={handleCreate}
              disabled={isSaving}
              className="flex-1 h-11 rounded-xl bg-header text-zinc-800 font-Vazir-Bold text-sm hover:bg-btn transition disabled:opacity-50"
            >
              {isSaving ? "در حال ذخیره..." : "ذخیره مقاله"}
            </button>
          </div>
        </Modal>
      )}

      {/* Edit Modal */}

      {editing && (
        <Modal onClose={() => setEditing(null)} title="ویرایش مقاله">
          <div className="space-y-4 font-Vazir-Medium">
            <Field label="عنوان مقاله">
              <input
                type="text"
                value={editing.title}
                onChange={(e) =>
                  setEditing({ ...editing, title: e.target.value })
                }
                className="input"
              />
            </Field>
            <Field label="تیتر (slug)">
              <input
                type="text"
                value={editing.slug}
                onChange={(e) =>
                  setEditing({ ...editing, slug: e.target.value })
                }
                dir="ltr"
                className="input font-Vazir-Medium"
              />
            </Field>
            <Field label="تصویر مقاله">
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  setEditImageFile(e.target.files?.[0] || null);
                }}
                className="w-full rounded-lg border border-[#c8a27c] bg-white p-2 font-vazir text-sm"
              />

              <div className="mt-3">
                <p className="mb-2 text-sm text-[#795548]">تصویر فعلی مقاله:</p>

                <img
                  src={
                    editImageFile
                      ? URL.createObjectURL(editImageFile)
                      : typeof editing.image === "string" &&
                          (editing.image.startsWith("blogs/") ||
                            editing.image.startsWith("http"))
                        ? getImageUrl(editing.image)
                        : editing.image?.src || editing.image
                  }
                  alt="تصویر مقاله"
                  className="h-40 w-full rounded-lg object-cover"
                />
              </div>
            </Field>
            <Field label="چکیده">
              <textarea
                value={editing.excerpt}
                onChange={(e) =>
                  setEditing({ ...editing, excerpt: e.target.value })
                }
                rows={3}
                className="input py-2 h-auto min-h-[80px] resize-none"
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="تاریخ">
                <input
                  type="text"
                  value={editing.date}
                  onChange={(e) =>
                    setEditing({ ...editing, date: e.target.value })
                  }
                  className="input"
                  placeholder="۱۲ بهمن ۱۴۰۴"
                />
              </Field>
              <Field label="وضعیت">
                <select
                  value={editing.status}
                  onChange={(e) =>
                    setEditing({ ...editing, status: e.target.value })
                  }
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
              className="flex-1 h-11 rounded-xl  hover:bg-btnLink1 text-zinc-700 font-Vazir-Bold text-sm bg-header transition"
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
          border: 1px solid;
          border-color: var(--color-btnLink1);
          outline: none;
          font-size: 0.875rem;
          transition: all 0.15s;
          font-family: "Vazir-Medium";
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

function IconBtn({ children, onClick, color = "blue", title }) {
  const colors = {
    blue: "hover:bg-blue-50 text-zinc-500 hover:text-blue-600",
    amber: "hover:bg-amber-50 text-zinc-500 hover:text-amber-600",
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
// ادامه از خط قطع شده در components/admin/blog/BlogList.jsx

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

function Modal({ children, onClose, title, small }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 overflow-hidden">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />

      <div
        className={`relative bg-white rounded-2xl w-full ${
          small ? "max-w-sm" : "max-w-lg"
        } shadow-2xl max-h-[90vh] max-h-[90dvh] flex flex-col overflow-hidden`}
      >
        <div className="shrink-0 bg-white px-6 py-4 border-b border-zinc-200 flex items-center justify-between z-10">
          <h3 className="text-lg font-Vazir-Bold text-zinc-800">{title}</h3>

          <button
            onClick={onClose}
            className="size-8 rounded-lg hover:bg-header3 flex items-center justify-center text-zinc-500"
          >
            <MdClose />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-6">
          {children}
        </div>
      </div>
    </div>
  );
}
