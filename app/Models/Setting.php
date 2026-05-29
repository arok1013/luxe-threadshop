<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Setting extends Model
{
    protected $fillable = ['key', 'value'];

    public static function getValue(string $key, $default = null)
    {
        $setting = self::where('key', $key)->first();
        return $setting ? $setting->value : $default;
    }

    public static function setValue(string $key, ?string $value)
    {
        return self::updateOrCreate(['key' => $key], ['value' => $value]);
    }

    public static function getAll()
    {
        return self::pluck('value', 'key')->toArray();
    }
}
