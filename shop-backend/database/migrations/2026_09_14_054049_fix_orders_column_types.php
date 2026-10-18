<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            // ✅ تغییر به string (varchar 255) تا مقادیری مثل
            //    'pending', 'paid', 'failed', 'processing' جا بشوند
            $table->string('status', 50)->default('pending')->change();
            $table->string('payment_status', 50)->default('pending')->change();
            $table->string('payment_method', 50)->nullable()->change();
        });
    }

    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->string('status', 50)->default('pending')->change();
            $table->string('payment_status', 50)->default('pending')->change();
            $table->string('payment_method', 50)->nullable()->change();
        });
    }
};