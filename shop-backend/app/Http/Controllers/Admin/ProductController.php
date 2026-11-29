<?php
// app/Http/Controllers/Admin/ProductController.php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class ProductController extends Controller
{
    public function index(Request $request)
    {
        $query = Product::with(['category:id,title,slug', 'brand:id,name,slug']);

        // جستجو
        if ($search = $request->get('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('slug', 'like', "%{$search}%");
            });
        }

        // فیلتر دسته‌بندی
        if ($categoryId = $request->get('category_id')) {
            $query->where('category_id', $categoryId);
        }

        // فیلتر برند
        if ($brandId = $request->get('brand_id')) {
            $query->where('brand_id', $brandId);
        }

        // فیلتر وضعیت
        if ($request->has('is_active')) {
            $query->where('is_active', $request->boolean('is_active'));
        }

        if ($request->has('is_featured')) {
            $query->where('is_featured', $request->boolean('is_featured'));
        }

        // فیلتر موجودی
        if ($request->get('low_stock')) {
            $query->where('stock', '<', 10);
        }

        // مرتب‌سازی
        $sortBy = $request->get('sort_by', 'created_at');
        $sortDir = $request->get('sort_dir', 'desc');
        $query->orderBy($sortBy, $sortDir);
        $stats = Product::query()
    ->selectRaw('COUNT(*) as total')
    ->selectRaw('SUM(CASE WHEN stock > 0 THEN 1 ELSE 0 END) as in_stock')
    ->selectRaw('SUM(CASE WHEN is_featured = 1 THEN 1 ELSE 0 END) as featured')
   ->selectRaw('SUM(CASE WHEN sale_price IS NOT NULL AND sale_price > 0 AND sale_price < price THEN 1 ELSE 0 END) as discounted')
    ->first();

        $products = $query->paginate($request->get('per_page', 20));

        return response()->json([
            'success' => true,
            'data' => $products,
            'stats' => $stats,
        ]);
    }


public function store(Request $request)
{
    $validated = $request->validate([
        'name' => 'required|string|max:255',
        'slug' => 'nullable|string|max:255|unique:products,slug',
        'description' => 'nullable|string',
        'category_id' => 'required|exists:categories,id',
        'brand_id' => 'required|exists:brands,id',
        'price' => 'required|numeric|min:0',
        'sale_price' => 'nullable|numeric|min:0|lt:price',
       'stock' => 'required|integer|min:0',
        'rating' => 'nullable|numeric|min:0|max:5',
       'main_image' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:5120',
        'is_active' => 'sometimes|boolean',
        'is_featured' => 'sometimes|boolean',
        'badge' => 'nullable|string|max:50',
    ]);

    if ($request->hasFile('main_image')) {
        $validated['main_image'] = $request
            ->file('main_image')

            ->store('products', 'public');
    }

    if (empty($validated['slug'])) {
        $validated['slug'] = Str::slug($validated['name']) . '-' . rand(1000, 9999);
    }

    $product = Product::create($validated);

    return response()->json([
        'success' => true,
        'message' => 'محصول ایجاد شد',
        'data' => $product->load([
            'category:id,title',
            'brand:id,name',
        ]),
    ], 201);
}


    public function show(Product $product)
    {
        $product->load(['category', 'brand']);
        $product->loadCount('orderItems');

        return response()->json([
            'success' => true,
            'data' => $product,
        ]);
    }


public function update(Request $request, Product $product)
{
    $validated = $request->validate([
        'name' => 'sometimes|string|max:255',
        'slug' => 'sometimes|string|max:255|unique:products,slug,' . $product->id,
        'description' => 'nullable|string',
        'category_id' => 'sometimes|exists:categories,id',
        'brand_id' => 'sometimes|exists:brands,id',
        'price' => 'sometimes|numeric|min:0',
        'sale_price' => 'nullable|numeric|min:0',
        'stock' => 'sometimes|integer|min:0',
        'rating' => 'sometimes|nullable|numeric|min:0|max:5',
        'main_image' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:5120',
        'is_active' => 'sometimes|boolean',
        'is_featured' => 'sometimes|boolean',
        'badge' => 'nullable|string|max:50',
    ]);

    // بررسی قیمت تخفیف‌خورده
    $price = $validated['price'] ?? $product->price;

    if (
        isset($validated['sale_price']) &&
        $validated['sale_price'] !== null &&
        $validated['sale_price'] >= $price
    ) {
        return response()->json([
            'success' => false,
            'message' => 'قیمت تخفیف‌خورده باید کمتر از قیمت اصلی باشد',
        ], 422);
    }

    // ذخیره تصویر جدید، در صورت انتخاب
    if ($request->hasFile('main_image')) {
        $validated['main_image'] = $request
            ->file('main_image')
            ->store('products', 'public');
    } else {
        unset($validated['main_image']);
    }

    $product->update($validated);

    return response()->json([
        'success' => true,
        'message' => 'محصول با موفقیت ویرایش شد',
        'data' => $product->fresh()->load(['category', 'brand']),
    ]);
}


    public function destroy(Product $product)
    {
        if ($product->orderItems()->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'این محصول در سفارشات وجود دارد و قابل حذف نیست',
            ], 422);
        }

        $product->delete();

        return response()->json([
            'success' => true,
            'message' => 'محصول حذف شد',
        ]);
    }

    // تغییر وضعیت فعال/غیرفعال
    public function toggleActive(Product $product)
    {
        $product->update(['is_active' => !$product->is_active]);

        return response()->json([
            'success' => true,
            'message' => $product->is_active ? 'محصول فعال شد' : 'محصول غیرفعال شد',
            'data' => $product,
        ]);
    }

    // تغییر وضعیت ویژه
    public function toggleFeatured(Product $product)
    {
        $product->update(['is_featured' => !$product->is_featured]);

        return response()->json([
            'success' => true,
            'message' => $product->is_featured ? 'به محصولات ویژه اضافه شد' : 'از محصولات ویژه حذف شد',
            'data' => $product,
        ]);
    }

    // به‌روزرسانی موجودی
    public function updateStock(Request $request, Product $product)
    {
        $validated = $request->validate([
            'stock' => 'required|integer|min:0',
            'operation' => 'required|in:set,increment,decrement',
        ]);

    switch ($validated['operation']) {
    case 'set':
        $product->stock = $validated['stock'];
        $product->save();
        break;

    case 'increment':
        $product->increment('stock', $validated['stock']);
        break;

    case 'decrement':
        $product->decrement('stock', $validated['stock']);
        break;
}

        return response()->json([
            'success' => true,
            'message' => 'موجودی به‌روزرسانی شد',
            'data' => $product->fresh(),
        ]);
    }
}