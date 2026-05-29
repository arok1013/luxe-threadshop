<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Category;
use App\Models\Product;
use App\Models\Setting;
use App\Models\Order;
use App\Models\OrderItem;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Create Admin User
        User::updateOrCreate(
            ['email' => 'admin@luxethread.com'],
            [
                'name' => 'Admin Luxe Thread',
                'password' => Hash::make('admin123'),
                'email_verified_at' => now(),
            ]
        );

        // 2. Categories Seeding
        $categories = [
            ['id' => 1, 'name' => 'Baju', 'slug' => 'baju', 'description' => 'Atasan rajut, kaos, dan blus harian', 'is_active' => true, 'sort_order' => 1],
            ['id' => 2, 'name' => 'Sepatu', 'slug' => 'sepatu', 'description' => 'Sneakers, sepatu kasual, dan alas kaki pilihan', 'is_active' => true, 'sort_order' => 2],
            ['id' => 3, 'name' => 'Dress', 'slug' => 'dress', 'description' => 'Gaun malam, maxi dress, dan slip dress', 'is_active' => true, 'sort_order' => 3],
            ['id' => 4, 'name' => 'Celana', 'slug' => 'celana', 'description' => 'Celana palazzo, culottes, dan cargo', 'is_active' => true, 'sort_order' => 4],
            ['id' => 5, 'name' => 'Outer', 'slug' => 'outer', 'description' => 'Blazer, trench coat, dan luaran', 'is_active' => true, 'sort_order' => 5],
            ['id' => 6, 'name' => 'Aksesoris', 'slug' => 'aksesoris', 'description' => 'Perhiasan, tas, dan sabuk', 'is_active' => true, 'sort_order' => 6],
        ];

        foreach ($categories as $cat) {
            Category::updateOrCreate(['id' => $cat['id']], $cat);
        }

        // 3. Products Seeding
        $products = [
            [
                'id' => 1,
                'name' => 'Silk Wrap Blouse',
                'category' => 'sepatu',
                'category_id' => 2,
                'price' => 285000,
                'original_price' => 350000,
                'badge' => 'Sale',
                'image' => 'https://images.unsplash.com/photo-1551489186-cf8726f514f8?w=700&auto=format&fit=crop&q=80',
                'images' => [
                    'https://images.unsplash.com/photo-1551489186-cf8726f514f8?w=700&auto=format&fit=crop&q=80',
                    'https://images.unsplash.com/photo-1532347231146-80afc9e3df2b?w=700&auto=format&fit=crop&q=80',
                    'https://images.unsplash.com/photo-1562157873-818bc0726f68?w=700&auto=format&fit=crop&q=80',
                    'https://images.unsplash.com/photo-1558171813-34f5e72c3f33?w=700&auto=format&fit=crop&q=80',
                ],
                'colors' => [
                    ['hex' => '#000000', 'name' => 'Hitam'],
                    ['hex' => '#F5F5DC', 'name' => 'Krem'],
                    ['hex' => '#8B7355', 'name' => 'Coklat Latte'],
                ],
                'sizes' => ['XS', 'S', 'M', 'L', 'XL'],
                'slug' => 'silk-wrap-blouse',
                'stock' => 12,
                'sku' => 'LT-BLS-001',
                'weight' => 250,
                'description' => '<p>Rasakan kemewahan bahan sutra murni yang lembut di kulit. Blouse wrap dengan siluet feminin ini cocok untuk berbagai kesempatan, dari daily casual hingga semi-formal.</p><br/><p><strong>Detail Produk:</strong></p><ul style="list-style: disc; padding-left: 1.2rem;"><li>Material: 100% Viscose Silk</li><li>Closure: Self-tie wrap front</li><li>Sleeve: 3/4 flutter sleeve</li><li>Fit: Regular/relaxed</li><li>Care: Hand wash cold or dry clean</li></ul>',
                'is_featured' => true,
                'is_active' => true
            ],
            [
                'id' => 2,
                'name' => 'Palazzo Wide Leg',
                'category' => 'celana',
                'category_id' => 4,
                'price' => 320000,
                'original_price' => null,
                'badge' => 'New',
                'image' => 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=700&auto=format&fit=crop&q=80',
                'images' => [
                    'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=700&auto=format&fit=crop&q=80',
                    'https://images.unsplash.com/photo-1509551388413-e18d0ac5d495?w=700&auto=format&fit=crop&q=80',
                ],
                'colors' => [
                    ['hex' => '#1A1A2E', 'name' => 'Navy'],
                    ['hex' => '#8B4513', 'name' => 'Coklat Saddle'],
                ],
                'sizes' => ['S', 'M', 'L', 'XL', 'XXL'],
                'slug' => 'palazzo-wide-leg',
                'stock' => 5,
                'sku' => 'LT-CLN-002',
                'weight' => 350,
                'description' => '<p>Celana palazzo berpotongan lebar yang memberikan ilusi kaki jenjang dan anggun. Dibuat dengan bahan premium yang jatuh dengan indah.</p><br/><p><strong>Detail Produk:</strong></p><ul style="list-style: disc; padding-left: 1.2rem;"><li>Material: Polyester Blend Premium</li><li>Fit: High-waisted wide leg</li><li>Closure: Zipper & button front</li></ul>',
                'is_featured' => true,
                'is_active' => true
            ],
            [
                'id' => 3,
                'name' => 'Linen Maxi Dress',
                'category' => 'dress',
                'category_id' => 3,
                'price' => 450000,
                'original_price' => 520000,
                'badge' => 'Sale',
                'image' => 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=700&auto=format&fit=crop&q=80',
                'images' => [
                    'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=700&auto=format&fit=crop&q=80',
                    'https://images.unsplash.com/photo-1572804013427-4d7ca7268217?w=700&auto=format&fit=crop&q=80',
                ],
                'colors' => [
                    ['hex' => '#FFFFFF', 'name' => 'Putih'],
                    ['hex' => '#F4C542', 'name' => 'Mustard'],
                    ['hex' => '#FF7F7F', 'name' => 'Muted Coral'],
                ],
                'sizes' => ['S', 'M', 'L'],
                'slug' => 'linen-maxi-dress',
                'stock' => 3,
                'sku' => 'LT-DRS-003',
                'weight' => 400,
                'description' => '<p>Maxi dress kasual dari bahan linen murni. Nyaman dipakai seharian dengan potongan longgar yang tetap memberikan kesan berkelas.</p>',
                'is_featured' => true,
                'is_active' => true
            ],
            [
                'id' => 4,
                'name' => 'Cropped Blazer',
                'category' => 'outer',
                'category_id' => 5,
                'price' => 475000,
                'original_price' => null,
                'badge' => 'New',
                'image' => 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=700&auto=format&fit=crop&q=80',
                'images' => [
                    'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=700&auto=format&fit=crop&q=80',
                ],
                'colors' => [
                    ['hex' => '#000000', 'name' => 'Hitam'],
                    ['hex' => '#8B7355', 'name' => 'Beige Latte'],
                    ['hex' => '#FFFACD', 'name' => 'Soft Cream'],
                ],
                'sizes' => ['S', 'M', 'L', 'XL'],
                'slug' => 'cropped-blazer',
                'stock' => 8,
                'sku' => 'LT-OUT-004',
                'weight' => 500,
                'description' => '<p>Blazer berpotongan crop modern dengan detail bahu yang kokoh. Sangat cocok untuk ditumpuk dengan camisole atau slip dress.</p>',
                'is_featured' => true,
                'is_active' => true
            ],
            [
                'id' => 5,
                'name' => 'Chain Strap Bag',
                'category' => 'aksesoris',
                'category_id' => 6,
                'price' => 195000,
                'original_price' => null,
                'badge' => null,
                'image' => 'https://images.unsplash.com/photo-1611085583191-a3b181a88401?w=700&auto=format&fit=crop&q=80',
                'images' => [
                    'https://images.unsplash.com/photo-1611085583191-a3b181a88401?w=700&auto=format&fit=crop&q=80',
                ],
                'colors' => [
                    ['hex' => '#C9A84C', 'name' => 'Emas Luxe'],
                    ['hex' => '#000000', 'name' => 'Hitam Obsidian'],
                ],
                'sizes' => ['One Size'],
                'slug' => 'chain-strap-bag',
                'stock' => 12,
                'sku' => 'LT-ACC-005',
                'weight' => 300,
                'description' => '<p>Tas kecil dengan tali rantai berlapis emas berkualitas tinggi. Aksesori penyempurna tampilan malam Anda.</p>',
                'is_featured' => true,
                'is_active' => true
            ],
            [
                'id' => 6,
                'name' => 'Midi Slip Dress',
                'category' => 'dress',
                'category_id' => 3,
                'price' => 385000,
                'original_price' => 450000,
                'badge' => 'Sale',
                'image' => 'https://images.unsplash.com/photo-1572804013427-4d7ca7268217?w=700&auto=format&fit=crop&q=80',
                'images' => [
                    'https://images.unsplash.com/photo-1572804013427-4d7ca7268217?w=700&auto=format&fit=crop&q=80',
                ],
                'colors' => [
                    ['hex' => '#1A1A1A', 'name' => 'Hitam Satin'],
                    ['hex' => '#8B0000', 'name' => 'Merah Burgundy'],
                    ['hex' => '#F5F5DC', 'name' => 'Satin Krem'],
                ],
                'sizes' => ['XS', 'S', 'M', 'L'],
                'slug' => 'midi-slip-dress',
                'stock' => 7,
                'sku' => 'LT-DRS-006',
                'weight' => 200,
                'description' => '<p>Slip dress berbahan satin sutra yang berkilau lembut. Dilengkapi dengan adjustable straps untuk kecocokan sempurna.</p>',
                'is_featured' => false,
                'is_active' => true
            ],
        ];

        foreach ($products as $prod) {
            Product::updateOrCreate(['id' => $prod['id']], $prod);
        }

        // 4. Settings Seeding
        $settings = [
            'store_name' => 'Luxe Thread',
            'store_tagline' => 'Wear Your Story',
            'store_whatsapp' => '081226696721',
            'qris_image' => 'https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=081226696721',
            'shipping_fee_default' => '15000',
            'store_address' => 'Jalan Luxury Avenue No. 88, Senopati, Jakarta Selatan',
            'store_instagram' => '@luxethread.id',
            'google_sheets_url' => 'https://docs.google.com/spreadsheets/d/140i_o1wQD8e5OYQO4I2HUzko5a9I4GqDIxAS3TU55bU/edit?usp=sharing'
        ];

        foreach ($settings as $key => $val) {
            Setting::setValue($key, $val);
        }

        // 5. Seed an initial pending order
        $order = Order::updateOrCreate(
            ['order_number' => 'ORD-20260529-001'],
            [
                'customer_name' => 'Siti Aminah',
                'customer_phone' => '081234567890',
                'customer_email' => 'siti@example.com',
                'shipping_address' => 'Jalan Mangga Dua Raya No. 12, RT 02/RW 03',
                'shipping_city' => 'Jakarta Utara',
                'shipping_province' => 'DKI Jakarta',
                'shipping_postal' => '14430',
                'shipping_notes' => 'Titip di pos sekuriti jika sedang keluar.',
                'subtotal' => 730000,
                'shipping_cost' => 15000,
                'discount_amount' => 0,
                'total_amount' => 745000,
                'status' => 'pending',
                'payment_method' => 'qris',
                'payment_proof' => 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=400',
                'created_at' => now()->subMinutes(5)
            ]
        );

        OrderItem::updateOrCreate(
            ['order_id' => $order->id, 'product_id' => 1],
            [
                'product_name' => 'Silk Wrap Blouse',
                'variant_size' => 'M',
                'variant_color' => '#000000',
                'variant_color_name' => 'Hitam',
                'quantity' => 1,
                'unit_price' => 285000,
                'subtotal' => 285000
            ]
        );

        OrderItem::updateOrCreate(
            ['order_id' => $order->id, 'product_id' => 3],
            [
                'product_name' => 'Linen Maxi Dress',
                'variant_size' => 'M',
                'variant_color' => '#FFFFFF',
                'variant_color_name' => 'Putih',
                'quantity' => 1,
                'unit_price' => 450000,
                'subtotal' => 450000
            ]
        );
    }
}
