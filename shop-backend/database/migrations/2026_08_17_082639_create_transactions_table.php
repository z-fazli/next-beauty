<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('transactions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained()->onDelete('cascade');
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->string('transaction_id')->unique()->nullable(); // شناسه درگاه
            $table->string('reference_id')->nullable();             // شناسه پیگیری
            $table->decimal('amount', 12, 0);                      // مبلغ
            $table->enum('status', ['pending', 'success', 'failed', 'refunded'])->default('pending');
            $table->enum('method', ['online', 'cash', 'wallet', 'card'])->default('online');
            $table->text('description')->nullable();
            $table->json('gateway_response')->nullable();          // پاسخ درگاه
            $table->timestamp('paid_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('transactions');
    }
};