<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        // ⭐ ادمین اصلی - با role و is_admin
        User::updateOrCreate(
            ['email' => 'admin@shop.com'],
            [
                'name' => 'ادمین',
                'phone' => '09123456789',
                'password' => Hash::make('12345678'),
                'email_verified_at' => now(),
                'is_admin' => true,           // ⭐ اضافه شد
                'role' => 'admin',            // ⭐ اضافه شد
            ]
        );

        // کاربر عادی
        User::updateOrCreate(
            ['email' => 'user@shop.com'],
            [
                'name' => 'کاربر تست',
                'phone' => '09987654321',
                'password' => Hash::make('12345678'),
                'email_verified_at' => now(),
                'is_admin' => false,          // ⭐ اضافه شد
                'role' => 'user',             // ⭐ اضافه شد
            ]
        );
    }
}