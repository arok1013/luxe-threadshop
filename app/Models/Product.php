<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Product extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'slug',
        'category',
        'category_id',
        'price',
        'original_price',
        'badge',
        'image',
        'images',
        'colors',
        'sizes',
        'stock',
        'sku',
        'weight',
        'description',
        'is_featured',
        'is_active',
    ];

    protected $casts = [
        'images' => 'array',
        'colors' => 'array',
        'sizes' => 'array',
        'price' => 'float',
        'original_price' => 'float',
        'is_featured' => 'boolean',
        'is_active' => 'boolean',
        'stock' => 'integer',
        'weight' => 'integer',
    ];

    public function categoryRelationship(): BelongsTo
    {
        return $this->belongsTo(Category::class, 'category_id');
    }
}
