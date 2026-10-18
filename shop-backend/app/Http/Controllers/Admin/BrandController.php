<?php
// app/Http/Controllers/Admin/BrandController.php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Brand;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class BrandController extends Controller
{
    public function index(Request $request)
    {
        $query = Brand::withCount('products');

        if ($search = $request->get('search')) {
            $query->where('name', 'like', "%{$search}%");
        }

        $brands = $query->latest()->paginate($request->get('per_page', 50));

        return response()->json([
            'success' => true,
            'data' => $brands,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:brands,name',
            'slug' => 'nullable|string|max:255|unique:brands,slug',
            'logo' => 'nullable|string|max:500',
            'description' => 'nullable|string',
            'is_active' => 'boolean',
        ]);

        if (empty($validated['slug'])) {
            $validated['slug'] = Str::slug($validated['name']);
        }

        $brand = Brand::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'برند ایجاد شد',
            'data' => $brand,
        ], 201);
    }

    public function show(Brand $brand)
    {
        $brand->loadCount('products');
        return response()->json([
            'success' => true,
            'data' => $brand,
        ]);
    }

    public function update(Request $request, Brand $brand)
    {
        $validated = $request->validate([
            'name' => 'sometimes|string|max:255|unique:brands,name,' . $brand->id,
            'slug' => 'sometimes|string|max:255|unique:brands,slug,' . $brand->id,
            'logo' => 'nullable|string|max:500',
            'description' => 'nullable|string',
            'is_active' => 'sometimes|boolean',
        ]);

        $brand->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'برند ویرایش شد',
            'data' => $brand->fresh(),
        ]);
    }

    public function destroy(Brand $brand)
    {
        if ($brand->products()->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'این برند دارای محصول است و قابل حذف نیست',
            ], 422);
        }

        $brand->delete();

        return response()->json([
            'success' => true,
            'message' => 'برند حذف شد',
        ]);
    }
}