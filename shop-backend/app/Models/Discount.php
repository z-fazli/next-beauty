<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Builder;
use Carbon\Carbon;

class Discount extends Model
{
    protected $fillable = [
        'code', 'name', 'description', 'type', 'value',
        'min_purchase', 'max_discount', 'usage_limit',
        'used_count', 'per_user_limit', 'starts_at',
        'expires_at', 'is_active',
    ];

    protected $casts = [
        'value' => 'decimal:0',
        'min_purchase' => 'decimal:0',
        'max_discount' => 'decimal:0',
        'starts_at' => 'datetime',
        'expires_at' => 'datetime',
        'is_active' => 'boolean',
    ];

    // بررسی معتبر بودن تخفیف
    public function isValid(): bool
    {
        if (!$this->is_active) return false;
        if ($this->starts_at && $this->starts_at->isFuture()) return false;
        if ($this->expires_at && $this->expires_at->isPast()) return false;
        if ($this->usage_limit && $this->used_count >= $this->usage_limit) return false;
        return true;
    }

    // محاسبه مقدار تخفیف روی مبلغ
    public function calculateDiscount(float $amount): float
    {
        $discount = $this->type === 'percentage'
            ? $amount * ($this->value / 100)
            : $this->value;

        if ($this->max_discount) {
            $discount = min($discount, $this->max_discount);
        }

        return $discount;
    }

    // اسکوپ برای تخفیف‌های فعال
    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true)
            ->where(function ($q) {
                $q->whereNull('starts_at')->orWhere('starts_at', '<=', now());
            })
            ->where(function ($q) {
                $q->whereNull('expires_at')->orWhere('expires_at', '>=', now());
            });
    }
}