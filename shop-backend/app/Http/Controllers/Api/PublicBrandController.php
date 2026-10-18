<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Brand;
use App\Models\Product;
use Illuminate\Http\Request;

class PublicBrandController extends Controller
{
    private const MAX_PER_PAGE = 48;

    private const BRAND_FIELDS = [
        'id', 'name', 'slug', 'logo', 'description',
        'is_active', 'created_at', 'updated_at',
    ];

    private const PRODUCT_FIELDS = [
        'id', 'name', 'slug', 'description',
        'category_id', 'brand_id', 'price', 'sale_price',
        'stock', 'main_image', 'is_active', 'is_featured',
        'rating', 'badge', 'created_at', 'updated_at',
    ];

    private const SORTABLE = [
        'price_asc'  => ['price', 'asc'],
        'price_desc' => ['price', 'desc'],
        'rating'     => ['rating', 'desc'],
        'name'       => ['name', 'asc'],
        'latest'     => ['created_at', 'desc'],
    ];

    // ============================================
    // GET /api/brands
    // ============================================

    public function index(Request $request)
    {
        $query = Brand::query()
            ->select(self::BRAND_FIELDS)
            ->withCount(['products' => fn($q) => $q->where('is_active', true)])
            ->where('is_active', true);

        // فیلتر search
        if ($request->filled('search')) {
            $search = '%' . str_replace(['%', '_'], ['\%', '\_'], $request->search) . '%';
            $query->where('name', 'like', $search);
        }

        // فیلتر: فقط برندهایی که product دارن
        if ($request->boolean('with_products')) {
            $query->whereHas('products', fn($q) => $q->where('is_active', true));
        }

        $query->orderBy('name', 'asc')
              ->orderBy('id', 'asc');

        $brands = $query->get();

        return response()->json([
            'success' => true,
            'data'    => $brands,
        ]);
    }

    // ============================================
    // GET /api/brands/{slug}
    // ============================================

    public function show(string $slug)
    {
        $brand = Brand::query()
            ->select(self::BRAND_FIELDS)
            ->withCount(['products' => fn($q) => $q->where('is_active', true)])
            ->where('slug', $slug)
            ->where('is_active', true)
            ->firstOrFail();

        return response()->json([
            'success' => true,
            'data'    => $brand,
        ]);
    }

    // ============================================
    // GET /api/brands/{slug}/products
    // ============================================

    public function products(Request $request, string $slug)
    {
        $brand = Brand::query()
            ->select(self::BRAND_FIELDS)
            ->withCount(['products' => fn($q) => $q->where('is_active', true)])
            ->where('slug', $slug)
            ->where('is_active', true)
            ->firstOrFail();

        $query = Product::query()
            ->select(self::PRODUCT_FIELDS)
            ->with([
                'category:id,title,slug,image,in_menu,is_active',
                'brand:id,name,slug,logo,is_active',
            ])
            ->where('brand_id', $brand->id)
            ->where('is_active', true);

        // ─── فیلترها ─────────────────────────────────────────────
        if ($request->filled('search')) {
            $search = '%' . str_replace(['%', '_'], ['\%', '\_'], $request->search) . '%';
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', $search)
                  ->orWhere('description', 'like', $search);
            });
        }

        if ($request->filled('category_id')) {
            $query->where('category_id', (int) $request->category_id);
        }

        if ($request->filled('min_price')) {
            $query->where('price', '>=', (float) $request->min_price);
        }

        if ($request->filled('max_price')) {
            $query->where('price', '<=', (float) $request->max_price);
        }

        // ─── مرتب‌سازی ──────────────────────────────────────────
        $sort = $request->get('sort', 'latest');
        [$column, $direction] = self::SORTABLE[$sort] ?? ['created_at', 'desc'];
        $query->orderBy($column, $direction);

        // ─── Pagination ─────────────────────────────────────────
        $perPage = min($request->integer('per_page', 12), self::MAX_PER_PAGE);
        $products = $query->paginate($perPage)->withQueryString();

        return response()->json([
            'success' => true,
            'brand'   => $brand,
            'data'    => $products,
        ]);
    }
}