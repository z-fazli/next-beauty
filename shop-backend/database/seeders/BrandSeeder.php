<?php

namespace Database\Seeders;

use App\Models\Brand;
use Illuminate\Database\Seeder;

class BrandSeeder extends Seeder
{
    public function run(): void
    {
        $brands = [
            ['name' => 'میبلین', 'slug' => 'maybelline', 'is_active' => true],
            ['name' => 'لورال', 'slug' => 'loreal', 'is_active' => true],
            ['name' => 'مک', 'slug' => 'mac', 'is_active' => true],
            ['name' => 'چانل', 'slug' => 'chanel', 'is_active' => true],
            ['name' => 'بامبو', 'slug' => 'bamboo', 'is_active' => true],
            ['name' => 'هدی بیوتی', 'slug' => 'huda-beauty', 'is_active' => true],
        ];

        foreach ($brands as $brand) {
            // استفاده از name به جای slug
            Brand::updateOrCreate(
                ['name' => $brand['name']],
                $brand
            );
        }
    }
}