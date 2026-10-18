<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Message;
use Illuminate\Http\Request;

class ContactController extends Controller
{
    /**
     * دریافت و ذخیره پیام از فرم ارتباط با ما
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name'      => 'required|string|max:255',
            'last_name' => 'required|string|max:255',
            'phone'     => 'required|string|min:10|max:20',
            'email'     => 'nullable|email|max:255',
            'message'   => 'required|string|min:5|max:5000',
        ], [
            'name.required'      => 'نام الزامی است',
            'last_name.required' => 'نام خانوادگی الزامی است',
            'phone.required'     => 'شماره تماس الزامی است',
            'phone.min'          => 'شماره تماس معتبر نیست',
            'email.email'        => 'ایمیل معتبر نیست',
            'message.required'   => 'متن پیام الزامی است',
            'message.min'        => 'متن پیام باید حداقل ۵ کاراکتر باشد',
        ]);

        Message::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'پیام شما با موفقیت ارسال شد. به‌زودی با شما تماس خواهیم گرفت.',
        ], 201);
    }
}