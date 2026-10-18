<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // ===============================================
        //  اضافه کردن ستون‌های جدول orders
        // ===============================================
        Schema::table('orders', function (Blueprint $table) {
            // کاربر و آدرس
            $table->foreignId('user_id')->nullable()->after('id')->constrained('users')->onDelete('cascade');
            $table->foreignId('address_id')->nullable()->after('user_id')->constrained('addresses')->onDelete('set null');
            
            // شماره سفارش
            $table->string('order_number')->unique()->nullable()->after('address_id');
            
            // مبالغ
            $table->decimal('total_amount', 12, 0)->default(0)->after('order_number');
            $table->decimal('discount_amount', 12, 0)->default(0)->after('total_amount');
            $table->decimal('shipping_cost', 12, 0)->default(0)->after('discount_amount');
            $table->decimal('final_amount', 12, 0)->default(0)->after('shipping_cost');
            
            // وضعیت‌ها
            $table->enum('status', ['pending', 'processing', 'shipped', 'delivered', 'cancelled', 'completed'])
                  ->default('pending')->after('final_amount');
            $table->enum('payment_status', ['unpaid', 'paid', 'refunded', 'failed'])
                  ->default('unpaid')->after('status');
            
            // یادداشت
            $table->text('notes')->nullable()->after('payment_status');
        });

        // ===============================================
        //  اضافه کردن ستون‌های جدول order_items
        // ===============================================
        Schema::table('order_items', function (Blueprint $table) {
            $table->foreignId('order_id')->nullable()->after('id')->constrained('orders')->onDelete('cascade');
            $table->foreignId('product_id')->nullable()->after('order_id')->constrained('products')->onDelete('set null');
            $table->string('product_name')->nullable()->after('product_id');
            $table->string('product_image')->nullable()->after('product_name');
            $table->integer('quantity')->default(1)->after('product_image');
            $table->decimal('price', 12, 0)->default(0)->after('quantity');
            $table->decimal('total', 12, 0)->default(0)->after('price');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('order_items', function (Blueprint $table) {
            $table->dropForeign(['order_id']);
            $table->dropForeign(['product_id']);
            $table->dropColumn([
                'order_id', 'product_id', 'product_name', 
                'product_image', 'quantity', 'price', 'total'
            ]);
        });

        Schema::table('orders', function (Blueprint $table) {
            $table->dropForeign(['user_id']);
            $table->dropForeign(['address_id']);
            $table->dropColumn([
                'user_id', 'address_id', 'order_number',
                'total_amount', 'discount_amount', 'shipping_cost', 'final_amount',
                'status', 'payment_status', 'notes'
            ]);
        });
    }
};