
import Link from "next/link";
import SingleBlog from "@/components/SingleBlog";
import { getImageUrl } from "@/lib/api";

import almondoil from "@/public/images/almondoil.jpg";
import arganoil from "@/public/images/arganoil.jpg";
import cleanergel from "@/public/images/cleanergel.jpg";
import handcream from "@/public/images/handcream.jpg";

const API_URL = "http://localhost:8000/api";

// تصاویر محلی مقالات
const blogImages = {
  "almond-oil": almondoil,
  "argan-oil": arganoil,
  "cleanser-gel": cleanergel,
  "hand-cream": handcream,
};

// دریافت اطلاعات یک مقاله از Laravel
async function getBlog(slug) {
  try {
    const res = await fetch(`${API_URL}/blogs/${slug}`, {
      cache: "no-store",
    });

    if (!res.ok) {
      return null;
    }

    const json = await res.json();

    if (!json.success || !json.data) {
      return null;
    }

    const blog = json.data;

    return {
      id: blog.id,
      slug: blog.slug,
      title: blog.title,
      caption: blog.caption,
      image: blogImages[blog.slug] || getImageUrl(blog.image),
      subtitle1: blog.subtitle1,
      subtitle2: blog.subtitle2,
      description1: blog.description1,
      description2: blog.description2,
    };

  } catch (error) {
    console.error("Blog API Error:", error);
    return null;
  }
}

// SEO داینامیک
export async function generateMetadata({ params }) {
  const { slug } = await params;

  const blog = await getBlog(slug);

  if (!blog) {
    return {
      title: "بلاگ یافت نشد",
    };
  }

  return {
    title: `${blog.title} | بیوتی شاپ`,
    description: (blog.description1 || "").slice(0, 150),
  };
}

// صفحه جزئیات مقاله
export default async function Page({ params }) {
  const { slug } = await params;

  const blog = await getBlog(slug);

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

        <Link href="/" className="hover:text-btn transition">
          خانه
        </Link>

        <span>/</span>

        <Link href="/#blog" className="hover:text-btn transition">
          بلاگ
        </Link>

        <span>/</span>

        <span className="text-gray-800 truncate max-w-xs">
          {blog.title}
        </span>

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
