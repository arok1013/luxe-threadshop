// Helper untuk database mock Luxe Thread menggunakan localStorage

const DEFAULT_PRODUCTS = [
    {
        id: 1,
        name: 'Silk Wrap Blouse',
        category: 'blouse',
        price: 285000,
        originalPrice: 350000,
        badge: 'Sale',
        image: 'https://images.unsplash.com/photo-1551489186-cf8726f514f8?w=700&auto=format&fit=crop&q=80',
        images: [
            'https://images.unsplash.com/photo-1551489186-cf8726f514f8?w=700&auto=format&fit=crop&q=80',
            'https://images.unsplash.com/photo-1532347231146-80afc9e3df2b?w=700&auto=format&fit=crop&q=80',
            'https://images.unsplash.com/photo-1562157873-818bc0726f68?w=700&auto=format&fit=crop&q=80',
            'https://images.unsplash.com/photo-1558171813-34f5e72c3f33?w=700&auto=format&fit=crop&q=80',
        ],
        colors: [
            { hex: '#000000', name: 'Hitam' },
            { hex: '#F5F5DC', name: 'Krem' },
            { hex: '#8B7355', name: 'Coklat Latte' },
        ],
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        slug: 'silk-wrap-blouse',
        stock: 12,
        sku: 'LT-BLS-001',
        weight: 250,
        description: `<p>Rasakan kemewahan bahan sutra murni yang lembut di kulit. Blouse wrap dengan siluet feminin ini cocok untuk berbagai kesempatan, dari daily casual hingga semi-formal.</p><br/><p><strong>Detail Produk:</strong></p><ul style="list-style: disc; padding-left: 1.2rem;"><li>Material: 100% Viscose Silk</li><li>Closure: Self-tie wrap front</li><li>Sleeve: 3/4 flutter sleeve</li><li>Fit: Regular/relaxed</li><li>Care: Hand wash cold or dry clean</li></ul>`,
        is_featured: 1,
        is_active: 1
    },
    {
        id: 2,
        name: 'Palazzo Wide Leg',
        category: 'celana',
        price: 320000,
        originalPrice: null,
        badge: 'New',
        image: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=700&auto=format&fit=crop&q=80',
        images: [
            'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=700&auto=format&fit=crop&q=80',
            'https://images.unsplash.com/photo-1509551388413-e18d0ac5d495?w=700&auto=format&fit=crop&q=80',
        ],
        colors: [
            { hex: '#1A1A2E', name: 'Navy' },
            { hex: '#8B4513', name: 'Coklat Saddle' },
        ],
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        slug: 'palazzo-wide-leg',
        stock: 5,
        sku: 'LT-CLN-002',
        weight: 350,
        description: `<p>Celana palazzo berpotongan lebar yang memberikan ilusi kaki jenjang dan anggun. Dibuat dengan bahan premium yang jatuh dengan indah.</p><br/><p><strong>Detail Produk:</strong></p><ul style="list-style: disc; padding-left: 1.2rem;"><li>Material: Polyester Blend Premium</li><li>Fit: High-waisted wide leg</li><li>Closure: Zipper & button front</li></ul>`,
        is_featured: 1,
        is_active: 1
    },
    {
        id: 3,
        name: 'Linen Maxi Dress',
        category: 'dress',
        price: 450000,
        originalPrice: 520000,
        badge: 'Sale',
        image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=700&auto=format&fit=crop&q=80',
        images: [
            'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=700&auto=format&fit=crop&q=80',
            'https://images.unsplash.com/photo-1572804013427-4d7ca7268217?w=700&auto=format&fit=crop&q=80',
        ],
        colors: [
            { hex: '#FFFFFF', name: 'Putih' },
            { hex: '#F4C542', name: 'Mustard' },
            { hex: '#FF7F7F', name: 'Muted Coral' },
        ],
        sizes: ['S', 'M', 'L'],
        slug: 'linen-maxi-dress',
        stock: 3,
        sku: 'LT-DRS-003',
        weight: 400,
        description: `<p>Maxi dress kasual dari bahan linen murni. Nyaman dipakai seharian dengan potongan longgar yang tetap memberikan kesan berkelas.</p>`,
        is_featured: 1,
        is_active: 1
    },
    {
        id: 4,
        name: 'Cropped Blazer',
        category: 'outer',
        price: 475000,
        originalPrice: null,
        badge: 'New',
        image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=700&auto=format&fit=crop&q=80',
        images: [
            'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=700&auto=format&fit=crop&q=80',
        ],
        colors: [
            { hex: '#000000', name: 'Hitam' },
            { hex: '#8B7355', name: 'Beige Latte' },
            { hex: '#FFFACD', name: 'Soft Cream' },
        ],
        sizes: ['S', 'M', 'L', 'XL'],
        slug: 'cropped-blazer',
        stock: 8,
        sku: 'LT-OUT-004',
        weight: 500,
        description: `<p>Blazer berpotongan crop modern dengan detail bahu yang kokoh. Sangat cocok untuk ditumpuk dengan camisole atau slip dress.</p>`,
        is_featured: 1,
        is_active: 1
    },
    {
        id: 5,
        name: 'Chain Strap Bag',
        category: 'aksesoris',
        price: 195000,
        originalPrice: null,
        badge: null,
        image: 'https://images.unsplash.com/photo-1611085583191-a3b181a88401?w=700&auto=format&fit=crop&q=80',
        images: [
            'https://images.unsplash.com/photo-1611085583191-a3b181a88401?w=700&auto=format&fit=crop&q=80',
        ],
        colors: [
            { hex: '#C9A84C', name: 'Emas Luxe' },
            { hex: '#000000', name: 'Hitam Obsidian' },
        ],
        sizes: ['One Size'],
        slug: 'chain-strap-bag',
        stock: 12,
        sku: 'LT-ACC-005',
        weight: 300,
        description: `<p>Tas kecil dengan tali rantai berlapis emas berkualitas tinggi. Aksesori penyempurna tampilan malam Anda.</p>`,
        is_featured: 1,
        is_active: 1
    },
    {
        id: 6,
        name: 'Midi Slip Dress',
        category: 'dress',
        price: 385000,
        originalPrice: 450000,
        badge: 'Sale',
        image: 'https://images.unsplash.com/photo-1572804013427-4d7ca7268217?w=700&auto=format&fit=crop&q=80',
        images: [
            'https://images.unsplash.com/photo-1572804013427-4d7ca7268217?w=700&auto=format&fit=crop&q=80',
        ],
        colors: [
            { hex: '#1A1A1A', name: 'Hitam Satin' },
            { hex: '#8B0000', name: 'Merah Burgundy' },
            { hex: '#F5F5DC', name: 'Satin Krem' },
        ],
        sizes: ['XS', 'S', 'M', 'L'],
        slug: 'midi-slip-dress',
        stock: 7,
        sku: 'LT-DRS-006',
        weight: 200,
        description: `<p>Slip dress berbahan satin sutra yang berkilau lembut. Dilengkapi dengan adjustable straps untuk kecocokan sempurna.</p>`,
        is_featured: 0,
        is_active: 1
    },
    {
        id: 7,
        name: 'Ribbed Knit Set',
        category: 'baju',
        price: 345000,
        originalPrice: null,
        badge: 'New',
        image: 'https://images.unsplash.com/photo-1562157873-818bc0726f68?w=700&auto=format&fit=crop&q=80',
        images: [
            'https://images.unsplash.com/photo-1562157873-818bc0726f68?w=700&auto=format&fit=crop&q=80',
        ],
        colors: [
            { hex: '#F5F5DC', name: 'Krem' },
            { hex: '#C9A84C', name: 'Gold Tint' },
            { hex: '#4A4A4A', name: 'Charcoal' },
        ],
        sizes: ['S', 'M', 'L', 'XL'],
        slug: 'ribbed-knit-set',
        stock: 6,
        sku: 'LT-SET-007',
        weight: 450,
        description: `<p>Setelan rajut rib bertekstur premium. Sangat nyaman untuk bepergian santai namun tetap terlihat rapi dan elegan.</p>`,
        is_featured: 0,
        is_active: 1
    },
    {
        id: 8,
        name: 'Lace Trim Cami',
        category: 'baju',
        price: 215000,
        originalPrice: 250000,
        badge: 'Sale',
        image: 'https://images.unsplash.com/photo-1532347231146-80afc9e3df2b?w=700&auto=format&fit=crop&q=80',
        images: [
            'https://images.unsplash.com/photo-1532347231146-80afc9e3df2b?w=700&auto=format&fit=crop&q=80',
        ],
        colors: [
            { hex: '#FFFFFF', name: 'Putih Salju' },
            { hex: '#FFB6C1', name: 'Baby Pink' },
            { hex: '#F5F5DC', name: 'Krem' },
        ],
        sizes: ['XS', 'S', 'M', 'L'],
        slug: 'lace-trim-cami',
        stock: 0,
        sku: 'LT-CAM-008',
        weight: 120,
        description: `<p>Camisole dengan detail renda prada mewah di bagian dada. Pilihan pelapis dalam blazer atau dikenakan secara mandiri.</p>`,
        is_featured: 0,
        is_active: 1
    },
];

const DEFAULT_CATEGORIES = [
    { id: 1, name: 'Baju', slug: 'baju', description: 'Atasan rajut, kaos, dan blus harian', is_active: 1, sort_order: 1 },
    { id: 2, name: 'Blouse', slug: 'blouse', description: 'Blus premium sutra dan formal', is_active: 1, sort_order: 2 },
    { id: 3, name: 'Dress', slug: 'dress', description: 'Gaun malam, maxi dress, dan slip dress', is_active: 1, sort_order: 3 },
    { id: 4, name: 'Celana', slug: 'celana', description: 'Celana palazzo, culottes, dan cargo', is_active: 1, sort_order: 4 },
    { id: 5, name: 'Outer', slug: 'outer', description: 'Blazer, trench coat, dan luaran', is_active: 1, sort_order: 5 },
    { id: 6, name: 'Aksesoris', slug: 'aksesoris', description: 'Perhiasan, tas, dan sabuk', is_active: 1, sort_order: 6 },
];

const DEFAULT_SETTINGS = {
    store_name: 'Luxe Thread',
    store_tagline: 'Wear Your Story',
    store_whatsapp: '081226696721',
    qris_image: 'https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=081226696721',
    shipping_fee_default: 15000,
    store_address: 'Jalan Luxury Avenue No. 88, Senopati, Jakarta Selatan',
    store_instagram: '@luxethread.id',
};

const DEFAULT_ORDERS = [
    {
        id: 1,
        order_number: 'ORD-20260529-001',
        customer_name: 'Siti Aminah',
        customer_phone: '081234567890',
        customer_email: 'siti@example.com',
        shipping_address: 'Jalan Mangga Dua Raya No. 12, RT 02/RW 03',
        shipping_city: 'Jakarta Utara',
        shipping_province: 'DKI Jakarta',
        shipping_postal: '14430',
        shipping_notes: 'Titip di pos sekuriti jika sedang keluar.',
        subtotal: 730000,
        shipping_cost: 15000,
        discount_amount: 0,
        total_amount: 745000,
        status: 'pending',
        payment_method: 'qris',
        payment_proof: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=400',
        created_at: new Date(Date.now() - 5 * 60 * 1000).toISOString(), // 5 min ago
        items: [
            { id: 1, product_id: 1, product_name: 'Silk Wrap Blouse', variant_size: 'M', variant_color: '#000000', variant_color_name: 'Hitam', quantity: 1, unit_price: 285000, subtotal: 285000 },
            { id: 2, product_id: 3, product_name: 'Linen Maxi Dress', variant_size: 'M', variant_color: '#FFFFFF', variant_color_name: 'Putih', quantity: 1, unit_price: 450000, subtotal: 450000 }
        ]
    },
    {
        id: 2,
        order_number: 'ORD-20260529-002',
        customer_name: 'Budi Santoso',
        customer_phone: '081398765432',
        customer_email: 'budi.s@example.com',
        shipping_address: 'Perumahan Pondok Indah Blok C5 No. 9',
        shipping_city: 'Jakarta Selatan',
        shipping_province: 'DKI Jakarta',
        shipping_postal: '12310',
        shipping_notes: '',
        subtotal: 285000,
        shipping_cost: 15000,
        discount_amount: 0,
        total_amount: 300000,
        status: 'paid',
        payment_method: 'qris',
        payment_proof: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=400',
        created_at: new Date(Date.now() - 60 * 60 * 1000).toISOString(), // 1 hour ago
        items: [
            { id: 3, product_id: 1, product_name: 'Silk Wrap Blouse', variant_size: 'L', variant_color: '#F5F5DC', variant_color_name: 'Krem', quantity: 1, unit_price: 285000, subtotal: 285000 }
        ]
    },
    {
        id: 3,
        order_number: 'ORD-20260528-011',
        customer_name: 'Dewi Lestari',
        customer_phone: '085712345678',
        customer_email: 'dewi@example.com',
        shipping_address: 'Jalan Dago No. 102, RT 01/RW 04',
        shipping_city: 'Bandung',
        shipping_province: 'Jawa Barat',
        shipping_postal: '40132',
        shipping_notes: 'Warna baju tolong dipastikan krem ya.',
        subtotal: 515000,
        shipping_cost: 20000,
        discount_amount: 50000,
        total_amount: 485000,
        status: 'processing',
        payment_method: 'qris',
        payment_proof: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=400',
        created_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
        items: [
            { id: 4, product_id: 2, product_name: 'Palazzo Wide Leg', variant_size: 'S', variant_color: '#1A1A2E', variant_color_name: 'Navy', quantity: 1, unit_price: 320000, subtotal: 320000 },
            { id: 5, product_id: 5, product_name: 'Chain Strap Bag', variant_size: 'One Size', variant_color: '#C9A84C', variant_color_name: 'Emas Luxe', quantity: 1, unit_price: 195000, subtotal: 195000 }
        ]
    }
];

// Inisialisasi Database Mock
const initDb = () => {
    if (!localStorage.getItem('luxe_products')) {
        localStorage.setItem('luxe_products', JSON.stringify(DEFAULT_PRODUCTS));
    }
    if (!localStorage.getItem('luxe_categories')) {
        localStorage.setItem('luxe_categories', JSON.stringify(DEFAULT_CATEGORIES));
    }
    if (!localStorage.getItem('luxe_settings')) {
        localStorage.setItem('luxe_settings', JSON.stringify(DEFAULT_SETTINGS));
    }
    if (!localStorage.getItem('luxe_orders')) {
        localStorage.setItem('luxe_orders', JSON.stringify(DEFAULT_ORDERS));
    }
    if (!localStorage.getItem('luxe_users')) {
        localStorage.setItem('luxe_users', JSON.stringify([
            { id: 1, name: 'Admin Luxe Thread', email: 'admin@luxethread.com', created_at: new Date().toISOString() }
        ]));
    }
};

initDb();

const asyncPost = (url, data) => {
    const token = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
    
    fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-CSRF-TOKEN': token || '',
            'Accept': 'application/json'
        },
        body: JSON.stringify(data)
    })
    .then(response => response.json())
    .then(res => {
        if (!res.success) {
            console.error('Failed to sync to server:', res.message);
        }
    })
    .catch(err => console.error('Error syncing to server:', err));
};

export const mockDb = {
    // PRODUCTS CRUD
    getProducts: () => {
        initDb();
        return JSON.parse(localStorage.getItem('luxe_products') || '[]');
    },
    getProductBySlug: (slug) => {
        const products = mockDb.getProducts();
        return products.find(p => p.slug === slug || p.slug === slug.toLowerCase());
    },
    getProductById: (id) => {
        const products = mockDb.getProducts();
        return products.find(p => p.id === Number(id));
    },
    saveProduct: (product) => {
        const products = mockDb.getProducts();
        let savedProduct;
        if (product.id) {
            // Update
            const index = products.findIndex(p => p.id === Number(product.id));
            if (index !== -1) {
                products[index] = { ...products[index], ...product };
                savedProduct = products[index];
            }
        } else {
            // Create
            const nextId = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;
            savedProduct = {
                ...product,
                id: nextId,
                slug: product.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''),
                images: product.images?.length > 0 ? product.images : [product.image],
            };
            products.push(savedProduct);
        }
        localStorage.setItem('luxe_products', JSON.stringify(products));

        // Sync to backend MySQL
        asyncPost('/api/products/save', savedProduct);

        return products;
    },
    deleteProduct: (id) => {
        const products = mockDb.getProducts();
        const filtered = products.filter(p => p.id !== Number(id));
        localStorage.setItem('luxe_products', JSON.stringify(filtered));

        // Sync to backend MySQL
        asyncPost('/api/products/delete', { id });

        return filtered;
    },

    // CATEGORIES CRUD
    getCategories: () => {
        initDb();
        return JSON.parse(localStorage.getItem('luxe_categories') || '[]');
    },
    saveCategory: (category) => {
        const categories = mockDb.getCategories();
        let savedCategory;
        if (category.id) {
            const index = categories.findIndex(c => c.id === Number(category.id));
            if (index !== -1) {
                categories[index] = { ...categories[index], ...category };
                savedCategory = categories[index];
            }
        } else {
            const nextId = categories.length > 0 ? Math.max(...categories.map(c => c.id)) + 1 : 1;
            savedCategory = {
                ...category,
                id: nextId,
                slug: category.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''),
                sort_order: categories.length + 1,
                is_active: 1
            };
            categories.push(savedCategory);
        }
        localStorage.setItem('luxe_categories', JSON.stringify(categories));

        // Sync to backend MySQL
        asyncPost('/api/categories/save', savedCategory);

        return categories;
    },
    deleteCategory: (id) => {
        const categories = mockDb.getCategories();
        const filtered = categories.filter(c => c.id !== Number(id));
        localStorage.setItem('luxe_categories', JSON.stringify(filtered));

        // Sync to backend MySQL
        asyncPost('/api/categories/delete', { id });

        return filtered;
    },
    updateCategoriesOrder: (updatedList) => {
        localStorage.setItem('luxe_categories', JSON.stringify(updatedList));

        // Sync to backend MySQL
        asyncPost('/api/categories/reorder', { categories: updatedList });
    },

    // ORDERS CRUD
    getOrders: () => {
        initDb();
        return JSON.parse(localStorage.getItem('luxe_orders') || '[]');
    },
    saveOrder: (order) => {
        const orders = mockDb.getOrders();
        const nextId = orders.length > 0 ? Math.max(...orders.map(o => o.id)) + 1 : 1;
        
        // Generate Order Number: ORD-YYYYMMDD-XXX
        const today = new Date();
        const yyyymmdd = today.getFullYear() + 
            String(today.getMonth() + 1).padStart(2, '0') + 
            String(today.getDate()).padStart(2, '0');
        const countToday = orders.filter(o => o.order_number.includes(`-${yyyymmdd}-`)).length + 1;
        const orderNumber = `ORD-${yyyymmdd}-${String(countToday).padStart(3, '0')}`;

        const newOrder = {
            ...order,
            id: nextId,
            order_number: orderNumber,
            created_at: new Date().toISOString(),
            status: 'pending',
        };
        orders.unshift(newOrder); // Add to beginning
        localStorage.setItem('luxe_orders', JSON.stringify(orders));
        
        // Kurangi stok produk
        const products = mockDb.getProducts();
        newOrder.items.forEach(item => {
            const product = products.find(p => p.id === Number(item.product_id));
            if (product) {
                product.stock = Math.max(0, product.stock - item.quantity);
            }
        });
        localStorage.setItem('luxe_products', JSON.stringify(products));

        // Sync to backend MySQL (which also syncs to Google Sheets!)
        asyncPost('/checkout', newOrder);

        return newOrder;
    },
    updateOrderStatus: (orderId, status) => {
        const orders = mockDb.getOrders();
        const index = orders.findIndex(o => o.id === Number(orderId));
        if (index !== -1) {
            orders[index].status = status;
            localStorage.setItem('luxe_orders', JSON.stringify(orders));
        }

        // Sync to backend MySQL
        asyncPost('/api/orders/update-status', { id: orderId, status });

        return orders;
    },
    deleteOrder: (id) => {
        const orders = mockDb.getOrders();
        const filtered = orders.filter(o => o.id !== Number(id));
        localStorage.setItem('luxe_orders', JSON.stringify(filtered));

        // Sync to backend MySQL
        asyncPost('/api/orders/delete', { id });

        return filtered;
    },

    // SETTINGS
    getSettings: () => {
        initDb();
        return JSON.parse(localStorage.getItem('luxe_settings') || '{}');
    },
    saveSettings: (settings) => {
        const current = mockDb.getSettings();
        const updated = { ...current, ...settings };
        localStorage.setItem('luxe_settings', JSON.stringify(updated));

        // Sync to backend MySQL
        asyncPost('/api/settings/save', settings);

        return updated;
    },

    // USERS CRUD
    getUsers: () => {
        initDb();
        return JSON.parse(localStorage.getItem('luxe_users') || '[]');
    },
    saveUser: (user) => {
        const users = mockDb.getUsers();
        let savedUser;
        if (user.id) {
            // Update
            const index = users.findIndex(u => u.id === Number(user.id));
            if (index !== -1) {
                users[index] = { ...users[index], ...user };
                savedUser = users[index];
            }
        } else {
            // Create
            const nextId = users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1;
            savedUser = {
                ...user,
                id: nextId,
                created_at: new Date().toISOString()
            };
            users.push(savedUser);
        }
        localStorage.setItem('luxe_users', JSON.stringify(users));

        // Sync to backend MySQL
        asyncPost('/api/users/save', savedUser);

        return users;
    },
    deleteUser: (id) => {
        const users = mockDb.getUsers();
        const filtered = users.filter(u => u.id !== Number(id));
        localStorage.setItem('luxe_users', JSON.stringify(filtered));

        // Sync to backend MySQL
        asyncPost('/api/users/delete', { id });

        return filtered;
    }
};
