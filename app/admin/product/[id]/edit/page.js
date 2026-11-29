"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { adminProductsAPI } from "@/lib/api";
import ProductForm from "@/components/admin/products/ProductForm";

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id;

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await adminProductsAPI.getOne(id);

        setProduct(response.data.data);
        console.log("Product rating from API:", response.data.data.rating);
      } catch (err) {
        console.error("Error fetching product:", err);

        setError(
          err.response?.data?.message ||
            "دریافت اطلاعات محصول با مشکل مواجه شد."
        );
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchProduct();
    }
  }, [id]);

  const handleCancel = () => {
    router.push("/admin/product");
  };

  const handleSuccess = () => {
    router.push("/admin/product");
    router.refresh();
  };

  if (loading) {
    return (
      <div className="container mx-auto py-10 px-4 text-center text-btn font-Vazir-Medium">
        در حال دریافت اطلاعات محصول...
      </div>
    );
  }

  if (error || !product) {
    return (
      <div
        dir="rtl"
        className="container mx-auto py-10 px-4 text-center"
      >
        <div className="p-6 rounded-2xl bg-body border border-red-300">
          <p className="text-red-700 font-Vazir-Medium mb-4">
            {error || "محصول موردنظر پیدا نشد."}
          </p>

          <button
            type="button"
            onClick={() => router.back()}
            className="px-5 py-2.5 rounded-xl bg-btn text-white font-Vazir-Bold text-sm"
          >
            بازگشت
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 px-4">
      <ProductForm
        initialProduct={product}
        isEdit={true}
        onCancel={handleCancel}
        onSuccess={handleSuccess}
      />
    </div>
  );
}