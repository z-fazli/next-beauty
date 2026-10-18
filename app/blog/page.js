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

import IconWithBadge from "@/components/IconWithBadge";

const blogs = [
  {
    id: 1,
    slug: "almond-oil",
    title: "مزایای استفاده از روغن بادام",
    image: almondoil,
    date: "۱۲ بهمن ۱۴۰۴",
    comments: 1,
    link: "/blog/almond-oil",
  },
  {
    id: 2,
    slug: "cleanser-gel",
    title: "اهمیت استفاده از پاک کننده آرایشی",
    image: cleanergel,
    date: "۱۸ آبان ۱۴۰۴",
    comments: 0,
    link: "/blog/cleanser-gel",
  },
  {
    id: 3,
    slug: "argan-oil",
    title: "مزایای روغن آرگان چیست؟",
    image: arganoil,
    date: "۱۰ شهریور ۱۴۰۴",
    comments: 0,
    link: "/blog/argan-oil",
  },
  {
    id: 4,
    slug: "hand-cream",
    title: "نکات مراقبت از پوست دست",
    image: handcream,
    date: "۱۲ خرداد ۱۴۰۴",
    comments: 1,
    link: "/blog/hand-cream",
  },
];

const Blog = () => {
  return (
    <div className="flex flex-col lg:flex-row gap-8 px-4 md:px-10 lg:px-20 mt-10 mb-20">
      {/* LEFT CONTENT */}
      <div className="flex-1 space-y-12">
        {blogs.map((blog) => (
          <div key={blog.id} className="space-y-3">
            {/* IMAGE WRAPPER */}
            <div className="relative w-full aspect-[16/9] rounded-xl overflow-hidden">
              <Image
                src={blog.image}
                alt={blog.title}
                fill
                className="object-cover"
              />

              {/* DATE BADGE (TOP RIGHT - FIXED) */}
              <div className="absolute top-4 right-4 bg-white w-12 h-14 rounded flex flex-col items-center justify-center text-btn font-Vazir-Medium shadow-md">
                <p className="text-sm">{blog.date.split(" ")[0]}</p>
                <p className="text-xs">{blog.date.split(" ")[1]}</p>
              </div>
            </div>

            {/* CARD */}
            <div className="bg-btnLink1 p-5 shadow-xl rounded-tl-4xl rounded-br-4xl">
              {/* TITLE */}
              <h3 className="text-center font-Vazir-Bold text-lg text-zinc-800">
                {blog.title}
              </h3>

              {/* META LINE */}
              <div className="flex flex-wrap justify-center items-center gap-3 mt-3">
                <p className="text-xs text-zinc-600 font-Vazir-Medium">
                  ارسال توسط ادمین - {blog.date}
                </p>

                {/* SHARE */}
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
                        alt="Github Icon"
                      />
                      <Image
                        src={instaIcon}
                        width={14}
                        height={14}
                        alt="Instagram Icon"
                      />
                      <Image
                        src={telegramIcon}
                        width={14}
                        height={14}
                        alt="Telegram Icon"
                      />
                      <Image
                        src={whatsappIcon}
                        width={14}
                        height={14}
                        alt=" Whatsapp Icon"
                      />
                    </div>
                  </div>
                </div>

                {/* COMMENTS BADGE */}
                <IconWithBadge
                  image={commentIcon}
                  label="نظرات"
                  count={blog.comments}
                />
              </div>

              {/* DESCRIPTION */}
              <p className="text-xs text-zinc-700 mt-3 font-Vazir-Medium leading-6 text-center">
                لورم ایپسوم متن ساختگی برای توضیح نمونه بلاگ و نمایش UI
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

      {/* RIGHT SIDEBAR */}
      <div className="w-full lg:w-[300px] space-y-4 lg:sticky lg:top-20">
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
                className="object-cover"
              />
            </div>

            <div>
              <p className="text-sm font-Vazir-Medium text-zinc-800">
                {blog.title}
              </p>
              <p className="text-xs text-zinc-600">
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
