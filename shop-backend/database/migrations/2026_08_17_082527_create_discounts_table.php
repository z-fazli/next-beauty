<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('discounts', function (Blueprint $table) {
            $table->id();
            $table->string('code')->unique();           // کد تخفیف
            $table->string('name');                     // نام
            $table->text('description')->nullable();    // توضیحات
            $table->enum('type', ['percentage', 'fixed']); // درصدی یا مبلغ ثابت
            $table->decimal('value', 12, 0);           // مقدار تخفیف
            $table->decimal('min_purchase', 12, 0)->nullable(); // حداقل خرید
            $table->decimal('max_discount', 12, 0)->nullable();  // حداکثر تخفیف
            $table->integer('usage_limit')->nullable(); // سقف استفاده کل
            $table->integer('used_count')->default(0);  // تعداد استفاده شده
            $table->integer('per_user_limit')->nullable(); // سقف هر کاربر
            $table->timestamp('starts_at')->nullable(); // شروع
            $table->timestamp('expires_at')->nullable(); // پایان
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('discounts');
    }
};