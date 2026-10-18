// 📄 app/products/[id]/_components/RelatedProducts.jsx
import ProductCard from "@/components/product/ProductCard";

export default function RelatedProducts({ products }) {
  return (
    <div className="mt-16">
      <h3 className="text-2xl font-Vazir-Bold text-zinc-800 mb-6">
        محصولات مرتبط
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {products.map((product) => (
          <ProductCard key={product.slug} product={product} />
        ))}
      </div>
    </div>
  );
}