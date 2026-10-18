<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            $table->foreignId('order_id')->constrained()->cascadeOnDelete();
            $table->string('payment_method');        // card / cod / wallet
            $table->decimal('amount', 15, 0);
            $table->string('status')->default('pending'); // pending / paid / failed
            $table->string('transaction_id')->nullable();
            $table->timestamp('paid_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            $table->dropConstrainedForeignId('order_id');
            $table->dropColumn([
                'payment_method', 'amount', 'status',
                'transaction_id', 'paid_at'
            ]);
        });
    }
};