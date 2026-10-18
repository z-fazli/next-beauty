<?php

namespace Database\Seeders;

use App\Models\Product;
use App\Models\Brand;
use App\Models\Category;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        $products = [
            ['name' => 'کرم آبرسان روز', 'brand' => 'میبلین', 'price' => 1200000, 'image' => '/images/cream2.jpg', 'rating' => 4.5, 'category' => 'cream', 'inStock' => true],
            ['name' => 'کرم آبرسان شب', 'brand' => 'میبلین', 'price' => 1200000, 'image' => '/images/cream3.jpg', 'rating' => 5.0, 'category' => 'cream', 'inStock' => true],
            ['name' => 'کرم پودر آرایشی', 'brand' => 'بامبو', 'price' => 180000, 'image' => '/images/cream5.jpg', 'rating' => 4.0, 'category' => 'cream', 'inStock' => true, 'oldPrice' => 220000, 'badge' => '٪۲۰'],
            ['name' => 'ترمیم کننده پوست', 'brand' => 'هدی بیوتی', 'price' => 350000, 'image' => '/images/cream6.jpg', 'rating' => 4.2, 'category' => 'cream', 'inStock' => true],
            ['name' => 'ضد آفتاب بیرنگ', 'brand' => 'مک', 'price' => 950000, 'image' => '/images/cream9.jpg', 'rating' => 4.8, 'category' => 'cream', 'inStock' => true],
            ['name' => 'مرطوب کننده دست', 'brand' => 'لورال', 'price' => 290000, 'image' => '/images/cream8.jpg', 'rating' => 4.3, 'category' => 'cream', 'inStock' => false],
            ['name' => 'کرم ویتامین C', 'brand' => 'لورال', 'price' => 290000, 'image' => '/images/vitaminC.jpg', 'rating' => 4.3, 'category' => 'cream', 'inStock' => true],
            ['name' => 'روغن بادام', 'brand' => 'لورال', 'price' => 290000, 'image' => '/images/almondoil.jpg', 'rating' => 4.3, 'category' => 'cream', 'inStock' => true],
            ['name' => 'ریمل', 'brand' => 'چانل', 'price' => 700000, 'image' => '/images/remel1.jpg', 'category' => 'mascara', 'rating' => 4.5, 'inStock' => true],
            ['name' => 'ریمل', 'brand' => 'میبلین', 'price' => 900000, 'image' => '/images/remel2.jpg', 'rating' => 4.0, 'category' => 'mascara', 'inStock' => true],
            ['name' => 'ریمل', 'brand' => 'میبلین', 'price' => 700000, 'image' => '/images/remel1.jpg', 'rating' => 4.5, 'category' => 'mascara', 'inStock' => false],
            ['name' => 'ریمل', 'brand' => 'هدی بیوتی', 'price' => 900000, 'image' => '/images/remel2.jpg', 'rating' => 4.5, 'category' => 'mascara', 'inStock' => true],
            ['name' => 'سایه چشم', 'brand' => 'میبلین', 'price' => 1200000, 'image' => '/images/saye5.jpg', 'rating' => 4.5, 'category' => 'eyeshadow', 'inStock' => true, 'badge' => 'جدید'],
            ['name' => 'براش پودر', 'brand' => 'میبلین', 'price' => 1200000, 'image' => '/images/brush3.jpg', 'rating' => 5.0, 'category' => 'accessories', 'inStock' => true],
            ['name' => 'براش پودر', 'brand' => 'بامبو', 'price' => 180000, 'image' => '/images/brush4.jpg', 'rating' => 4.0, 'category' => 'accessories', 'inStock' => true],
            ['name' => 'سایه چشم', 'brand' => 'هدی بیوتی', 'price' => 350000, 'image' => '/images/saye2.jpg', 'rating' => 4.2, 'category' => 'eyeshadow', 'inStock' => true],
            ['name' => 'براش پودر', 'brand' => 'مک', 'price' => 950000, 'image' => '/images/brush2.jpg', 'rating' => 4.8, 'category' => 'accessories', 'inStock' => true],
            ['name' => 'براش پودر', 'brand' => 'لورال', 'price' => 290000, 'image' => '/images/brush1.jpg', 'rating' => 4.3, 'category' => 'accessories', 'inStock' => false],
            ['name' => 'پودر آرایشی', 'brand' => 'لورال', 'price' => 290000, 'image' => '/images/saye7.jpg', 'rating' => 4.3, 'category' => 'eyeshadow', 'inStock' => true],
            ['name' => 'سایه چشم', 'brand' => 'لورال', 'price' => 290000, 'image' => '/images/saye1.jpg', 'rating' => 4.3, 'category' => 'eyeshadow', 'inStock' => true],
            ['name' => 'رژ لب مایع مات میبلین', 'brand' => 'میبلین', 'price' => 250000, 'image' => '/images/lip3.jpg', 'rating' => 4.5, 'category' => 'lipstick', 'inStock' => true],
            ['name' => 'رژ لب جامد چانل شماره ۵', 'brand' => 'چانل', 'price' => 1200000, 'image' => '/images/lip2.jpg', 'rating' => 5.0, 'category' => 'lipstick', 'inStock' => true],
            ['name' => 'رژ لب بامبو ارگانیک', 'brand' => 'بامبو', 'price' => 180000, 'image' => '/images/lip8.jpg', 'rating' => 4.0, 'category' => 'lipstick', 'inStock' => true],
            ['name' => 'رژ لب هدی بیوتی', 'brand' => 'هدی بیوتی', 'price' => 350000, 'image' => '/images/lip13.jpg', 'rating' => 4.2, 'category' => 'lipstick', 'inStock' => false],
            ['name' => 'رژ لب مک کمات', 'brand' => 'مک', 'price' => 950000, 'image' => '/images/lip5.jpg', 'rating' => 4.8, 'category' => 'lipstick', 'inStock' => true, 'oldPrice' => 1500000, 'badge' => 'پرفروش'],
            ['name' => 'رژ لب لورال پاریس', 'brand' => 'لورال', 'price' => 290000, 'image' => '/images/lip6.jpg', 'rating' => 4.3, 'category' => 'lipstick', 'inStock' => true],
            ['name' => 'رژ لب لورال پاریس', 'brand' => 'لورال', 'price' => 290000, 'image' => '/images/lip1.jpg', 'rating' => 4.3, 'category' => 'lipstick', 'inStock' => true],
            ['name' => 'روغن آرگان', 'brand' => 'لورال', 'price' => 290000, 'image' => '/images/arganoil.jpg', 'rating' => 4.3, 'category' => 'cream', 'inStock' => true, 'oldPrice' => 1500000, 'badge' => 'پرفروش'],
            ['name' => 'مام اسپری', 'brand' => 'لورال', 'price' => 290000, 'image' => '/images/banner1.jpg', 'rating' => 4.3, 'category' => 'accessories', 'inStock' => true],
            ['name' => 'ضد چروک دور چشم', 'brand' => 'لورال', 'price' => 290000, 'image' => '/images/cream7.jpg', 'rating' => 4.3, 'category' => 'cream', 'inStock' => true],
            ['name' => 'ژل شستشوی صورت', 'brand' => 'لورال', 'price' => 290000, 'image' => '/images/cleanergel.jpg', 'rating' => 4.3, 'category' => 'accessories', 'inStock' => false],
        ];

        foreach ($products as $index => $product) {
            $brand = Brand::where('name', $product['brand'])->first();
            $category = Category::where('slug', $product['category'])->first();

            if (!$brand || !$category) {
                continue;
            }

            Product::create([
                'name' => $product['name'],
                'slug' => Str::slug($product['name']) . '-' . ($index + 1),
                'description' => null,
                'category_id' => $category->id,
                'brand_id' => $brand->id,
                'price' => $product['price'],
                'sale_price' => $product['oldPrice'] ?? null,
                'stock' => ($product['inStock'] ?? true) ? 10 : 0,
                'main_image' => $product['image'],
                'is_active' => true,
                'is_featured' => false,
                'rating' => $product['rating'] ?? 0,
                'badge' => $product['badge'] ?? null,
            ]);
        }
    }
}