
"use client";

import { useRouter } from "next/navigation";
import ProductForm from "@/components/admin/products/ProductForm";

export default function NewProductPage() {
  const router = useRouter();

  const handleCancel = () => {
    router.push("/admin/product");
  };

  const handleSuccess = () => {
    router.push("/admin/product");
    router.refresh();
  };

  return (
    <div className="container mx-auto py-6 px-4">
      <ProductForm
        onCancel={handleCancel}
        onSuccess={handleSuccess}
      />
    </div>
  );
}
