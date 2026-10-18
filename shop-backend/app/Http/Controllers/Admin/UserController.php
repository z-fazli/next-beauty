<?php
// app/Http/Controllers/Admin/UserController.php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    // لیست کاربران با فیلتر و جستجو
    public function index(Request $request)
    {
        $query = User::query();

        // جستجو
        if ($search = $request->get('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('phone', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%");
            });
        }

        // فیلتر بر اساس نقش
        if ($request->has('is_admin')) {
            $query->where('is_admin', $request->boolean('is_admin'));
        }

        // مرتب‌سازی
        $sortBy = $request->get('sort_by', 'created_at');
        $sortDir = $request->get('sort_dir', 'desc');
        $query->orderBy($sortBy, $sortDir);

        $users = $query->withCount('orders')->paginate($request->get('per_page', 20));

        return response()->json([
            'success' => true,
            'data' => $users,
        ]);
    }

    // جزئیات یک کاربر
    public function show(User $user)
    {
        $user->load(['orders' => function ($q) {
            $q->latest()->limit(10);
        }, 'addresses']);

        $user->loadCount(['orders', 'orders as total_spent' => function ($q) {
            $q->where('status', 'completed');
        }]);

        return response()->json([
            'success' => true,
            'data' => $user,
        ]);
    }

    // ساخت کاربر جدید
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'phone' => 'required|string|unique:users,phone|max:20',
            'email' => 'nullable|email|unique:users,email',
            'password' => 'required|string|min:6',
            'is_admin' => 'boolean',
        ]);

        $validated['password'] = Hash::make($validated['password']);
        $user = User::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'کاربر با موفقیت ایجاد شد',
            'data' => $user,
        ], 201);
    }

    // ویرایش کاربر
    public function update(Request $request, User $user)
    {
        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'phone' => ['sometimes', 'string', 'max:20', Rule::unique('users')->ignore($user->id)],
            'email' => ['nullable', 'email', Rule::unique('users')->ignore($user->id)],
            'password' => 'sometimes|string|min:6',
            'is_admin' => 'sometimes|boolean',
        ]);

        if (isset($validated['password'])) {
            $validated['password'] = Hash::make($validated['password']);
        }

        $user->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'کاربر با موفقیت ویرایش شد',
            'data' => $user->fresh(),
        ]);
    }

    // حذف کاربر
    public function destroy(User $user)
    {
        // جلوگیری از حذف خود
        if ($user->id === auth()->id()) {
            return response()->json([
                'success' => false,
                'message' => 'شما نمی‌توانید حساب خود را حذف کنید',
            ], 422);
        }

        $user->delete();

        return response()->json([
            'success' => true,
            'message' => 'کاربر با موفقیت حذف شد',
        ]);
    }

    // تغییر وضعیت ادمین
    public function toggleAdmin(User $user)
    {
        if ($user->id === auth()->id()) {
            return response()->json([
                'success' => false,
                'message' => 'شما نمی‌توانید نقش خود را تغییر دهید',
            ], 422);
        }

        $user->update(['is_admin' => !$user->is_admin]);

        return response()->json([
            'success' => true,
            'message' => $user->is_admin ? 'کاربر ادمین شد' : 'دسترسی ادمین لغو شد',
            'data' => $user,
        ]);
    }
}