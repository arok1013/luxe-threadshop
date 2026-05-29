<?php

namespace App\Services;

use App\Models\Order;
use App\Models\Product;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Support\Facades\Http;

class GoogleSheetsService
{
    public function syncOrder(Order $order)
    {
        $webAppUrl = Setting::getValue('google_sheets_webhook_url');

        if (!$webAppUrl) {
            // Log warning if the webhook url is not set, but do not crash the order process
            logger()->warning('Google Sheets Web App Webhook URL is not configured in Settings.');
            return false;
        }

        // Format order items summary string
        $itemsText = $order->items->map(function ($item) {
            $variant = [];
            if ($item->variant_size) $variant[] = $item->variant_size;
            if ($item->variant_color_name) $variant[] = $item->variant_color_name;
            $variantStr = count($variant) > 0 ? " (" . implode('/', $variant) . ")" : "";
            return "{$item->product_name}{$variantStr} x{$item->quantity}";
        })->implode("\n");

        $payload = [
            'action' => 'sync_order',
            'order_id' => $order->id,
            'order_number' => $order->order_number,
            'customer_name' => $order->customer_name,
            'customer_phone' => $order->customer_phone,
            'customer_email' => $order->customer_email,
            'shipping_address' => "{$order->shipping_address}, {$order->shipping_city}, {$order->shipping_province} " . ($order->shipping_postal ?? ''),
            'items' => $itemsText,
            'shipping_notes' => $order->shipping_notes ?? '-',
            'subtotal' => (float) $order->subtotal,
            'shipping_cost' => (float) $order->shipping_cost,
            'discount_amount' => (float) $order->discount_amount,
            'total_amount' => (float) $order->total_amount,
            'status' => strtoupper($order->status),
            'payment_method' => strtoupper($order->payment_method),
            'created_at' => $order->created_at->toDateTimeString(),
        ];

        // Send POST request
        $response = Http::withHeaders([
            'Accept' => 'application/json',
            'Content-Type' => 'application/json',
        ])->post($webAppUrl, $payload);

        return $response->successful();
    }

    public function syncUser(User $user, string $event = 'saved')
    {
        $webAppUrl = Setting::getValue('google_sheets_webhook_url');

        if (!$webAppUrl) {
            logger()->warning('Google Sheets Web App Webhook URL is not configured in Settings.');
            return false;
        }

        $payload = [
            'action' => 'sync_user',
            'event' => $event,
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'email_verified_at' => optional($user->email_verified_at)->toDateTimeString(),
            'created_at' => optional($user->created_at)->toDateTimeString(),
            'updated_at' => optional($user->updated_at)->toDateTimeString(),
        ];

        $response = Http::withHeaders([
            'Accept' => 'application/json',
            'Content-Type' => 'application/json',
        ])->post($webAppUrl, $payload);

        return $response->successful();
    }

    public function syncProduct(Product $product, string $event = 'saved')
    {
        $webAppUrl = Setting::getValue('google_sheets_webhook_url');

        if (!$webAppUrl) {
            logger()->warning('Google Sheets Web App Webhook URL is not configured in Settings.');
            return false;
        }

        $payload = [
            'action' => 'sync_product',
            'event' => $event,
            'id' => $product->id,
            'name' => $product->name,
            'slug' => $product->slug,
            'category' => $product->category,
            'price' => (float) $product->price,
            'original_price' => $product->original_price !== null ? (float) $product->original_price : null,
            'badge' => $product->badge,
            'image' => $product->image,
            'images' => implode("\n", $product->images ?? []),
            'colors' => collect($product->colors ?? [])->map(function ($color) {
                return is_array($color) ? (($color['name'] ?? 'Color') . ' ' . ($color['hex'] ?? '')) : $color;
            })->implode("\n"),
            'sizes' => implode(', ', $product->sizes ?? []),
            'stock' => $product->stock,
            'sku' => $product->sku,
            'weight' => $product->weight,
            'description' => strip_tags($product->description ?? ''),
            'is_featured' => $product->is_featured ? 'TRUE' : 'FALSE',
            'is_active' => $product->is_active ? 'TRUE' : 'FALSE',
            'created_at' => optional($product->created_at)->toDateTimeString(),
            'updated_at' => optional($product->updated_at)->toDateTimeString(),
        ];

        $response = Http::withHeaders([
            'Accept' => 'application/json',
            'Content-Type' => 'application/json',
        ])->post($webAppUrl, $payload);

        return $response->successful();
    }
}
