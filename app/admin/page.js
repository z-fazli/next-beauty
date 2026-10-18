// app/admin/product/page.js
import ProductsList from "@/components/admin/products/ProductsList";

export const metadata = {
  title: "مدیریت محصولات | پنل ادمین",
};

export default function ProductsPage() {
  return(
    <div className="">
     <ProductsList />
    </div>
  )
}