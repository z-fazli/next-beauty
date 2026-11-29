"use client";

import { useEffect, useState, useRef } from "react";
import { useToast } from "@/context/ToastContext";
import {
  adminCategoriesAPI,
  adminBrandsAPI,
  adminProductsAPI,
  getImageUrl,
} from "@/lib/api";

export default function ProductForm({
  onCancel,
  onSuccess,
  initialProduct = null,
  isEdit = false,
}) {
  const toast = useToast();
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [errors, setErrors] = useState({});

  const [imagePreview, setImagePreview] = useState("");
  const imageInputRef = useRef(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category_id: "",
    brand_id: "",
    price: "",
    sale_price: "",
    stock: "",
    rating: "",
    main_image: null,
    is_active: true,
    is_featured: false,
    badge: "",
  });
  useEffect(() => {
    if (!initialProduct) return;

    setFormData({
      name: initialProduct.name || "",
      description: initialProduct.description || "",
      category_id: initialProduct.category_id || "",
      brand_id: initialProduct.brand_id || "",
      price: initialProduct.price || "",
      sale_price: initialProduct.sale_price || "",
      stock: initialProduct.stock ?? "",
      rating: initialProduct.rating ?? "",
      main_image: initialProduct.main_image || null,
      badge: initialProduct.badge || "",
      is_active: initialProduct.is_active ?? true,
      is_featured: initialProduct.is_featured ?? false,
    });

    if (initialProduct.main_image) {
      setImagePreview(getImageUrl(initialProduct.main_image));
    }
  }, [initialProduct]);

  // دریافت دسته‌بندی‌ها و برندها
  useEffect(() => {
    const fetchFormData = async () => {
      try {
        setLoading(true);
        setError("");

        const [categoriesRes, brandsRes] = await Promise.all([
          adminCategoriesAPI.getAll(),
          adminBrandsAPI.getAll(),
        ]);

        setCategories(categoriesRes.data.data.data || []);
        setBrands(brandsRes.data.data.data || []);
      } catch (err) {
        console.error("Error loading product form data:", err);

        setError(
          err.response?.data?.message ||
            "دریافت اطلاعات دسته‌بندی و برند با مشکل مواجه شد.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchFormData();
  }, []);

  // پاک‌سازی آدرس تصویر پیش‌نمایش
  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  // کلاس مشترک فیلدها
  const inputClass =
    "w-full p-3 rounded-xl border border-header bg-header3 text-btn font-Vazir-Medium text-sm outline-none transition-all duration-200 focus:border-btn focus:ring-2 focus:ring-btn/15";

  // تغییر مقادیر فرم
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: undefined,
    }));

    setError("");
    setSuccess("");
  };

  // انتخاب تصویر
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/jpg", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setError("فرمت تصویر باید JPG، JPEG، PNG یا WebP باشد.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("حجم تصویر نباید بیشتر از ۵ مگابایت باشد.");
      e.target.value = "";
      return;
    }

    setFormData((prev) => ({
      ...prev,
      main_image: file,
    }));

    setImagePreview(URL.createObjectURL(file));

    setErrors((prev) => ({
      ...prev,
      main_image: undefined,
    }));

    setError("");
    setSuccess("");
  };
  // حذف تصویر
  const handleRemoveImage = () => {
    setFormData((prev) => ({
      ...prev,
      main_image: null,
    }));

    setImagePreview("");

    if (imageInputRef.current) {
      imageInputRef.current.value = "";
    }

    setErrors((prev) => ({
      ...prev,
      main_image: "انتخاب تصویر محصول الزامی است.",
    }));
  };

  // ثبت محصول
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setErrors({});

    // در حالت افزودن، تصویر اجباری است
    // در حالت ویرایش، تصویر قبلی کافی است
    if (!isEdit && !formData.main_image) {
      setErrors({
        main_image: "انتخاب تصویر محصول الزامی است.",
      });
      return;
    }

    // بررسی قیمت تخفیف‌خورده
    if (
      formData.sale_price !== "" &&
      Number(formData.sale_price) >= Number(formData.price)
    ) {
      setErrors({
        sale_price: "قیمت تخفیف‌خورده باید کمتر از قیمت اصلی باشد.",
      });
      return;
    }

    try {
      setSubmitting(true);

      const productData = {
        name: formData.name.trim(),
        description: formData.description,
        category_id: formData.category_id,
        brand_id: formData.brand_id,
        price: formData.price,
        sale_price: formData.sale_price,
        stock: formData.stock,
        rating: formData.rating,
        is_active: formData.is_active,
        badge: formData.badge,
        is_featured: formData.is_featured,
      };

      // فقط اگر تصویر جدید انتخاب شده باشد ارسال می‌شود
      if (formData.main_image instanceof File) {
        productData.main_image = formData.main_image;
      }

      // تشخیص افزودن یا ویرایش
      const response = isEdit
        ? await adminProductsAPI.update(initialProduct.id, productData)
        : await adminProductsAPI.create(productData);

      toast.success(
        isEdit ? "محصول با موفقیت ویرایش شد." : "محصول با موفقیت ثبت شد.",
      );

      if (onSuccess) onSuccess(response.data);
    } catch (err) {
      console.error(
        isEdit ? "Error updating product:" : "Error creating product:",
        err,
      );

      const validationErrors = err.response?.data?.errors || {};
      setErrors(validationErrors);

      setError(
        err.response?.data?.message ||
          (isEdit
            ? "ویرایش محصول با مشکل مواجه شد. لطفاً اطلاعات را بررسی کنید."
            : "ثبت محصول با مشکل مواجه شد. لطفاً اطلاعات را بررسی کنید."),
      );
    } finally {
      setSubmitting(false);
    }
  };

  // نمایش وضعیت دریافت اطلاعات
  if (loading) {
    return (
      <div
        dir="rtl"
        className="p-8 text-center bg-body rounded-2xl text-btn font-Vazir-Medium"
      >
        در حال دریافت اطلاعات...
      </div>
    );
  }

  // خطای دریافت دسته‌بندی و برند
  if (error && categories.length === 0 && brands.length === 0) {
    return (
      <div dir="rtl" className="p-6 text-center bg-body rounded-2xl">
        <p className="text-red-700 mb-4 font-Vazir-Medium">{error}</p>

        <button
          type="button"
          onClick={() => window.location.reload()}
          className="px-5 py-2.5 rounded-xl bg-btn text-white font-Vazir-Bold text-sm hover:opacity-90 transition"
        >
          بارگذاری مجدد
        </button>
      </div>
    );
  }

  return (
    <form
      dir="rtl"
      onSubmit={(e) => {
        handleSubmit(e);
      }}
      onInvalidCapture={(e) => {}}
      className="w-full min-w-0 p-4 sm:p-5 lg:p-7 bg-header3 rounded-2xl border border-btnLink1 shadow-sm space-y-5 sm:space-y-6"
    >
      <div className="flex justify-end">
        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          className="px-4 py-2 rounded-xl bg-btnLink1 text-btn font-Vazir-Bold text-sm hover:opacity-90 transition disabled:opacity-50"
        >
          ← بازگشت به لیست محصولات
        </button>
      </div>
      {/* Header */}
      <div className="pb-4 border-b border-dotted border-white">
        <h2 className="text-xl font-Vazir-Bold text-btn">
          {isEdit ? "ویرایش محصول" : "افزودن محصول جدید"}
        </h2>

        <p className="mt-4 text-sm text-zinc-700 font-Vazir-Medium">
          {isEdit
            ? "اطلاعات محصول را ویرایش کنید."
            : "اطلاعات محصول جدید را وارد کنید."}
        </p>
      </div>

      {/* پیام موفقیت و خطا */}
      {success && (
        <div className="p-4 rounded-xl bg-body border border-btnLink1 text-btn font-Vazir-Medium text-sm">
          {success}
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-body border border-red-300 text-red-700 font-Vazir-Medium text-sm">
          {error}
        </div>
      )}

      {/* نام محصول */}
      <div className="space-y-2">
        <label className="block text-sm font-Vazir-Bold text-btn">
          نام محصول *
        </label>

        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          className={inputClass}
          placeholder="نام محصول را وارد کنید"
          required
        />

        {errors.name && (
          <p className="text-red-700 text-xs font-Vazir-Medium">
            {errors.name[0]}
          </p>
        )}
      </div>

      {/* توضیحات */}
      <div className="space-y-2">
        <label className="block text-sm font-Vazir-Bold text-btn">
          توضیحات محصول
        </label>

        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          rows={4}
          className={inputClass}
          placeholder="توضیحات محصول را وارد کنید"
        />
      </div>

      {/* دسته‌بندی و برند */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <div className="space-y-2">
          <label className="block text-sm font-Vazir-Bold text-btn">
            دسته‌بندی محصول *
          </label>

          <select
            name="category_id"
            value={formData.category_id}
            onChange={handleChange}
            className={inputClass}
            required
          >
            <option value="">انتخاب دسته‌بندی</option>

            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.title}
              </option>
            ))}
          </select>

          {errors.category_id && (
            <p className="text-red-700 text-xs font-Vazir-Medium">
              {errors.category_id[0]}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-Vazir-Bold text-btn">
            برند محصول *
          </label>

          <select
            name="brand_id"
            value={formData.brand_id}
            onChange={handleChange}
            className={inputClass}
            required
          >
            <option value="">انتخاب برند</option>

            {brands.map((brand) => (
              <option key={brand.id} value={brand.id}>
                {brand.name}
              </option>
            ))}
          </select>

          {errors.brand_id && (
            <p className="text-red-700 text-xs font-Vazir-Medium">
              {errors.brand_id[0]}
            </p>
          )}
        </div>
      </div>

      {/* قیمت و موجودی */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="space-y-2">
          <label className="block text-sm font-Vazir-Bold text-btn">
            قیمت اصلی *
          </label>

          <input
            type="number"
            name="price"
            value={formData.price}
            onChange={handleChange}
            min="0"
            className={inputClass}
            placeholder="قیمت"
            required
          />

          {errors.price && (
            <p className="text-red-700 text-xs font-Vazir-Medium">
              {errors.price[0]}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-Vazir-Bold text-btn">
            قیمت تخفیف‌خورده
          </label>

          <input
            type="number"
            name="sale_price"
            value={formData.sale_price}
            onChange={handleChange}
            min="0"
            className={inputClass}
            placeholder="قیمت با تخفیف"
          />

          {errors.sale_price && (
            <p className="text-red-700 text-xs font-Vazir-Medium">
              {errors.sale_price[0]}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-Vazir-Bold text-btn">
            موجودی انبار *
          </label>

          <input
            type="number"
            name="stock"
            value={formData.stock}
            onChange={handleChange}
            min="0"
            step="1"
            className={inputClass}
            placeholder="تعداد"
            required
          />

          {/* امتیاز محصول */}
          <div className="space-y-2">
            <label className="block text-sm font-Vazir-Bold text-btn">
              امتیاز محصول
            </label>

            <input
              type="number"
              name="rating"
              value={formData.rating}
              onChange={handleChange}
              min="0"
              max="5"
              step="0.1"
              className={inputClass}
              placeholder="مثلاً 4.5"
            />

            <p className="text-xs text-zinc-600 font-Vazir-Medium">
              امتیاز بین ۰ تا ۵
            </p>

            {errors.rating && (
              <p className="text-red-700 text-xs font-Vazir-Medium">
                {errors.rating[0]}
              </p>
            )}
          </div>

          {errors.stock && (
            <p className="text-red-700 text-xs font-Vazir-Medium">
              {errors.stock[0]}
            </p>
          )}
        </div>
      </div>

      {/* تصویر محصول */}
      {/* تصویر محصول */}
      <div className="space-y-3">
        <label className="block text-sm font-Vazir-Bold text-btn">
          تصویر اصلی محصول *
        </label>

        <input
          ref={imageInputRef}
          type="file"
          name="main_image"
          accept="image/jpeg,image/png,image/jpg,image/webp"
          onChange={handleImageChange}
          required={!formData.main_image}
          className="w-full p-3 rounded-xl border border-header bg-header3 text-btn font-Vazir-Medium text-sm file:ml-3 file:px-4 file:py-2 file:rounded-lg file:border-0 file:bg-btn file:text-white file:font-Vazir-Medium"
        />

        <p className="text-xs text-zinc-700 font-Vazir-Medium">
          فرمت‌های مجاز: JPG، JPEG، PNG و WebP | حداکثر حجم: ۵ مگابایت
        </p>

        {errors.main_image && (
          <p className="text-red-700 text-xs font-Vazir-Medium">
            {errors.main_image[0] || errors.main_image}
          </p>
        )}

        {imagePreview && (
          <div className="mt-4 p-4 rounded-xl bg-body border border-btnLink1">
            <p className="text-sm text-btn font-Vazir-Bold mb-3">
              پیش‌نمایش تصویر محصول:
            </p>

            <div className="flex flex-col sm:flex-row items-start gap-4">
              <img
                src={imagePreview}
                alt="پیش‌نمایش تصویر محصول"
                className="w-40 h-40 object-cover rounded-xl border border-btnLink1"
              />

              <div className="flex flex-col gap-3">
                <p className="text-xs text-zinc-700 font-Vazir-Medium">
                  تصویر انتخاب‌شده آماده ثبت است.
                </p>

                <button
                  type="button"
                  onClick={() => imageInputRef.current?.click()}
                  className="px-4 py-2 rounded-lg bg-btn text-white text-sm font-Vazir-Bold hover:opacity-90 transition"
                >
                  تغییر تصویر
                </button>

                <button
                  type="button"
                  onClick={handleRemoveImage}
                  className="px-4 py-2 rounded-lg border border-red-300 text-red-700 text-sm font-Vazir-Bold hover:bg-red-50 transition"
                >
                  حذف تصویر
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* وضعیت محصول */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="flex items-center gap-3 p-4 rounded-xl bg-body border border-btnLink1 cursor-pointer">
          <input
            type="checkbox"
            name="is_active"
            checked={formData.is_active}
            onChange={handleChange}
            className="w-4 h-4 accent-btn"
          />

          <span className="text-sm text-btn font-Vazir-Bold">
            محصول فعال باشد
          </span>
        </label>

        <label className="flex items-center gap-3 p-4 rounded-xl bg-body border border-btnLink1 cursor-pointer">
          <input
            type="checkbox"
            name="is_featured"
            checked={formData.is_featured}
            onChange={handleChange}
            className="w-4 h-4 accent-btn"
          />

          <span className="text-sm text-btn font-Vazir-Bold">
            محصول ویژه باشد
          </span>
        </label>
      </div>
      {/* نشان محصول */}
      <div className="space-y-2">
        <label className="block text-sm font-Vazir-Bold text-btn">
          نشان محصول
        </label>

        <select
          name="badge"
          value={formData.badge}
          onChange={handleChange}
          className={inputClass}
        >
          <option value="">بدون نشان</option>
          <option value="پرفروش">پرفروش</option>
          <option value="جدید">جدید</option>
          <option value="تخفیف ویژه">تخفیف ویژه</option>
          <option value="پیشنهاد ویژه">پیشنهاد ویژه</option>
        </select>

        <p className="text-xs text-zinc-600 font-Vazir-Medium">
          این نشان روی کارت محصول در فروشگاه نمایش داده می‌شود.
        </p>
      </div>

      {/* اطلاعات */}
      <div className="p-4 rounded-xl bg-body border border-btnLink1">
        <p className="text-sm text-btn font-Vazir-Medium">
          اطلاعات محصول پس از ثبت در دیتابیس Laravel ذخیره می‌شوند.
        </p>
      </div>

      {/* دکمه‌ها */}
      <div className="flex flex-col-reverse sm:flex-row gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          className="flex-1 py-3 rounded-xl bg-btnLink1 text-btn font-Vazir-Bold text-sm hover:opacity-90 transition disabled:opacity-50"
        >
          انصراف
        </button>

        <button
          type="submit"
          disabled={submitting}
          className="flex-1 py-3 rounded-xl bg-btn text-white font-Vazir-Bold text-sm hover:opacity-90 transition disabled:opacity-50"
        >
          {submitting
            ? isEdit
              ? "در حال ذخیره تغییرات..."
              : "در حال ثبت محصول..."
            : isEdit
              ? "ذخیره تغییرات"
              : "ثبت محصول"}
        </button>
      </div>
    </form>
  );
}
