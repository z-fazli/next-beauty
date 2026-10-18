<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'slug',
        'description',
        'category_id',
        'brand_id',
        'price',
        'sale_price',
        'stock',
        'rating',
        'badge',
        'main_image',
        'is_active',
        'is_featured',
    ];

    protected $casts = [
        'price' => 'float',
    'sale_price' => 'float',
    'rating' => 'float',
    'stock' => 'integer',
    'is_active' => 'boolean',
    'is_featured' => 'boolean',
    ];

    // روابط
    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function brand()
    {
        return $this->belongsTo(Brand::class);
    }

    public function orderItems()
    {
        return $this->hasMany(OrderItem::class);
    }

    // محاسبه درصد تخفیف
    public function getDiscountPercentAttribute()
    {
        if ($this->sale_price && $this->price > $this->sale_price) {
            return round((($this->price - $this->sale_price) / $this->price) * 100);
        }
        return 0;
    }
}