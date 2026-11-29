// "use client";

import Image from "next/image";
import Link from "next/link";

import handcream from "@/public/images/handcream.jpg";
import almondoil from "@/public/images/almondoil.jpg";
import arganoil from "@/public/images/arganoil.jpg";
import cleanergel from "@/public/images/cleanergel.jpg";

import shareIcon from "@/public/images/shareIcon.png";
import commentIcon from "@/public/images/commentIcon.png";

import instaIcon from "@/public/images/instagram.png";
import telegramIcon from "@/public/images/telegram.png";
import whatsappIcon from "@/public/images/whatsapp.png";
import githubIcon from "@/public/images/github.png";
import { getImageUrl } from "@/lib/api";
import IconWithBadge from "@/components/IconWithBadge";

const API_URL = "http://localhost:8000/api";

// تصاویر فعلی سایت را حفظ می‌کنیم
const blogImages = {
  "almond-oil": almondoil,
  "cleanser-gel": cleanergel,
  "argan-oil": arganoil,
  "hand-cream": handcream,
};

// تبدیل تاریخ میلادی به تاریخ فارسی
function formatPersianDate(date) {
  if (!date) return "";

  return new Date(date).toLocaleDateString("fa-IR", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

// دریافت مقالات از Laravel
async function getBlogs() {
  try {
    const res = await fetch(`${API_URL}/blogs`, {
      cache: "no-store",
    });

    if (!res.ok) {
      throw new Error("خطا در دریافت مقالات");
    }

    const json = await res.json();

    if (!json.success) {
      return [];
    }

    // تبدیل اطلاعات API به ساختار قبلی کامپوننت
    return json.data.map((blog) => ({
      id: blog.id,
      slug: blog.slug,
      title: blog.title,
      image:
        blogImages[blog.slug] ||
        (blog.image ? getImageUrl(blog.image) : handcream),
      imageClass: "object-cover",
      date: formatPersianDate(blog.created_at),
      comments: blog.comments_count ?? 0,
      link: `/blog/${blog.slug}`,
      excerpt: blog.excerpt || "",
    }));
  } catch (error) {
    console.error("Blog API Error:", error);
    return [];
  }
}

const Blog = async () => {
  const blogs = await getBlogs();
  return (
    <div
      className="flex flex-col lg:flex-row gap-8 px-4 mt-10 mb-20 mx-auto"
      style={{
        width: "100%",
        maxWidth: "1200px",
        justifyContent: "space-between",
        alignItems: "flex-start",
      }}
    >
      {/* MAIN CONTENT */}
      <div
        className="w-full space-y-12"
        style={{
          maxWidth: "800px",
          flex: "0 1 800px",
          minWidth: 0,
        }}
      >
        {blogs.map((blog) => (
          <div key={blog.id} className="space-y-3 ">
            {/* IMAGE */}
            <div className="w-90 h-80 md:w-150 md:h-120 lg:w-180 lg:h-110 rounded-xl mx-auto overflow-hidden relative ">
              <Image
                src={blog.image}
                alt={blog.title}
                fill
                sizes="(max-width: 768px) 360px, (max-width: 1024px) 600px, 720px"
                className="w-full h-full object-fill"
                priority={blog.id === 1}
                unoptimized={
                  typeof blog.image === "string" &&
                  (blog.image.includes("/storage/blogs/") ||
                    blog.image.startsWith("http://") ||
                    blog.image.startsWith("https://"))
                }
              />
            </div>
            {/* CARD */}
            <div className="bg-btnLink1 w-90 md:w-150 lg:w-180 mx-auto p-5 shadow-xl rounded-tl-4xl rounded-br-4xl">
              <h3 className="text-center font-Vazir-Bold text-lg text-zinc-800">
                {blog.title}
              </h3>

              <div className="flex flex-wrap justify-center items-center gap-3 mt-3">
                <p className="text-xs text-zinc-600 font-Vazir-Medium">
                  ارسال توسط ادمین - {blog.date}
                </p>

                <div className="relative group">
                  <Image
                    src={shareIcon}
                    alt="share"
                    width={18}
                    height={18}
                    className="cursor-pointer"
                  />

                  <div className="absolute opacity-0 group-hover:opacity-100 transition bg-primary text-white text-xs px-2 py-1 rounded -top-8 left-1/2 -translate-x-1/2">
                    <div className="flex gap-1">
                      <Image
                        src={githubIcon}
                        width={14}
                        height={14}
                        alt="Github"
                      />
                      <Image
                        src={instaIcon}
                        width={14}
                        height={14}
                        alt="Instagram"
                      />
                      <Image
                        src={telegramIcon}
                        width={14}
                        height={14}
                        alt="Telegram"
                      />
                      <Image
                        src={whatsappIcon}
                        width={14}
                        height={14}
                        alt="Whatsapp"
                      />
                    </div>
                  </div>
                </div>

                <IconWithBadge
                  image={commentIcon}
                  label="نظرات"
                  count={blog.comments}
                />
              </div>

              <p className="text-xs text-zinc-700 mt-3 font-Vazir-Medium leading-6 text-center">
                {blog.excerpt}{" "}
              </p>

              <div className="text-center mt-3">
                <Link
                  href={`/blog/${blog.slug}`}
                  className="text-red-500 text-xs"
                >
                  ادامه مطلب
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* SIDEBAR */}
      <div
        className="w-full space-y-4 lg:sticky lg:top-20 mx-auto lg:mx-0"
        style={{
          maxWidth: "300px",
          flex: "0 0 300px",
        }}
      >
        <h4 className="text-xl text-btn font-Vazir-Bold mb-4">
          جدیدترین مقالات
        </h4>

        {blogs.map((blog) => (
          <Link
            key={blog.id}
            href={blog.link}
            className="flex gap-3 items-center border-b border-btnLink1 pb-3"
          >
            <div className="relative w-[60px] h-[60px] rounded-lg overflow-hidden flex-shrink-0">
              <Image
                src={blog.image}
                alt={blog.title}
                fill
                unoptimized={
                  typeof blog.image === "string" &&
                  blog.image.includes("/storage/blogs/")
                }
                sizes="60px"
                className="object-cover"
              />
            </div>

            <div>
              <p className="text-sm font-Vazir-Medium text-zinc-800">
                {blog.title}
              </p>
              <p className="text-xs text-zinc-600 font-Vazir-Medium">
                {blog.date} ، {blog.comments} دیدگاه
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};
export default Blog;
