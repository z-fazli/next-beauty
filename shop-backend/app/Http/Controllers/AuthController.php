<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    /**
     * ثبت‌نام کاربر جدید
     */
    public function register(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'phone' => 'required|string|max:20|unique:users,phone',
            'email' => 'nullable|email|max:255|unique:users,email',
            'password' => 'required|string|min:6|confirmed',
        ], [
            'name.required' => 'نام الزامی است',
            'phone.required' => 'شماره تلفن الزامی است',
            'phone.unique' => 'این شماره تلفن قبلاً ثبت شده است',
            'password.required' => 'رمز عبور الزامی است',
            'password.min' => 'رمز عبور باید حداقل ۶ کاراکتر باشد',
            'password.confirmed' => 'تکرار رمز عبور مطابقت ندارد',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'خطا در اعتبارسنجی',
                'errors' => $validator->errors(),
            ], 422);
        }

        $user = User::create([
            'name' => $request->name,
            'phone' => $request->phone,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'is_admin' => false,
        ]);

        $token = $user->createToken('auth-token')->plainTextToken;

        return response()->json([
            'success' => true,
            'message' => 'ثبت‌نام با موفقیت انجام شد',
            'data' => [
                'user' => $user,
                'token' => $token,
            ],
        ], 201);
    }

    /**
     * ورود کاربر
     */
    public function login(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'phone' => 'required|string',
            'password' => 'required|string',
        ], [
            'phone.required' => 'شماره تلفن الزامی است',
            'password.required' => 'رمز عبور الزامی است',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'خطا در اعتبارسنجی',
                'errors' => $validator->errors(),
            ], 422);
        }

        $user = User::where('phone', $request->phone)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            return response()->json([
                'success' => false,
                'message' => 'شماره تلفن یا رمز عبور اشتباه است',
            ], 401);
        }

        // حذف توکن‌های قبلی (اختیاری - برای امنیت بیشتر)
        // $user->tokens()->delete();

        $token = $user->createToken('auth-token')->plainTextToken;

        return response()->json([
            'success' => true,
            'message' => 'خوش آمدید ' . $user->name,
            'data' => [
                'user' => $user,
                'token' => $token,
                'is_admin' => $user->is_admin,
            ],
        ]);
    }

    /**
     * خروج کاربر
     */
    public function logout(Request $request)
    {
        // حذف توکن فعلی
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'success' => true,
            'message' => 'با موفقیت خارج شدید',
        ]);
    }

    /**
     * خروج از همه دستگاه‌ها
     */
    public function logoutAll(Request $request)
    {
        $request->user()->tokens()->delete();

        return response()->json([
            'success' => true,
            'message' => 'از همه دستگاه‌ها خارج شدید',
        ]);
    }

    /**
     * اطلاعات کاربر جاری
     */
    public function me(Request $request)
    {
        $user = $request->user();
        $user->loadCount(['orders', 'orders as completed_orders' => function ($q) {
            $q->where('status', 'completed');
        }]);

        return response()->json([
            'success' => true,
            'data' => $user,
        ]);
    }

    /**
     * ویرایش پروفایل
     */
    public function updateProfile(Request $request)
    {
        $user = $request->user();

        $validator = Validator::make($request->all(), [
            'name' => 'sometimes|string|max:255',
            'email' => [
                'nullable',
                'email',
                'max:255',
                Rule::unique('users')->ignore($user->id),
            ],
        ], [
            'email.unique' => 'این ایمیل قبلاً استفاده شده است',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'خطا در اعتبارسنجی',
                'errors' => $validator->errors(),
            ], 422);
        }

        $user->update($request->only(['name', 'email']));

        return response()->json([
            'success' => true,
            'message' => 'پروفایل با موفقیت ویرایش شد',
            'data' => $user->fresh(),
        ]);
    }

    /**
     * تغییر رمز عبور
     */
    public function changePassword(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'current_password' => 'required|string',
            'new_password' => 'required|string|min:6|confirmed|different:current_password',
        ], [
            'current_password.required' => 'رمز عبور فعلی الزامی است',
            'new_password.required' => 'رمز عبور جدید الزامی است',
            'new_password.min' => 'رمز عبور جدید باید حداقل ۶ کاراکتر باشد',
            'new_password.confirmed' => 'تکرار رمز عبور جدید مطابقت ندارد',
            'new_password.different' => 'رمز عبور جدید نباید با رمز فعلی یکسان باشد',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'خطا در اعتبارسنجی',
                'errors' => $validator->errors(),
            ], 422);
        }

        $user = $request->user();

        if (!Hash::check($request->current_password, $user->password)) {
            return response()->json([
                'success' => false,
                'message' => 'رمز عبور فعلی اشتباه است',
            ], 422);
        }

        $user->update([
            'password' => Hash::make($request->new_password),
        ]);

        // حذف همه توکن‌ها به جز توکن فعلی
        $currentTokenId = $user->currentAccessToken()->id;
        $user->tokens()->where('id', '!=', $currentTokenId)->delete();

        return response()->json([
            'success' => true,
            'message' => 'رمز عبور با موفقیت تغییر کرد',
        ]);
    }

    /**
     * فراموشی رمز عبور (ارسال لینک)
     */
    public function forgotPassword(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'phone' => 'required|string|exists:users,phone',
        ], [
            'phone.exists' => 'کاربری با این شماره تلفن یافت نشد',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'خطا در اعتبارسنجی',
                'errors' => $validator->errors(),
            ], 422);
        }

        // در حالت واقعی باید SMS ارسال شود
        // اینجا فقط شبیه‌سازی می‌کنیم
        $code = rand(100000, 999999);

        // ذخیره کد در cache برای ۱۰ دقیقه
        cache()->put('reset_code_' . $request->phone, $code, now()->addMinutes(10));

        return response()->json([
            'success' => true,
            'message' => 'کد بازیابی رمز عبور ارسال شد',
            // در حالت واقعی نباید کد رو برگردونید، فقط برای تست:
            'debug_code' => $code,
        ]);
    }

    /**
     * بازنشانی رمز عبور با کد تایید
     */
    public function resetPassword(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'phone' => 'required|string|exists:users,phone',
            'code' => 'required|string|size:6',
            'password' => 'required|string|min:6|confirmed',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'خطا در اعتبارسنجی',
                'errors' => $validator->errors(),
            ], 422);
        }

        $cachedCode = cache()->get('reset_code_' . $request->phone);

        if (!$cachedCode || $cachedCode != $request->code) {
            return response()->json([
                'success' => false,
                'message' => 'کد تایید نامعتبر یا منقضی شده است',
            ], 422);
        }

        $user = User::where('phone', $request->phone)->first();
        $user->update([
            'password' => Hash::make($request->password),
        ]);

        // حذف کد از cache
        cache()->forget('reset_code_' . $request->phone);

        // حذف همه توکن‌های کاربر (برای امنیت)
        $user->tokens()->delete();

        $token = $user->createToken('auth-token')->plainTextToken;

        return response()->json([
            'success' => true,
            'message' => 'رمز عبور با موفقیت تغییر کرد',
            'data' => [
                'user' => $user,
                'token' => $token,
            ],
        ]);
    }
}