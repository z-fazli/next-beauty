// app/admin/brand/page.js
import BrandList from "@/components/admin/BrandList";

export const metadata = {
  title: "مدیریت برندها | پنل ادمین",
};

export default function BrandPage() {
  return <BrandList />;
}