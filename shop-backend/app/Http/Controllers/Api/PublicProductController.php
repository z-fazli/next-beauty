<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;

class PublicProductController extends Controller
{
    /**
     * فیلدهای مجاز برای sort
     * key = نام query param, value = [column, direction]
     */
    private const SORTABLE_FIELDS = [
        'price_asc'  => ['price', 'asc'],
        'price_desc' => ['price', 'desc'],
        'rating'     => ['rating', 'desc'],
        'name'       => ['name', 'asc'],
        'latest'     => ['created_at', 'desc'],
    ];

    private const MAX_PER_PAGE = 48;

    /**
     * فیلدهای انتخابی برای product
     * فقط فیلدهایی که در DB تو وجود دارن
     */
    private const PRODUCT_FIELDS = [
        'id', 'name', 'slug', 'description',
        'category_id', 'brand_id', 'price', 'sale_price',
        'stock', 'main_image', 'is_active', 'is_featured',
        'rating', 'badge', 'created_at', 'updated_at',
    ];

    public function index(Request $request)
    {
        $query = Product::query()
            ->select(self::PRODUCT_FIELDS)
            ->with([
                'category:id,title,slug,image,in_menu,is_active',
                'brand:id,name,slug,logo,is_active',
            ])
            ->where('is_active', true);

        // ─── فیلترها ───────────────────────────────────────────────
        if ($request->filled('category_id')) {
            $query->where('category_id', (int) $request->category_id);
        }

        if ($request->filled('brand_id')) {
            $query->where('brand_id', (int) $request->brand_id);
        }

        if ($request->filled('brand_slug')) {
            $query->whereHas('brand', fn($q) => $q->where('slug', $request->brand_slug));
        }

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

        if ($request->boolean('featured_only')) {
            $query->where('is_featured', true);
        }

        // ─── مرتب‌سازی ─────────────────────────────────────────────
        $sort = $request->get('sort', 'latest');
        [$column, $direction] = self::SORTABLE_FIELDS[$sort] ?? ['created_at', 'desc'];
        $query->orderBy($column, $direction);

        // ─── Pagination ────────────────────────────────────────────
        $perPage = min($request->integer('per_page', 12), self::MAX_PER_PAGE);
        $products = $query->paginate($perPage)->withQueryString();

        return response()->json([
            'success' => true,
            'data'    => $products,
        ]);
    }

    public function featured(Request $request)
    {
        $limit = min($request->integer('limit', 8), 24);

        $products = Product::query()
            ->select(self::PRODUCT_FIELDS)
            ->with([
                'category:id,title,slug,image,in_menu,is_active',
                'brand:id,name,slug,logo,is_active',
            ])
            ->where('is_active', true)
            ->where('is_featured', true)
            ->orderBy('created_at', 'desc')
            ->take($limit)
            ->get();

        return response()->json([
            'success' => true,
            'data'    => $products,
        ]);
    }

    public function show(string $slug)
    {
        $product = Product::query()
            ->select(self::PRODUCT_FIELDS)
            ->with([
                'category:id,title,slug,image,in_menu,is_active',
                'brand:id,name,slug,logo,is_active',
            ])
            ->where('slug', $slug)
            ->where('is_active', true)
            ->firstOrFail();

        // محصولات مرتبط
        $related = Product::query()
            ->select(['id', 'name', 'slug', 'price', 'sale_price', 'stock', 'main_image', 'rating', 'badge'])
            ->with([
                'category:id,title,slug',
                'brand:id,name,slug,logo',
            ])
            ->where('category_id', $product->category_id)
            ->where('id', '!=', $product->id)
            ->where('is_active', true)
            ->orderBy('created_at', 'desc')
            ->take(4)
            ->get();

        return response()->json([
            'success' => true,
            'data'    => $product,
            'related' => $related,
        ]);
    }
}