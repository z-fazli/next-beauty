"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";

const blogPosts = [
  { slug: "almond-oil",    title: "مزایای استفاده از روغن بادام" },
  { slug: "cleanser-gel",  title: "اهمیت استفاده از پاک کننده آرایشی" },
  { slug: "argan-oil",     title: "مزایای روغن آرگان چیست؟" },
  { slug: "hand-cream",    title: "نکات مراقبت از پوست دست" },
];

const menuLinks = [
  { href: "/",           label: "صفحه اصلی" },
  { href: "/shop",       label: "فروشگاه" },
  { href: "/blog",       label: "بلاگ" },
  { href: "/contact-us", label: "ارتباط با ما" },
];

const socialLinks = [
  { href: "https://github.com/your-username",    src: "/images/github.png",    alt: "github" },
  { href: "https://instagram.com/your-username", src: "/images/instagram.png", alt: "instagram" },
  { href: "https://t.me/your-username",          src: "/images/telegram.png",  alt: "telegram" },
  { href: "https://wa.me/989122915000",          src: "/images/whatsapp.png",  alt: "whatsapp" },
];

const Footer = () => {
  const pathname = usePathname();

  // ✅ pathname را در state نگه می‌داریم تا از نوسان رندر مجدد جلوگیری شود
  const [stablePath, setStablePath] = useState(pathname);

  useEffect(() => {
    const timer = setTimeout(() => setStablePath(pathname), 150);
    return () => clearTimeout(timer);
  }, [pathname]);

  const isLinkActive = (href) => stablePath === href;

  return (
    <footer className="relative mt-20 text-zinc-900 overflow-hidden">

      {/* Background Image */}
      <div className="absolute inset-0">
        <Image
          src="/images/footer-bg.jpg"
          alt="footer background"
          fill
          sizes="100vw"
          className="object-cover"
          priority
        />
      </div>

      {/* Overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-[rgba(221,184,146,0.85)] to-[rgba(127,85,57,0.85)]" />

      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 lg:px-10 xl:px-20 py-12">

        {/* Top Section */}
        <div className="flex flex-col lg:flex-row justify-between gap-10 border-b border-white/30 pb-8">

          {/* Logo */}
          <div className="flex flex-col items-center lg:items-start text-center lg:text-right">
            <div className="flex items-center gap-3">
              <Image src="/images/brushes.png" alt="Logo" width={80} height={80} />
              <div>
                <h2 className="text-3xl font-Vazir-Bold">بیوتی شاپ</h2>
                <h4 className="font-Vazir-Medium text-sm mt-1">
                  فروشگاه لوازم آرایشی
                </h4>
              </div>
            </div>

            <p className="font-Vazir-Medium leading-8 mt-6 max-w-md lg:max-w-xl">
              لورم ایپسوم متن ساختگی با تولید سادگی نامفهوم از صنعت چاپ و ...
            </p>
          </div>

          {/* Blog Links */}
          <div className="flex flex-col">
            <h3 className="font-Vazir-Bold text-xl mb-4">آخرین مقالات</h3>

            <ul className="space-y-3 list-disc pr-5">
              {blogPosts.map((post) => (
                <li key={post.slug}>
                  <Link
                    href={`/blog/${post.slug}`}
                    className={`transition-colors duration-200 font-Vazir-Medium ${
                      isLinkActive(`/blog/${post.slug}`) ? "text-white" : ""
                    }`}
                  >
                    {post.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="flex flex-col lg:flex-row justify-between items-center gap-10 mt-8">

          {/* Menu */}
          <ul className="flex flex-wrap justify-center gap-6 font-Vazir-Medium">
            {menuLinks.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`transition-colors duration-200 ${
                    isLinkActive(item.href) ? "text-white" : ""
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          {/* Contact */}
          <div className="flex items-center gap-2 font-Vazir-Medium">
            <p>سوالی دارید؟</p>
                        <a href="tel:0912291500" className="font-Vazir-Bold text-white">
              ۰۹۱۲۲۹۱۵۰۰
            </a>
          </div>

          {/* Social */}
          <div className="flex flex-col items-center gap-3">
            <p className="text-sm font-Vazir-Medium">ما را در شبکه‌های اجتماعی دنبال کنید:</p>

            <div className="flex items-center gap-3">
              {socialLinks.map((social) => (
                <a
                  key={social.alt}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.alt}
                >
                  <Image src={social.src} alt={social.alt} width={28} height={28} />
                </a>
              ))}
            </div>
          </div>

        </div>
      </div>
    </footer>
  );
};

export default Footer;