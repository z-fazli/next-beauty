// 📄 app/products/[id]/not-found.jsx
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-4" dir="rtl">
      <h1 className="text-6xl font-Vazir-Bold text-zinc-300 mb-4">۴۰۴</h1>
      <p className="text-xl font-Vazir-Medium text-zinc-700 mb-6">
        محصول مورد نظر یافت نشد
      </p>
      <Link
        href="/shop"
        className="bg-btn text-white px-6 py-3 rounded-xl font-Vazir-Bold hover:opacity-90 transition"
      >
        بازگشت به فروشگاه
      </Link>
    </div>
  );
}