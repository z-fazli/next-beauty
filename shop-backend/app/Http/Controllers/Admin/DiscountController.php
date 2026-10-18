<?php
// app/Http/Controllers/Admin/DiscountController.php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Discount;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class DiscountController extends Controller
{
    public function index(Request $request)
    {
        $query = Discount::query();

        if ($search = $request->get('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('code', 'like', "%{$search}%")
                  ->orWhere('name', 'like', "%{$search}%");
            });
        }

        if ($request->has('is_active')) {
            $query->where('is_active', $request->boolean('is_active'));
        }

        if ($request->get('expired')) {
            $query->where('expires_at', '<', now());
        }

        $discounts = $query->latest()->paginate($request->get('per_page', 20));

        return response()->json([
            'success' => true,
            'data' => $discounts,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'code' => 'required|string|max:50|unique:discounts,code',
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'type' => 'required|in:percentage,fixed',
            'value' => 'required|numeric|min:0',
            'min_purchase' => 'nullable|numeric|min:0',
            'max_discount' => 'nullable|numeric|min:0',
            'usage_limit' => 'nullable|integer|min:1',
            'per_user_limit' => 'nullable|integer|min:1',
            'starts_at' => 'nullable|date',
            'expires_at' => 'nullable|date|after:starts_at',
            'is_active' => 'boolean',
        ]);

        $validated['code'] = Str::upper($validated['code']);
        $discount = Discount::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'کد تخفیف ایجاد شد',
            'data' => $discount,
        ], 201);
    }

    public function show(Discount $discount)
    {
        return response()->json([
            'success' => true,
            'data' => $discount,
        ]);
    }

    public function update(Request $request, Discount $discount)
    {
        $validated = $request->validate([
            'code' => 'sometimes|string|max:50|unique:discounts,code,' . $discount->id,
            'name' => 'sometimes|string|max:255',
            'description' => 'nullable|string',
            'type' => 'sometimes|in:percentage,fixed',
            'value' => 'sometimes|numeric|min:0',
            'min_purchase' => 'nullable|numeric|min:0',
            'max_discount' => 'nullable|numeric|min:0',
            'usage_limit' => 'nullable|integer|min:1',
            'per_user_limit' => 'nullable|integer|min:1',
            'starts_at' => 'nullable|date',
            'expires_at' => 'nullable|date',
            'is_active' => 'sometimes|boolean',
        ]);

        if (isset($validated['code'])) {
            $validated['code'] = Str::upper($validated['code']);
        }

        $discount->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'کد تخفیف ویرایش شد',
            'data' => $discount->fresh(),
        ]);
    }

    public function destroy(Discount $discount)
    {
        $discount->delete();
        return response()->json([
            'success' => true,
            'message' => 'کد تخفیف حذف شد',
        ]);
    }

    public function toggle(Discount $discount)
    {
        $discount->update(['is_active' => !$discount->is_active]);
        return response()->json([
            'success' => true,
            'message' => $discount->is_active ? 'فعال شد' : 'غیرفعال شد',
            'data' => $discount,
        ]);
    }
}