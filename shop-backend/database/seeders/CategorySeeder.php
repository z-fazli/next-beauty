<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            ['title' => 'کرم دست و صورت', 'slug' => 'cream', 'in_menu' => true, 'sort_order' => 1, 'is_active' => true],
            ['title' => 'رژ لب', 'slug' => 'lipstick', 'in_menu' => true, 'sort_order' => 2, 'is_active' => true],
            ['title' => 'ریمل و خط چشم', 'slug' => 'mascara', 'in_menu' => true, 'sort_order' => 3, 'is_active' => true],
            ['title' => 'پودر سایه آرایشی', 'slug' => 'eyeshadow', 'in_menu' => true, 'sort_order' => 4, 'is_active' => true],
            ['title' => 'لوازم جانبی', 'slug' => 'accessories', 'in_menu' => false, 'sort_order' => 5, 'is_active' => true],
        ];

        foreach ($categories as $category) {
            Category::updateOrCreate(
                ['slug' => $category['slug']],  // جستجو بر اساس slug
                $category                       // بقیه فیلدها
            );
        }
    }
}