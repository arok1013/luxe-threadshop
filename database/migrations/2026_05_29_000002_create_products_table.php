<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('products', function (Blueprint $blueprint) {
            $blueprint->id();
            $blueprint->string('name');
            $blueprint->string('slug')->unique();
            $blueprint->string('category')->nullable(); // compatibility with old frontend string value
            $blueprint->unsignedBigInteger('category_id')->nullable();
            $blueprint->decimal('price', 15, 2);
            $blueprint->decimal('original_price', 15, 2)->nullable();
            $blueprint->string('badge')->nullable();
            $blueprint->string('image')->nullable();
            $blueprint->json('images')->nullable();
            $blueprint->json('colors')->nullable();
            $blueprint->json('sizes')->nullable();
            $blueprint->integer('stock')->default(0);
            $blueprint->string('sku')->nullable();
            $blueprint->integer('weight')->default(0);
            $blueprint->text('description')->nullable();
            $blueprint->boolean('is_featured')->default(false);
            $blueprint->boolean('is_active')->default(true);
            $blueprint->timestamps();

            $blueprint->foreign('category_id')->references('id')->on('categories')->onDelete('set null');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
