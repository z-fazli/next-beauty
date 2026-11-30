<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use RuntimeException;

class UserSeeder extends Seeder
{
    public function run(): void
    {
     $adminEmail = config('seeding.admin_email');
     $adminPassword = config('seeding.admin_password');
     $testUserPassword = config('seeding.test_user_password');

        if (!$adminEmail || !$adminPassword || !$testUserPassword) {
            throw new RuntimeException(
                'ADMIN_EMAIL, ADMIN_PASSWORD and TEST_USER_PASSWORD must be set in the .env file.'
            );
        }

        // Admin account
        User::updateOrCreate(
            ['email' => $adminEmail],
            [
                'name' => 'Administrator',
                'phone' => '09123456789',
                'password' => Hash::make($adminPassword),
                'email_verified_at' => now(),
                'is_admin' => true,
                
            ]
        );

        // Test user account
        User::updateOrCreate(
            ['email' => 'user@shop.com'],
            [
                'name' => 'Test User',
                'phone' => '09987654321',
                'password' => Hash::make($testUserPassword),
                'email_verified_at' => now(),
                'is_admin' => false,
                
            ]
        );
    }
}
