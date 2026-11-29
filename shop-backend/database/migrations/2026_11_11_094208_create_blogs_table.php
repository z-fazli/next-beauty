
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('blogs', function (Blueprint $table) {
            $table->id();

            $table->string('slug')->unique();
            $table->string('title');
            $table->string('image')->nullable();
            $table->string('caption')->nullable();

            $table->text('excerpt')->nullable();

            $table->string('subtitle1')->nullable();
            $table->longText('description1')->nullable();

            $table->string('subtitle2')->nullable();
            $table->longText('description2')->nullable();

            $table->boolean('is_published')->default(false);

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('blogs');
    }
};
