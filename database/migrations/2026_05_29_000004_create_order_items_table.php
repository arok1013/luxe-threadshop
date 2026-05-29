<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('order_items', function (Blueprint $blueprint) {
            $blueprint->id();
            $blueprint->unsignedBigInteger('order_id');
            $blueprint->unsignedBigInteger('product_id')->nullable();
            $blueprint->string('product_name');
            $blueprint->string('variant_size')->nullable();
            $blueprint->string('variant_color')->nullable();
            $blueprint->string('variant_color_name')->nullable();
            $blueprint->integer('quantity');
            $blueprint->decimal('unit_price', 15, 2);
            $blueprint->decimal('subtotal', 15, 2);
            $blueprint->timestamps();

            $blueprint->foreign('order_id')->references('id')->on('orders')->onDelete('cascade');
            $blueprint->foreign('product_id')->references('id')->on('products')->onDelete('set null');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('order_items');
    }
};
