// lib/blogs.js

import almondoil from "@/public/images/almondoil.jpg";
import arganoil from "@/public/images/arganoil.jpg";
import cleanergel from "@/public/images/cleanergel.jpg";
import handcream from "@/public/images/handcream.jpg";

export const blogs = {
  "almond-oil": {
    id: 1,
    slug: "almond-oil",
    title: "افزایش لطافت پوست دست با استفاده از روغن بادام",
    excerpt: "روغن بادام یکی از بهترین روغن‌های طبیعی برای مراقبت از پوست است...",
    category: "مراقبت پوست",
    date: "۱۲ بهمن ۱۴۰۴",
    image: "/images/almondoil.jpg",
    caption: "ارسال توسط ادمین بهمن ۱۴۰۴",
    subtitle1: "طرز استفاده از روغن بادام",
    subtitle2: "تفاوت بین انواع روغن بادام موجود در بازار",
    description1: "روغن بادام یکی از بهترین روغن‌های طبیعی...",
    description2: "دو نوع اصلی روغن بادام در بازار وجود دارد...",
  },
  "cleanser-gel": {
    id: 2,
    slug: "cleanser-gel",
    title: "راهنمای کامل پاک کردن آرایش بدون آسیب به پوست",
    excerpt: "پاک کردن صحیح آرایش اولین و مهم‌ترین قدم...",
    category: "بهداشت پوست",
    date: "۱۸ آبان ۱۴۰۴",
    image: "/images/cleanergel.jpg",
    caption: "ارسال توسط کاربر آبان ۱۴۰۴",
    subtitle1: "روش استفاده صحیح",
    subtitle2: "چرا پاکسازی مهم است",
    description1: "متن توضیح بلاگ ۲ ...",
    description2: "ادامه توضیحات بلاگ ۲ ...",
  },
  "argan-oil": {
    id: 3,
    slug: "argan-oil",
    title: "مزایای استفاده از روغن آرگان برای تقویت مو",
    excerpt: "استفاده از روغن‌های طبیعی برای تقویت ریشه مو...",
    category: "مراقبت مو",
    date: "۱۰ شهریور ۱۴۰۴",
    image: "/images/arganoil.jpg",
    caption: "ارسال توسط ادمین شهریور ۱۴۰۴",
    subtitle1: "خواص روغن آرگان",
    subtitle2: "نحوه مصرف",
    description1: "متن بلاگ ۳ ...",
    description2: "ادامه متن بلاگ ۳ ...",
  },
// 
};

/**
 * دریافت لیست خلاصه بلاگ‌ها (برای صفحه اصلی)
 */
export function getBlogList() {
  return Object.values(blogs).map((blog) => ({
    id: blog.id,
    slug: blog.slug,
    title: blog.title,
    excerpt: blog.excerpt,
    category: blog.category,
    date: blog.date,
    image: blog.image,
  }));
}

/**
 * دریافت بلاگ با slug
 */
export function getBlogBySlug(slug) {
  return blogs[slug] || null;
}