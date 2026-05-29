<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $blueprint) {
            $blueprint->id();
            $blueprint->string('order_number')->unique();
            $blueprint->string('customer_name');
            $blueprint->string('customer_phone');
            $blueprint->string('customer_email')->nullable();
            $blueprint->text('shipping_address');
            $blueprint->string('shipping_city');
            $blueprint->string('shipping_province');
            $blueprint->string('shipping_postal')->nullable();
            $blueprint->text('shipping_notes')->nullable();
            $blueprint->decimal('subtotal', 15, 2);
            $blueprint->decimal('shipping_cost', 15, 2)->default(0);
            $blueprint->decimal('discount_amount', 15, 2)->default(0);
            $blueprint->decimal('total_amount', 15, 2);
            $blueprint->string('status')->default('pending'); // pending, paid, processing, shipped, delivered
            $blueprint->string('payment_method')->default('qris');
            $blueprint->string('payment_proof')->nullable();
            $blueprint->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
