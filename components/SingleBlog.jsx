"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";

import IconWithBadge from "@/components/IconWithBadge";
import commentIcon from "@/public/images/commentIcon.png";
import instaIcon from "@/public/images/instagram.png";
import telegramIcon from "@/public/images/telegram.png";
import whasappIcon from "@/public/images/whatsapp.png";
import githupIcon from "@/public/images/github.png";

const API_URL = "http://localhost:8000/api";

export default function SingleBlog({
  title,
  caption,
  image,
  subtitle1,
  subtitle2,
  description1,
  description2,
  slug,
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [comment, setComment] = useState("");
  const [isChecked, setIsChecked] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState(null);

  const [comments, setComments] = useState([]);
  const [isLoadingComments, setIsLoadingComments] = useState(true);

  // ✅ دریافت نظرات
  useEffect(() => {
    if (!slug) return;

    const fetchComments = async () => {
      try {
        const res = await fetch(`${API_URL}/comments?blog_slug=${slug}`);
        const json = await res.json();
        if (json.success) {
          setComments(json.data);
        }
      } catch (err) {
        console.error("خطا در دریافت نظرات:", err);
      } finally {
        setIsLoadingComments(false);
      }
    };

    fetchComments();
  }, [slug]);

  // ✅ پاک‌سازی خودکار پیام بعد از ۴ ثانیه
  useEffect(() => {
    if (!submitMessage) return;

    const timer = setTimeout(() => {
      setSubmitMessage(null);
    }, 4000);

    return () => clearTimeout(timer);
  }, [submitMessage]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name.trim() || !email.trim() || !comment.trim()) {
      setSubmitMessage({ type: "error", text: "لطفاً همه فیلدها را پر کنید." });
      return;
    }

    setIsSubmitting(true);
    setSubmitMessage(null);

    try {
      const res = await fetch(`${API_URL}/comments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          blog_slug: slug,
          name,
          email,
          comment,
        }),
      });

      const json = await res.json();

      if (json.success) {
        setSubmitMessage({ type: "success", text: json.message });
        setName("");
        setEmail("");
        setComment("");
        setIsChecked(false);
        setComments((prev) => [json.data, ...prev]);
      } else {
        setSubmitMessage({
          type: "error",
          text: json.message || "خطا در ارسال نظر.",
        });
      }
    } catch (err) {
      console.error("خطا:", err);
      setSubmitMessage({
        type: "error",
        text: "خطا در ارتباط با سرور. لطفاً دوباره تلاش کنید.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="wrapper flex flex-col justify-center items-center px-5 mx-auto">

      {/* Back to blog */}
      <Link
        href="/blog"
        className="text-white bg-btn w-12 h-8 rounded font-Vazir-Thin flex items-center justify-center p-2 mt-8"
      >
        بلاگ
      </Link>

      {/* Title */}
      <h5 className="text-zinc-800 font-Vazir-Medium text-base md:text-lg text-center mt-5 mb-2">
        {title}
      </h5>

      {/* Caption */}
      <div className="flex justify-center items-center gap-1 mx-auto px-5">
        <p className="font-Vazir-Medium text-xs text-zinc-600 text-center">
          {caption}
        </p>
        <IconWithBadge image={commentIcon} label="نظرات" count={comments.length} />
      </div>

      {/* Image */}
      <div className="relative w-90 md:w-150 lg:w-180 h-80 md:h-120 lg:h-140 my-5">
       <Image
  src={image}
  alt={title}
  fill
  sizes="(max-width: 768px) 90vw, (max-width: 1024px) 60vw, 45vw"
  unoptimized={
    typeof image === "string" &&
    image.includes("/storage/blogs/")
  }
  className="rounded object-cover"
/>
      </div>

      {/* Description */}
      <div className="mb-10 mt-5 p-2 w-90 md:w-150 lg:w-180 mx-auto px-5">
        <h6 className="font-Vazir-Bold text-zinc-800 text-lg md:text-xl lg:text-2xl mb-5 text-right">
          {subtitle1}
        </h6>
        <p className="text-zinc-700 text-xs md:text-base font-Vazir-Medium">
          {description1}
        </p>
        <h6 className="font-Vazir-Bold text-zinc-800 text-lg md:text-xl lg:text-2xl my-5 text-right">
          {subtitle2}
        </h6>
        <p className="text-zinc-700 text-xs md:text-base font-Vazir-Medium">
          {description2}
        </p>
      </div>

      {/* Social icons */}
      <div className="icons flex items-center justify-center gap-3 md:gap-5 my-6 lg:my-10">
        <Image src={githupIcon} alt="GitHub" width={40} height={40} />
        <Image src={instaIcon} alt="Instagram" width={40} height={40} />
        <Image src={telegramIcon} alt="Telegram" width={40} height={40} />
        <Image src={whasappIcon} alt="WhatsApp" width={40} height={40} />
      </div>

      {/* ═══════════ لیست نظرات ═══════════ */}
      {comments.length > 0 && (
        <div className="w-90 md:w-150 lg:w-180 mx-auto px-5 mb-8">
          <h5 className="font-Vazir-Bold text-zinc-800 text-lg lg:text-xl text-right mb-4">
            نظرات ({comments.length})
          </h5>
          <div className="space-y-4">
            {comments.map((c) => (
              <div
                key={c.id}
                className="bg-white/60 border border-btnLink1 rounded-lg p-4"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-Vazir-Bold text-sm text-zinc-800">
                    {c.name}
                  </span>
                  <span className="text-xs text-zinc-500 font-Vazir-Medium">
                    {new Date(c.created_at).toLocaleDateString("fa-IR")}
                  </span>
                </div>
                <p className="text-sm text-zinc-700 font-Vazir-Medium leading-6">
                  {c.comment}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ═══════════ فرم ثبت نظر ═══════════ */}
      <div className="wrapper w-90 md:w-150 lg:w-180 mx-auto px-5">
        <h5 className="font-Vazir-Bold text-zinc-800 text-lg lg:text-xl text-right my-6">
          نظر خود را بنویسید :
        </h5>

        <p className="text-zinc-700 font-Vazir-Medium md:text-lg">
          اطلاعات شما محفوظ خواهد بود. *
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col my-6 md:my-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-2">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-10 border border-btn p-6 rounded text-center font-Vazir-Medium text-zinc-700 focus:outline-none focus:ring-2 focus:ring-btn/50"
              placeholder="نام"
              required
            />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-10 border border-btn p-6 rounded text-center font-Vazir-Medium text-zinc-700 focus:outline-none focus:ring-2 focus:ring-btn/50"
              placeholder="ایمیل"
              required
            />
          </div>

          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="w-full border border-btn text-zinc-700 font-Vazir-Medium p-4 my-4 rounded min-h-[120px] focus:outline-none focus:ring-2 focus:ring-btn/50"
            placeholder="نظر شما : "
            required
          />

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="remember"
              checked={isChecked}
              onChange={() => setIsChecked(!isChecked)}
              className="w-4 h-4 accent-btn cursor-pointer"
            />
            <label
              className="text-md text-zinc-700 font-Vazir-Medium py-5"
              htmlFor="remember"
            >
              اطلاعات من را ذخیره کن
            </label>
          </div>

          {/* ✅ پیام با انیمیشن fade */}
          {submitMessage && (
            <div
              className={`mt-3 p-3 rounded text-sm font-Vazir-Medium text-center animate-fadeIn ${
                submitMessage.type === "success"
                  ? "bg-green-100 text-green-800 border border-green-300"
                  : "bg-red-100 text-red-800 border border-red-300"
              }`}
            >
              {submitMessage.text}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="bg-btn text-white text-sm flex items-center justify-center rounded w-28 h-9 md:w-30 md:h-10 font-Vazir-Medium mb-4 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
          >
            {isSubmitting ? "در حال ارسال..." : "ارسال"}
          </button>

          <Link
            href="/blog"
            className="border-2 border-btn text-btn flex items-center justify-center rounded w-55 p-1 h-10 font-Vazir-Medium mb-10 md:mb-15 cursor-pointer"
          >
            جدیدترین مقالات رو ببین !
          </Link>
        </form>
      </div>
    </div>
  );
}