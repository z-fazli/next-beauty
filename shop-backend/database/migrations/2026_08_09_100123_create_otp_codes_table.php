<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('otp_codes', function (Blueprint $table) {
            $table->id();
            $table->string('phone', 11)->index()->comment('شماره موبایل');
            $table->string('code', 6)->comment('کد ۶ رقمی');
            $table->timestamp('expires_at')->comment('زمان انقضا');
            $table->boolean('used')->default(false)->comment('استفاده شده؟');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('otp_codes');
    }
};