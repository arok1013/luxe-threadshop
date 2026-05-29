<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Product;
use App\Models\Order;
use App\Models\Setting;
use App\Models\User;
use App\Services\GoogleSheetsService;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;

class AdminController extends Controller
{
    // Inertia Views
    public function dashboard()
    {
        $products = Product::all();
        $categories = Category::orderBy('sort_order')->get();
        $orders = Order::with('items')->orderBy('created_at', 'desc')->get();
        $settings = Setting::getAll();

        return Inertia::render('Admin/Dashboard', [
            'dbProducts' => $products,
            'dbCategories' => $categories,
            'dbOrders' => $orders,
            'settings' => $settings,
        ]);
    }

    public function products()
    {
        $products = Product::all();
        $categories = Category::orderBy('sort_order')->get();
        $settings = Setting::getAll();

        return Inertia::render('Admin/Products/Index', [
            'dbProducts' => $products,
            'dbCategories' => $categories,
            'settings' => $settings,
        ]);
    }

    public function productsCreate()
    {
        $categories = Category::orderBy('sort_order')->get();
        $settings = Setting::getAll();

        return Inertia::render('Admin/Products/Form', [
            'dbCategories' => $categories,
            'settings' => $settings,
            'productId' => null,
        ]);
    }

    public function productsEdit($id)
    {
        $categories = Category::orderBy('sort_order')->get();
        $product = Product::findOrFail($id);
        $settings = Setting::getAll();

        return Inertia::render('Admin/Products/Form', [
            'dbCategories' => $categories,
            'dbProduct' => $product,
            'settings' => $settings,
            'productId' => (int) $id,
        ]);
    }

    public function categories()
    {
        $categories = Category::orderBy('sort_order')->get();
        $settings = Setting::getAll();

        return Inertia::render('Admin/Categories/Index', [
            'dbCategories' => $categories,
            'settings' => $settings,
        ]);
    }

    public function orders()
    {
        $orders = Order::with('items')->orderBy('created_at', 'desc')->get();
        $settings = Setting::getAll();

        return Inertia::render('Admin/Orders/Index', [
            'dbOrders' => $orders,
            'settings' => $settings,
        ]);
    }

    public function reports()
    {
        $products = Product::all();
        $orders = Order::with('items')->get();
        $settings = Setting::getAll();

        return Inertia::render('Admin/Reports/Index', [
            'dbProducts' => $products,
            'dbOrders' => $orders,
            'settings' => $settings,
        ]);
    }

    public function settings()
    {
        $settings = Setting::getAll();

        return Inertia::render('Admin/Settings/Index', [
            'settings' => $settings,
        ]);
    }

    // CRUD API Endpoints
    public function saveProduct(Request $request)
    {
        $request->merge([
            'original_price' => $request->input('original_price', $request->input('originalPrice')),
            'weight' => $request->input('weight') ?? 0,
        ]);

        $data = $request->validate([
            'id' => 'nullable|integer',
            'name' => 'required|string|max:255',
            'price' => 'required|numeric',
            'original_price' => 'nullable|numeric',
            'badge' => 'nullable|string',
            'image' => 'nullable|string',
            'images' => 'nullable|array',
            'colors' => 'nullable|array',
            'sizes' => 'nullable|array',
            'stock' => 'required|integer',
            'sku' => 'nullable|string',
            'weight' => 'required|integer',
            'description' => 'nullable|string',
            'is_featured' => 'required|boolean',
            'is_active' => 'required|boolean',
            'category' => 'nullable|string',
            'category_id' => 'nullable|integer',
        ]);

        if (!empty($data['category']) && empty($data['category_id'])) {
            $category = Category::where('slug', $data['category'])->first();
            $data['category_id'] = $category?->id;
        }

        if (empty($data['slug'])) {
            $data['slug'] = Str::slug($data['name']);
        }

        if (!empty($data['id'])) {
            $product = Product::findOrFail($data['id']);
            $product->update($data);
        } else {
            $product = Product::create($data);
        }

        try {
            app(GoogleSheetsService::class)->syncProduct($product, !empty($data['id']) ? 'updated' : 'created');
        } catch (\Throwable $e) {
            logger()->warning('Failed to sync product to Google Sheets.', [
                'product_id' => $product->id,
                'error' => $e->getMessage(),
            ]);
        }

        return response()->json(['success' => true, 'product' => $product]);
    }

    public function deleteProduct(Request $request)
    {
        $request->validate(['id' => 'required|integer']);
        $product = Product::findOrFail($request->id);
        try {
            app(GoogleSheetsService::class)->syncProduct($product, 'deleted');
        } catch (\Throwable $e) {
            logger()->warning('Failed to sync deleted product to Google Sheets.', [
                'product_id' => $product->id,
                'error' => $e->getMessage(),
            ]);
        }
        $product->delete();

        return response()->json(['success' => true]);
    }

    public function saveCategory(Request $request)
    {
        $data = $request->validate([
            'id' => 'nullable|integer',
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'is_active' => 'required|boolean',
        ]);

        $data['slug'] = Str::slug($data['name']);

        if (!empty($data['id'])) {
            $category = Category::findOrFail($data['id']);
            $category->update($data);
        } else {
            $data['sort_order'] = Category::count() + 1;
            $category = Category::create($data);
        }

        return response()->json(['success' => true, 'category' => $category]);
    }

    public function deleteCategory(Request $request)
    {
        $request->validate(['id' => 'required|integer']);
        $category = Category::findOrFail($request->id);
        $category->delete();

        return response()->json(['success' => true]);
    }

    public function reorderCategories(Request $request)
    {
        $request->validate([
            'categories' => 'required|array',
        ]);

        foreach ($request->categories as $index => $cat) {
            Category::where('id', $cat['id'])->update(['sort_order' => $index + 1]);
        }

        return response()->json(['success' => true]);
    }

    public function updateOrderStatus(Request $request)
    {
        $request->validate([
            'id' => 'required|integer',
            'status' => 'required|string',
        ]);

        $order = Order::findOrFail($request->id);
        $order->update(['status' => $request->status]);

        // Sync order update to Google Sheets
        try {
            app(\App\Services\GoogleSheetsService::class)->syncOrder($order);
        } catch (\Exception $e) {
            logger()->error('Google Sheets status sync failed: ' . $e->getMessage());
        }

        return response()->json(['success' => true, 'order' => $order]);
    }

    public function deleteOrder(Request $request)
    {
        $request->validate(['id' => 'required|integer']);
        $order = Order::findOrFail($request->id);
        $order->delete();

        return response()->json(['success' => true]);
    }

    public function saveSettings(Request $request)
    {
        foreach ($request->all() as $key => $val) {
            if ($key !== '_token') {
                Setting::setValue($key, $val);
            }
        }

        return response()->json(['success' => true]);
    }

    /**
     * Upload product image and return the public URL.
     */
    public function uploadProductImage(Request $request)
    {
        $request->validate([
            'image' => 'required|image|mimes:jpg,jpeg,png,webp|max:2048',
        ]);

        $file = $request->file('image');
        $filename = 'product_' . time() . '_' . uniqid() . '.' . $file->getClientOriginalExtension();

        // Store in public/storage/products
        $path = $file->storeAs('products', $filename, 'public');

        return response()->json([
            'success' => true,
            'url'     => asset('storage/' . $path),
            'path'    => $path,
        ]);
    }

    /**
     * Display a listing of admin users.
     */
    public function users()
    {
        $users = User::orderByDesc('id')->get();
        $settings = Setting::getAll();

        return Inertia::render('Admin/Users/Index', [
            'dbUsers' => $users,
            'settings' => $settings,
        ]);
    }

    /**
     * Create or update an admin user.
     */
    public function saveUser(Request $request)
    {
        $data = $request->validate([
            'id' => 'nullable|integer',
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'password' => 'nullable|string|min:6',
        ]);

        if (!empty($data['id'])) {
            $user = User::findOrFail($data['id']);
            
            // Only validate unique email if it changed
            if ($user->email !== $data['email']) {
                $request->validate([
                    'email' => 'unique:users,email',
                ]);
            }
            
            $updateData = [
                'name' => $data['name'],
                'email' => $data['email'],
            ];

            if (!empty($data['password'])) {
                $updateData['password'] = \Illuminate\Support\Facades\Hash::make($data['password']);
            }

            $user->update($updateData);
        } else {
            // Creation requires a password
            $request->validate([
                'email' => 'unique:users,email',
                'password' => 'required|string|min:6',
            ]);

            $user = User::create([
                'name' => $data['name'],
                'email' => $data['email'],
                'password' => \Illuminate\Support\Facades\Hash::make($data['password']),
                'email_verified_at' => now(),
            ]);
        }

        try {
            app(GoogleSheetsService::class)->syncUser($user, !empty($data['id']) ? 'updated' : 'created');
        } catch (\Throwable $e) {
            logger()->warning('Failed to sync user to Google Sheets.', [
                'user_id' => $user->id,
                'error' => $e->getMessage(),
            ]);
        }

        return response()->json([
            'success' => true,
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'created_at' => $user->created_at->toISOString(),
            ]
        ]);
    }

    /**
     * Delete an admin user.
     */
    public function deleteUser(Request $request)
    {
        $request->validate([
            'id' => 'required|integer',
        ]);

        // Prevent self deletion
        if ((int)$request->id === (int)\Illuminate\Support\Facades\Auth::id()) {
            return response()->json([
                'success' => false,
                'message' => 'Anda tidak dapat menghapus akun Anda sendiri yang sedang aktif.'
            ], 400);
        }

        $user = User::findOrFail($request->id);
        try {
            app(GoogleSheetsService::class)->syncUser($user, 'deleted');
        } catch (\Throwable $e) {
            logger()->warning('Failed to sync deleted user to Google Sheets.', [
                'user_id' => $user->id,
                'error' => $e->getMessage(),
            ]);
        }
        $user->delete();

        return response()->json([
            'success' => true,
        ]);
    }
}
