import Link from "next/link";
import SingleBlog from "@/components/SingleBlog";
import almondoil from "@/public/images/almondoil.jpg";
import arganoil from "@/public/images/arganoil.jpg";
import cleanergel from "@/public/images/cleanergel.jpg";
import handcream from "@/public/images/handcream.jpg";

const blogs = {
  "almond-oil": {
    id: 1,
    slug: "almond-oil",
    title: "افزایش لطافت پوست دست با استفاده از روغن بادام",
    caption: "ارسال توسط ادمین بهمن ۱۴۰۴",
    image: almondoil,
    subtitle1: "طرز استفاده از روغن بادام",
    subtitle2: "تفاوت بین انواع روغن بادام موجود در بازار",
    description1:
      "روغن بادام یکی از بهترین روغن‌های طبیعی برای مرطوب کردن پوست است. این روغن سرشار از ویتامین E و اسیدهای چرب مفید است که به تغذیه پوست کمک می‌کند...",
    description2:
      "دو نوع اصلی روغن بادام در بازار وجود دارد: روغن بادام شیرین و روغن بادام تلخ. هر کدام کاربردهای متفاوتی دارند...",
  },

  "cleanser-gel": {
    id: 2,
    slug: "cleanser-gel",
    title: "راهنمای کامل پاک کردن آرایش بدون آسیب به پوست",
    caption: "ارسال توسط کاربر آبان ۱۴۰۴",
    image: cleanergel,
    subtitle1: "روش استفاده صحیح از پاک کننده",
    subtitle2: "چرا پاکسازی پوست مهم است",
    description1:
      "پاک کردن صحیح آرایش اولین و مهم‌ترین قدم برای داشتن پوستی سالم است. استفاده از پاک کننده مناسب با نوع پوست شما...",
    description2:
      "پاکسازی منظم پوست به جلوگیری از جوش، لک و پیری زودرس کمک می‌کند. بهتر است روزی دو بار پوست خود را پاکسازی کنید...",
  },

  "argan-oil": {
    id: 3,
    slug: "argan-oil",
    title: "مزایای استفاده از روغن آرگان برای تقویت مو",
    caption: "ارسال توسط ادمین شهریور ۱۴۰۴",
    image: arganoil,
    subtitle1: "خواص روغن آرگان برای مو",
    subtitle2: "نحوه استفاده صحیح",
    description1:
      "روغن آرگان که به طلای مایع معروف است، سرشار از ویتامین E و اسیدهای چرب ضروری است که به تقویت و درخشان شدن مو کمک می‌کند...",
    description2:
      "برای بهترین نتیجه، روغن آرگان را روی موهای مرطوب بمالید و به آرامی ماساژ دهید. این کار به جذب بهتر مواد مغذی کمک می‌کند...",
  },

  "hand-cream": {
    id: 4,
    slug: "hand-cream",
    title: "نکات مراقبت از پوست دست",
    caption: "ارسال توسط ادمین خرداد ۱۴۰۴",
    image: handcream,
    subtitle1: "مراقبت روزانه از دست‌ها",
    subtitle2: "نکات مهم برای پوست دست",
    description1: "متن بلاگ ۴ ...",
    description2: "ادامه متن بلاگ ۴ ...",
  },
};

// SEO داینامیک
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const blog = blogs[slug];

  if (!blog) {
    return { title: "بلاگ یافت نشد" };
  }

  return {
    title: `${blog.title} | بیوتی شاپ`,
    description: blog.description1.slice(0, 150),
  };
}

// ⚠️ فقط یک Page در کل فایل
export default async function Page({ params }) {
  const { slug } = await params;

  const blog = blogs[slug];

  if (!blog) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h1 className="text-3xl font-Vazir-Bold text-gray-800 mb-4">
          بلاگ یافت نشد! 😕
        </h1>
        <p className="text-gray-500 mb-6 font-Vazir-Medium">
          بلاگی با این آدرس وجود ندارد.
        </p>
        <Link
          href="/"
          className="inline-block px-6 py-3 bg-pink-600 text-white rounded-full font-Vazir-Medium hover:bg-pink-700 transition"
        >
          بازگشت به خانه
        </Link>
      </div>
    );
  }

  return (
    <main>
      {/* بردکرامب */}
      <div className="container mx-auto px-4 py-4 text-sm text-gray-500 flex items-center gap-2 font-Vazir-Medium">
        <Link href="/" className="hover:text-btn transition">خانه</Link>
        <span>/</span>
        <Link href="/#blog" className="hover:text-btn transition">بلاگ</Link>
        <span>/</span>
        <span className="text-gray-800 truncate max-w-xs">{blog.title}</span>
      </div>

   <SingleBlog
  slug={blog.slug}
  title={blog.title}
  caption={blog.caption}
  image={blog.image}
  subtitle1={blog.subtitle1}
  subtitle2={blog.subtitle2}
  description1={blog.description1}
  description2={blog.description2}
/>
    </main>
  );
}