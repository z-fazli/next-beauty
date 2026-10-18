<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class Category extends Model
{
    use HasFactory;

    /**
     * فیلدهای قابل پر شدن
     */
    protected $fillable = [
        'title',
        'slug',
        'image',
        'description',
        'in_menu',
        'is_active',
        'parent_id',
        'sort_order',
    ];

    /**
     * تبدیل نوع داده‌ها
     */
    protected $casts = [
        'in_menu'    => 'boolean',
        'is_active'  => 'boolean',
        'sort_order' => 'integer',
    ];

    // ============================================
    // Boot
    // ============================================

    protected static function booted(): void
    {
        static::saving(function (Category $category) {
            if (empty($category->slug) && !empty($category->title)) {
                $category->slug = static::generateUniqueSlug($category->title, $category->id);
            }
        });
    }

    /**
     * ساخت slug یکتا
     */
    public static function generateUniqueSlug(string $title, ?int $excludeId = null): string
    {
        $baseSlug = Str::slug($title);
        $slug = $baseSlug;
        $counter = 2;

        while (static::where('slug', $slug)
            ->when($excludeId, fn($q) => $q->where('id', '!=', $excludeId))
            ->exists()) {
            $slug = $baseSlug . '-' . $counter;
            $counter++;
        }

        return $slug;
    }

    // ============================================
    // Relations
    // ============================================

    /**
     * محصولات این دسته
     */
    public function products(): HasMany
    {
        return $this->hasMany(Product::class);
    }

    /**
     * محصولات فعال این دسته
     */
    public function activeProducts(): HasMany
    {
        return $this->hasMany(Product::class)->where('is_active', true);
    }

    /**
     * دسته والد
     */
    public function parent(): BelongsTo
    {
        return $this->belongsTo(Category::class, 'parent_id');
    }

    /**
     * زیردسته‌ها
     */
    public function children(): HasMany
    {
        return $this->hasMany(Category::class, 'parent_id')
            ->orderBy('sort_order', 'asc')
            ->orderBy('id', 'asc');
    }

    /**
     * زیردسته‌های فعال
     */
    public function activeChildren(): HasMany
    {
        return $this->hasMany(Category::class, 'parent_id')
            ->where('is_active', true)
            ->orderBy('sort_order', 'asc')
            ->orderBy('id', 'asc');
    }

    // ============================================
    // Scopes
    // ============================================

    /**
     * دسته‌های فعال
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    /**
     * دسته‌های اصلی (بدون والد)
     */
    public function scopeRoots($query)
    {
        return $query->whereNull('parent_id');
    }

    /**
     * دسته‌هایی که در منو نمایش داده می‌شن
     */
    public function scopeInMenu($query)
    {
        return $query->where('in_menu', true);
    }

    /**
     * مرتب‌سازی پیش‌فرض
     */
    public function scopeDefaultOrder($query)
    {
        return $query->orderBy('sort_order', 'asc')
                     ->orderBy('id', 'asc');
    }

    // ============================================
    // Accessors
    // ============================================

    /**
     * آیا این دسته ROOT هست؟ (بدون والد)
     */
    public function getIsRootAttribute(): bool
    {
        return is_null($this->parent_id);
    }

    /**
     * آیا این دسته دارای زیردسته است؟
     */
    public function getHasChildrenAttribute(): bool
    {
        if ($this->relationLoaded('children')) {
            return $this->children->isNotEmpty();
        }

        return $this->children()->exists();
    }

    /**
     * آیا این دسته دارای محصولات فعال است؟
     */
    public function getHasActiveProductsAttribute(): bool
    {
        if ($this->relationLoaded('active_products')) {
            return $this->active_products->isNotEmpty();
        }

        return $this->activeProducts()->exists();
    }
}