<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Product;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Setting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Illuminate\Support\Str;

class StorefrontController extends Controller
{
    public function index()
    {
        $products = Product::where('is_featured', true)
            ->where('is_active', true)
            ->get();

        $categories = Category::where('is_active', true)
            ->orderBy('sort_order')
            ->get();

        $settings = Setting::getAll();

        return Inertia::render('Welcome', [
            'featuredProducts' => $products,
            'categories' => $categories,
            'settings' => $settings,
        ]);
    }

    public function shop()
    {
        $products = Product::where('is_active', true)->get();
        $categories = Category::where('is_active', true)->orderBy('sort_order')->get();
        $settings = Setting::getAll();

        return Inertia::render('Shop/Index', [
            'dbProducts' => $products,
            'dbCategories' => $categories,
            'settings' => $settings,
        ]);
    }

    public function show($slug)
    {
        $product = Product::where('slug', $slug)->firstOrFail();
        $settings = Setting::getAll();

        return Inertia::render('Shop/Show', [
            'dbProduct' => $product,
            'settings' => $settings,
        ]);
    }

    public function cart()
    {
        $settings = Setting::getAll();
        return Inertia::render('Cart/Index', [
            'settings' => $settings,
        ]);
    }

    public function checkout()
    {
        $settings = Setting::getAll();
        return Inertia::render('Checkout/Index', [
            'settings' => $settings,
        ]);
    }

    public function placeOrder(Request $request)
    {
        $request->validate([
            'customer_name' => 'required|string|max:255',
            'customer_phone' => 'required|string|max:50',
            'customer_email' => 'nullable|email|max:255',
            'shipping_address' => 'required|string',
            'shipping_city' => 'required|string|max:255',
            'shipping_province' => 'required|string|max:255',
            'shipping_postal' => 'nullable|string|max:20',
            'shipping_notes' => 'nullable|string',
            'subtotal' => 'required|numeric',
            'shipping_cost' => 'required|numeric',
            'discount_amount' => 'required|numeric',
            'total_amount' => 'required|numeric',
            'payment_method' => 'required|string',
            'payment_proof' => 'nullable|string',
            'items' => 'required|array|min:1',
        ]);

        try {
            $order = DB::transaction(function () use ($request) {
                // Generate order number ORD-YYYYMMDD-XXX
                $today = date('Ymd');
                $countToday = Order::whereDate('created_at', today())->count() + 1;
                $orderNumber = 'ORD-' . $today . '-' . str_pad($countToday, 3, '0', STR_PAD_LEFT);

                // Create Order
                $order = Order::create([
                    'order_number' => $orderNumber,
                    'customer_name' => $request->customer_name,
                    'customer_phone' => $request->customer_phone,
                    'customer_email' => $request->customer_email,
                    'shipping_address' => $request->shipping_address,
                    'shipping_city' => $request->shipping_city,
                    'shipping_province' => $request->shipping_province,
                    'shipping_postal' => $request->shipping_postal,
                    'shipping_notes' => $request->shipping_notes,
                    'subtotal' => $request->subtotal,
                    'shipping_cost' => $request->shipping_cost,
                    'discount_amount' => $request->discount_amount,
                    'total_amount' => $request->total_amount,
                    'status' => 'pending',
                    'payment_method' => $request->payment_method,
                    'payment_proof' => $request->payment_proof,
                ]);

                // Create Order Items and decrease product stock
                foreach ($request->items as $item) {
                    OrderItem::create([
                        'order_id' => $order->id,
                        'product_id' => $item['product_id'],
                        'product_name' => $item['product_name'],
                        'variant_size' => $item['variant_size'] ?? null,
                        'variant_color' => $item['variant_color'] ?? null,
                        'variant_color_name' => $item['variant_color_name'] ?? null,
                        'quantity' => $item['quantity'],
                        'unit_price' => $item['unit_price'],
                        'subtotal' => $item['subtotal'],
                    ]);

                    // Update stock
                    $product = Product::find($item['product_id']);
                    if ($product) {
                        $product->stock = max(0, $product->stock - $item['quantity']);
                        $product->save();
                    }
                }

                return $order;
            });

            // Trigger Google Sheets Synchronization asynchronously/synchronously
            try {
                app(\App\Services\GoogleSheetsService::class)->syncOrder($order);
            } catch (\Exception $e) {
                // Log and continue if sheet sync fails so customer is not blocked
                logger()->error('Google Sheets Sync Failed: ' . $e->getMessage());
            }

            return response()->json([
                'success' => true,
                'order' => $order->load('items'),
                'message' => 'Pesanan berhasil disimpan.',
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Gagal menyimpan pesanan: ' . $e->getMessage(),
            ], 500);
        }
    }
}
