<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('categories', function (Blueprint $table) {
            // اضافه کردن in_menu اگه وجود نداره
            if (!Schema::hasColumn('categories', 'in_menu')) {
                $table->boolean('in_menu')->default(true)->after('description');
            }

            // اطمینان از sort_order
            if (!Schema::hasColumn('categories', 'sort_order')) {
                $table->integer('sort_order')->default(0)->after('parent_id');
            }
        });
    }

    public function down(): void
    {
        Schema::table('categories', function (Blueprint $table) {
            $table->dropColumn(['in_menu', 'sort_order']);
        });
    }
};