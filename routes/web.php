<?php

use App\Http\Controllers\ProfileController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

use App\Http\Controllers\StorefrontController;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\AdminAuthController;

// ===== STOREFRONT (PUBLIC) =====
Route::get('/', [StorefrontController::class, 'index'])->name('home');
Route::get('/shop', [StorefrontController::class, 'shop'])->name('shop');
Route::get('/product/{slug}', [StorefrontController::class, 'show'])->name('product.show');
Route::get('/cart', [StorefrontController::class, 'cart'])->name('cart');
Route::get('/checkout', [StorefrontController::class, 'checkout'])->name('checkout');
Route::post('/checkout', [StorefrontController::class, 'placeOrder'])->name('checkout.place');

// ===== ADMIN AUTH =====
Route::prefix('admin')->group(function () {
    Route::get('/login', [AdminAuthController::class, 'loginPage'])->name('admin.login');
    Route::post('/login', [AdminAuthController::class, 'login'])->name('admin.login.post');
    Route::post('/logout', [AdminAuthController::class, 'logout'])->name('admin.logout');
});

// ===== ADMIN PANEL (PROTECTED) =====
Route::prefix('admin')->middleware('admin')->group(function () {
    // Dashboard
    Route::get('/', [AdminController::class, 'dashboard'])->name('admin.dashboard');

    // Products
    Route::get('/products', [AdminController::class, 'products'])->name('admin.products');
    Route::get('/products/create', [AdminController::class, 'productsCreate'])->name('admin.products.create');
    Route::get('/products/{id}/edit', [AdminController::class, 'productsEdit'])->name('admin.products.edit');

    // Categories
    Route::get('/categories', [AdminController::class, 'categories'])->name('admin.categories');

    // Orders
    Route::get('/orders', [AdminController::class, 'orders'])->name('admin.orders');

    // Reports
    Route::get('/reports', [AdminController::class, 'reports'])->name('admin.reports');

    // Users
    Route::get('/users', [AdminController::class, 'users'])->name('admin.users');

    // Settings
    Route::get('/settings', [AdminController::class, 'settings'])->name('admin.settings');
});

// ===== CRUD API FOR DB SYNCHRONIZATION (PROTECTED) =====
Route::prefix('api')->middleware('admin')->group(function () {
    Route::post('/products/save', [AdminController::class, 'saveProduct']);
    Route::post('/products/delete', [AdminController::class, 'deleteProduct']);
    Route::post('/products/upload-image', [AdminController::class, 'uploadProductImage']);
    Route::post('/categories/save', [AdminController::class, 'saveCategory']);
    Route::post('/categories/delete', [AdminController::class, 'deleteCategory']);
    Route::post('/categories/reorder', [AdminController::class, 'reorderCategories']);
    Route::post('/orders/update-status', [AdminController::class, 'updateOrderStatus']);
    Route::post('/orders/delete', [AdminController::class, 'deleteOrder']);
    Route::post('/settings/save', [AdminController::class, 'saveSettings']);
    Route::post('/users/save', [AdminController::class, 'saveUser']);
    Route::post('/users/delete', [AdminController::class, 'deleteUser']);
});

// ===== AUTH ROUTES (LARAVEL BREEZE) =====
Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';
