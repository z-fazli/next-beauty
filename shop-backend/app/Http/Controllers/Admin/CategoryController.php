<?php
// app/Http/Controllers/Admin/CategoryController.php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class CategoryController extends Controller
{
    public function index(Request $request)
    {
        $query = Category::withCount('products');

        if ($search = $request->get('search')) {
            $query->where('title', 'like', "%{$search}%");
        }

        $categories = $query->orderBy('sort_order')
            ->orderBy('id', 'desc')
            ->paginate($request->get('per_page', 50));

        return response()->json([
            'success' => true,
            'data' => $categories,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255|unique:categories,title',
            'slug' => 'nullable|string|max:255|unique:categories,slug',
            'image' => 'nullable|string|max:500',
            'is_active' => 'boolean',
            'in_menu' => 'boolean',
            'sort_order' => 'integer',
        ]);

        if (empty($validated['slug'])) {
            $validated['slug'] = Str::slug($validated['title']);
        }

        $category = Category::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'دسته‌بندی ایجاد شد',
            'data' => $category,
        ], 201);
    }

    public function show(Category $category)
    {
        $category->loadCount('products');
        return response()->json([
            'success' => true,
            'data' => $category,
        ]);
    }

    public function update(Request $request, Category $category)
    {
        $validated = $request->validate([
            'title' => 'sometimes|string|max:255|unique:categories,title,' . $category->id,
            'slug' => 'sometimes|string|max:255|unique:categories,slug,' . $category->id,
            'image' => 'nullable|string|max:500',
            'is_active' => 'sometimes|boolean',
            'in_menu' => 'sometimes|boolean',
            'sort_order' => 'sometimes|integer',
        ]);

        $category->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'دسته‌بندی ویرایش شد',
            'data' => $category->fresh(),
        ]);
    }

    public function destroy(Category $category)
    {
        if ($category->products()->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'این دسته‌بندی دارای محصول است و قابل حذف نیست',
            ], 422);
        }

        $category->delete();

        return response()->json([
            'success' => true,
            'message' => 'دسته‌بندی حذف شد',
        ]);
    }
}