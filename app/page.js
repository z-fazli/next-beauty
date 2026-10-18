

import Slider from "@/components/Slider";
import ProductMenu from "@/components/ProductsMenu";
import BestSellersProduct from "@/components/BestSellerProduct";
import BannerSection from "@/components/‌‌BannerSection";

import LatestProducts from "@/components/LatestProducts";
import BlogSection from "@/components/BlogSection";
import ServicesSection from "@/components/ServicesSection";

export default function Home() {
  return (
    <div>
      <Slider />
      <ProductMenu />
      <BestSellersProduct />
     <BannerSection/>
      <LatestProducts />
      <BlogSection />
      <ServicesSection />
    </div>
  );
}
