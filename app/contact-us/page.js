// app/contact-us/page.jsx
"use client";

import { useState } from "react";
import Image from "next/image";
import { FaEnvelope, FaMapMarkerAlt, FaPhoneAlt } from "react-icons/fa";
import instaIcon from "@/public/images/instagram.png";
import telegramIcon from "@/public/images/telegram.png";
import whatsappIcon from "@/public/images/whatsapp.png";
import { contactAPI } from "@/lib/api";
import { useToast } from "@/context/ToastContext";
import { useConfirm } from "@/context/ConfirmContext";

// ════════════════════════════════════════════════════
//  ⚙️ اطلاعات تماس — فقط این بخش را ویرایش کنید
// ════════════════════════════════════════════════════
const CONTACT_INFO = {
  address: "تهران، میدان انقلاب اسلامی، خیابان کارگر شمالی",
  phone: "021-33566615",
  email: "shopbeauty@gmail.com",
  instagram: "https://instagram.com/your_instagram",
  telegram: "https://t.me/your_telegram",
  whatsapp: "https://wa.me/989121234567",
};

const INFO_ITEMS = [
  { label: "آدرس", value: CONTACT_INFO.address, icon: FaMapMarkerAlt, ltr: false },
  { label: "شماره تلفن", value: CONTACT_INFO.phone, icon: FaPhoneAlt, ltr: true },
  { label: "ایمیل", value: CONTACT_INFO.email, icon: FaEnvelope, ltr: true },
];

const SOCIAL_LINKS = [
  { icon: instaIcon, href: CONTACT_INFO.instagram, alt: "اینستاگرام" },
  { icon: telegramIcon, href: CONTACT_INFO.telegram, alt: "تلگرام" },
  { icon: whatsappIcon, href: CONTACT_INFO.whatsapp, alt: "واتساپ" },
];

// ════════════════════════════════════════════════════
//  محتوای صفحه
// ════════════════════════════════════════════════════
function ContactUsContent() {
  const toast = useToast();
  const confirm = useConfirm();

  const [form, setForm] = useState({
    name: "",
    last_name: "",
    phone: "",
    email: "",
    message: "",
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // ────────────────────────────────────────
  //  Handlers
  // ────────────────────────────────────────

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = "نام الزامی است";
    if (!form.last_name.trim()) errs.last_name = "نام خانوادگی الزامی است";
    if (!form.phone.trim()) {
      errs.phone = "شماره تماس الزامی است";
    } else if (form.phone.trim().length < 10) {
      errs.phone = "شماره تماس معتبر نیست";
    }
    if (
      form.email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
    ) {
      errs.email = "ایمیل معتبر نیست";
    }
    if (!form.message.trim()) {
      errs.message = "متن پیام الزامی است";
    } else if (form.message.trim().length < 5) {
      errs.message = "متن پیام باید حداقل ۵ کاراکتر باشد";
    }
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      toast.error("لطفاً خطاهای فرم را بررسی کنید");
      return;
    }

    // ✅ مرحله ۱: دیالوگ تأیید — دقیقاً مثل Favorites
    const ok = await confirm({
      title: "ارسال پیام",
      message: "آیا از ارسال این پیام مطمئن هستید؟",
      confirmText: "بله، ارسال کن",
      cancelText: "انصراف",
      variant: "default",
    });

    if (!ok) return;

    // ✅ مرحله ۲: ارسال + توستر
    setLoading(true);
    try {
      await contactAPI.send({
        name: form.name.trim(),
        last_name: form.last_name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim() || null,
        message: form.message.trim(),
      });

      toast.success("پیام شما با موفقیت ارسال شد. به‌زودی با شما تماس خواهیم گرفت.");
      setForm({ name: "", last_name: "", phone: "", email: "", message: "" });
      setErrors({});
    } catch (err) {
      console.error("خطا در ارسال پیام:", err);

      if (err.response?.status === 422) {
        const serverErrors = err.response.data?.errors || {};
        const mapped = {};
        Object.entries(serverErrors).forEach(([key, msgs]) => {
          mapped[key] = Array.isArray(msgs) ? msgs : msgs;
        });
        setErrors(mapped);
        toast.error("لطفاً خطاهای فرم را بررسی کنید");
      } else if (err.response?.status === 500) {
        toast.error("خطای سرور در ارسال پیام. لطفاً بعدا دوباره تلاش کنید.");
      } else if (!err.response) {
        toast.error("اتصال به سرور برقرار نشد. لطفاً اینترنت خود را بررسی کنید.");
      } else {
        toast.error(err.response?.data?.message || "خطا در ارسال پیام");
      }
    } finally {
      setLoading(false);
    }
  };

  // ────────────────────────────────────────
  //  Helper
  // ────────────────────────────────────────
  const inputClass = (field) =>
    `w-full h-11 border px-4 rounded-lg font-Vazir-Medium text-gray-700 outline-none transition placeholder:text-gray-400 ${
      errors[field]
        ? "border-red-400 bg-red-50 focus:border-red-500"
        : "border-gray-300 focus:border-btn"
    }`;

  // ============================================
  //  Render
  // ============================================
  return (
    <main className="container mx-auto px-4 py-10 font-Vazir-Medium">
      {/* ── هدر (همان سبک Favorites) ── */}
      <div className="flex justify-between items-end mb-8 border-b border-gray-200 pb-4">
        <div>
          <h1 className="text-xl sm:text-3xl font-Vazir-Bold text-gray-800 mb-2 flex items-center gap-2">
            <FaEnvelope className="text-btn" />
            ارتباط با ما
          </h1>
          <p className="text-gray-500 text-xs sm:text-sm">
            سؤالی دارید یا نیاز به راهنمایی دارید؟ از طریق فرم زیر یا اطلاعات تماس با ما در ارتباط باشید.
          </p>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row items-stretch gap-6 lg:gap-10">

        {/* ── ستون اطلاعات تماس ── */}
        <div className="w-full lg:w-2/5 flex flex-col gap-6">
          <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm">
            <h2 className="font-Vazir-Bold text-2xl text-btn mb-6">اطلاعات تماس</h2>

            <div className="space-y-5">
              {INFO_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="flex items-start gap-3">
                    <div className="size-9 rounded-full bg-header3 flex items-center justify-center shrink-0 mt-0.5">
                      <Icon className="text-btn text-sm" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-Vazir-Bold text-sm text-gray-800">{item.label}</p>
                      <p
                        className="font-Vazir-Medium text-sm text-gray-600 mt-0.5 break-words"
                        dir={item.ltr ? "ltr" : undefined}
                      >
                        {item.value}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* شبکه‌های اجتماعی */}
          <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm">
            <h2 className="font-Vazir-Bold text-lg text-gray-800 mb-4">شبکه‌های اجتماعی</h2>
            <div className="flex items-center gap-4">
              {SOCIAL_LINKS.map((social) => (
                <a
                  key={social.alt}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="size-11 rounded-full bg-header3 flex items-center justify-center hover:bg-btn hover:scale-110 transition-all duration-300"
                  aria-label={social.alt}
                  title={social.alt}
                >
                  <Image
                    src={social.icon}
                    alt={social.alt}
                    width={24}
                    height={24}
                    className="object-contain"
                  />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* ── ستون فرم ── */}
        <div className="w-full lg:w-3/5">
          <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm">
            <h2 className="font-Vazir-Bold text-2xl text-btn mb-6">فرم ارسال پیام</h2>

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {/* ردیف ۱: نام + نام خانوادگی */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-name" className="block font-Vazir-Medium text-sm text-gray-700 mb-1.5">
                    نام <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="نام شما"
                    autoComplete="given-name"
                    className={inputClass("name")}
                  />
                  {errors.name && (
                    <p className="text-red-500 text-xs font-Vazir-Medium mt-1">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="contact-last-name" className="block font-Vazir-Medium text-sm text-gray-700 mb-1.5">
                    نام خانوادگی <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="contact-last-name"
                    type="text"
                    name="last_name"
                    value={form.last_name}
                    onChange={handleChange}
                    placeholder="نام خانوادگی"
                    autoComplete="family-name"
                    className={inputClass("last_name")}
                  />
                  {errors.last_name && (
                    <p className="text-red-500 text-xs font-Vazir-Medium mt-1">{errors.last_name}</p>
                  )}
                </div>
              </div>

              {/* ردیف ۲: تلفن + ایمیل */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-phone" className="block font-Vazir-Medium text-sm text-gray-700 mb-1.5">
                    شماره تماس <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="09121234567"
                    dir="ltr"
                    autoComplete="tel"
                    className={`${inputClass("phone")} text-left`}
                  />
                  {errors.phone && (
                    <p className="text-red-500 text-xs font-Vazir-Medium mt-1">{errors.phone}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="contact-email" className="block font-Vazir-Medium text-sm text-gray-700 mb-1.5">
                    ایمیل <span className="text-gray-400 font-Vazir-Medium text-xs">(اختیاری)</span>
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="example@email.com"
                    dir="ltr"
                    autoComplete="email"
                    className={`${inputClass("email")} text-left`}
                  />
                  {errors.email && (
                    <p className="text-red-500 text-xs font-Vazir-Medium mt-1">{errors.email}</p>
                  )}
                </div>
              </div>

              {/* ردیف ۳: متن پیام */}
              <div>
                <label htmlFor="contact-message" className="block font-Vazir-Medium text-sm text-gray-700 mb-1.5">
                  متن پیام <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  value={form.message}
                  onChange={handleChange}
                  placeholder="پیام خود را بنویسید..."
                  className={`w-full border px-4 py-3 rounded-lg font-Vazir-Medium text-gray-700 outline-none transition resize-none placeholder:text-gray-400 ${
                    errors.message
                      ? "border-red-400 bg-red-50 focus:border-red-500"
                      : "border-gray-300 focus:border-btn"
                  }`}
                />
                {errors.message && (
                  <p className="text-red-500 text-xs font-Vazir-Medium mt-1">{errors.message}</p>
                )}
              </div>

              {/* دکمه ارسال */}
              <button
                type="submit"
                disabled={loading}
                className="w-full sm:w-auto px-6 py-3 bg-btn text-white rounded-full font-Vazir-Bold hover:bg-header transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-2"
              >
                {loading ? (
                  <>
                    <span className="size-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    در حال ارسال...
                  </>
                ) : (
                  "ارسال پیام"
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}

// ════════════════════════════════════════════════════
//  صفحه
// ════════════════════════════════════════════════════
export default function ContactUsPage() {
  return <ContactUsContent />;
}