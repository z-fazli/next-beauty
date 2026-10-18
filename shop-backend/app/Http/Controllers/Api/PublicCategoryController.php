<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Http\Request;

class PublicCategoryController extends Controller
{
    private const MAX_PER_PAGE = 48;

    private const CATEGORY_FIELDS = [
        'id', 'title', 'slug', 'image', 'description',
        'in_menu', 'is_active', 'parent_id', 'sort_order',
        'created_at', 'updated_at',
    ];

    private const CHILDREN_FIELDS = [
        'id', 'title', 'slug', 'image',
        'in_menu', 'is_active', 'parent_id', 'sort_order',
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
    // GET /api/categories
    // ============================================

    public function index(Request $request)
    {
        $categories = Category::query()
            ->select(self::CATEGORY_FIELDS)
            ->withCount(['products' => fn($q) => $q->where('is_active', true)])
            ->with(['children' => fn($q) => $q
                ->select(self::CHILDREN_FIELDS)
                ->where('is_active', true)
                ->orderBy('sort_order', 'asc')
                ->orderBy('id', 'asc')
            ])
            ->where('is_active', true)
            ->orderBy('sort_order', 'asc')
            ->orderBy('id', 'asc')
            ->get();

        return response()->json([
            'success' => true,
            'data'    => $categories,
        ]);
    }

    // ============================================
    // GET /api/categories/tree
    // ============================================

    public function tree()
    {
        $categories = Category::query()
            ->select(self::CATEGORY_FIELDS)
            ->withCount(['products' => fn($q) => $q->where('is_active', true)])
            ->where('is_active', true)
            ->orderBy('sort_order', 'asc')
            ->orderBy('id', 'asc')
            ->get();

        $tree = $this->buildTree($categories);

        return response()->json([
            'success' => true,
            'data'    => $tree,
        ]);
    }

    // ============================================
    // GET /api/categories/{slug}
    // ============================================

    public function show(string $slug)
    {
        $category = Category::query()
            ->select(self::CATEGORY_FIELDS)
            ->withCount(['products' => fn($q) => $q->where('is_active', true)])
            ->with(['children' => fn($q) => $q
                ->select(self::CHILDREN_FIELDS)
                ->where('is_active', true)
                ->orderBy('sort_order', 'asc')
                ->orderBy('id', 'asc')
            ])
            ->where('slug', $slug)
            ->where('is_active', true)
            ->firstOrFail();

        return response()->json([
            'success' => true,
            'data'    => $category,
        ]);
    }

    // ============================================
    // GET /api/categories/{slug}/products
    // ============================================

    public function products(Request $request, string $slug)
    {
        $category = Category::query()
            ->select(self::CATEGORY_FIELDS)
            ->where('slug', $slug)
            ->where('is_active', true)
            ->firstOrFail();

        $query = Product::query()
            ->select(self::PRODUCT_FIELDS)
            ->with([
                'category:id,title,slug,image,in_menu,is_active',
                'brand:id,name,slug,logo,is_active',
            ])
            ->where('category_id', $category->id)
            ->where('is_active', true);

        // ─── فیلترها ─────────────────────────────────────────────
        if ($request->filled('search')) {
            $search = '%' . str_replace(['%', '_'], ['\%', '\_'], $request->search) . '%';
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', $search)
                  ->orWhere('description', 'like', $search);
            });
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
            'success'  => true,
            'category' => $category,
            'data'     => $products,
        ]);
    }

    // ============================================
    // Private
    // ============================================

    /**
     * Build tree از flat collection
     * 
     * فقط 1 query به DB می‌زنه، بقیه در PHP انجام می‌شه
     * Recursive: هر تعداد سطح که باشه کار می‌کنه
     */
    private function buildTree($categories): array
    {
        // هر category رو با children خالی آماده می‌کنیم
        $categories->each(function ($category) {
            $category->children = [];
        });

        // Map برای دسترسی سریع با id
        $idMap = $categories->keyBy('id');

        $tree = [];
        foreach ($categories as $category) {
            if ($category->parent_id && isset($idMap[$category->parent_id])) {
                // زیردسته → به children والد اضافه می‌کنیم
                $idMap[$category->parent_id]->children[] = $category;
            } else {
                // ریشه → به tree اصلی اضافه می‌کنیم
                $tree[] = $category;
            }
        }

        return $tree;
    }
}