<?php

use App\Http\Controllers\Admin\{
    DashboardController,
    UserController,
    CategoryController as AdminCategoryController,
    BrandController as AdminBrandController,
    ProductController as AdminProductController,
    DiscountController,
    OrderController,
    TransactionController,
    ContactController,
    MessageController,
    BlogController,

};
use App\Http\Controllers\Api\{
    PublicProductController,
    PublicCategoryController,
    PublicBrandController,
    CheckoutController,
    PublicBlogController,
};
use App\Http\Controllers\AuthController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// =================================================================
//  مسیرهای عمومی (Public) - بدون نیاز به احراز هویت
// =================================================================

// محصولات
Route::get('products', [PublicProductController::class, 'index'])->name('public.products.index');
Route::get('products/featured', [PublicProductController::class, 'featured'])->name('public.products.featured');
Route::get('products/{slug}', [PublicProductController::class, 'show'])->name('public.products.show');

// دسته‌بندی‌ها
Route::get('categories', [PublicCategoryController::class, 'index'])->name('public.categories.index');
Route::get('categories/tree', [PublicCategoryController::class, 'tree'])->name('public.categories.tree');
Route::get('categories/{slug}', [PublicCategoryController::class, 'show'])->name('public.categories.show');
Route::get('categories/{slug}/products', [PublicCategoryController::class, 'products'])->name('public.categories.products');

// برندها
Route::get('brands', [PublicBrandController::class, 'index'])->name('public.brands.index');
Route::get('brands/{slug}', [PublicBrandController::class, 'show'])->name('public.brands.show');
Route::get('brands/{slug}/products', [PublicBrandController::class, 'products'])->name('public.brands.products');

// ارتباط با ما
Route::post('contact', [\App\Http\Controllers\Api\ContactController::class, 'store'])
    ->name('contact.store');

// ✅ نظرات بلاگ (عمومی)
Route::get('comments', [\App\Http\Controllers\Api\CommentController::class, 'index'])
    ->name('public.comments.index');
Route::post('comments', [\App\Http\Controllers\Api\CommentController::class, 'store'])
    ->name('public.comments.store');
    // مقالات
Route::get('blogs', [PublicBlogController::class, 'index'])
    ->name('public.blogs.index');

Route::get('blogs/{slug}', [PublicBlogController::class, 'show'])
    ->name('public.blogs.show');

// =================================================================
//  مسیرهای احراز هویت (Auth)
// =================================================================

Route::prefix('auth')->group(function () {
    Route::post('register', [AuthController::class, 'register']);
    Route::post('login', [AuthController::class, 'login']);
    Route::post('forgot-password', [AuthController::class, 'forgotPassword']);
    Route::post('reset-password', [AuthController::class, 'resetPassword']);
});

Route::middleware('auth:sanctum')->group(function () {
    Route::post('auth/logout', [AuthController::class, 'logout']);
    Route::post('auth/logout-all', [AuthController::class, 'logoutAll']);
    Route::get('auth/me', [AuthController::class, 'me']);
    Route::put('auth/profile', [AuthController::class, 'updateProfile']);
    Route::put('auth/password', [AuthController::class, 'changePassword']);

    Route::post('orders', [CheckoutController::class, 'store'])->name('orders.store');
});

// =================================================================
//  مسیرهای پنل ادمین (نیاز به احراز هویت + دسترسی ادمین)
// =================================================================

Route::middleware(['auth:sanctum', 'admin'])->prefix('admin')->group(function () {

    // داشبورد
    Route::get('dashboard', [DashboardController::class, 'index']);

    // کاربران
    Route::get('users', [UserController::class, 'index']);
    Route::post('users', [UserController::class, 'store']);
    Route::get('users/{user}', [UserController::class, 'show']);
    Route::put('users/{user}', [UserController::class, 'update']);
    Route::patch('users/{user}', [UserController::class, 'update']);
    Route::delete('users/{user}', [UserController::class, 'destroy']);
    Route::post('users/{user}/toggle-admin', [UserController::class, 'toggleAdmin']);

    // پیام‌ها
    Route::get('messages', [MessageController::class, 'index']);
    Route::get('messages/statistics', [MessageController::class, 'statistics']);
    Route::get('messages/{message}', [MessageController::class, 'show']);
    Route::patch('messages/{message}', [MessageController::class, 'update']);
    Route::delete('messages/{message}', [MessageController::class, 'destroy']);

    // دسته‌بندی‌ها
    Route::apiResource('categories', AdminCategoryController::class);

    // برندها
    Route::apiResource('brands', AdminBrandController::class);

    // محصولات
    Route::get('products', [AdminProductController::class, 'index']);
    Route::post('products', [AdminProductController::class, 'store']);
    Route::get('products/{product}', [AdminProductController::class, 'show']);
    Route::put('products/{product}', [AdminProductController::class, 'update']);
    Route::patch('products/{product}', [AdminProductController::class, 'update']);
    Route::delete('products/{product}', [AdminProductController::class, 'destroy']);
    Route::post('products/{product}/toggle-active', [AdminProductController::class, 'toggleActive']);
    Route::post('products/{product}/toggle-featured', [AdminProductController::class, 'toggleFeatured']);
    Route::post('products/{product}/stock', [AdminProductController::class, 'updateStock']);


    // تخفیف‌ها
    Route::get('discounts', [DiscountController::class, 'index']);
    Route::post('discounts', [DiscountController::class, 'store']);
    Route::get('discounts/{discount}', [DiscountController::class, 'show']);
    Route::put('discounts/{discount}', [DiscountController::class, 'update']);
    Route::patch('discounts/{discount}', [DiscountController::class, 'update']);
    Route::delete('discounts/{discount}', [DiscountController::class, 'destroy']);
    Route::post('discounts/{discount}/toggle', [DiscountController::class, 'toggle']);

    // سفارشات
    Route::get('orders', [OrderController::class, 'index']);
    Route::get('orders/statistics', [OrderController::class, 'statistics']);
    Route::get('orders/{order}', [OrderController::class, 'show']);
    Route::patch('orders/{order}/status', [OrderController::class, 'updateStatus']);
    Route::delete('orders/{order}', [OrderController::class, 'destroy']);

    // تراکنش‌ها
    Route::get('transactions', [TransactionController::class, 'index']);
    Route::get('transactions/statistics', [TransactionController::class, 'statistics']);
    Route::get('transactions/{transaction}', [TransactionController::class, 'show']);
    Route::patch('transactions/{transaction}/status', [TransactionController::class, 'updateStatus']);
    Route::post('transactions/{transaction}/refund', [TransactionController::class, 'refund']);
    // مدیریت مقالات بلاگ
Route::get('blogs', [BlogController::class, 'index']);
Route::post('blogs', [BlogController::class, 'store']);
Route::get('blogs/{blog}', [BlogController::class, 'show']);
Route::put('blogs/{blog}', [BlogController::class, 'update']);
Route::patch('blogs/{blog}', [BlogController::class, 'update']);
Route::delete('blogs/{blog}', [BlogController::class, 'destroy']);
Route::post('blogs/{blog}/toggle-published', [BlogController::class, 'togglePublished']);

    // ✅ نظرات بلاگ (ادمین) — داخل group
    Route::get('comments', [\App\Http\Controllers\Admin\CommentController::class, 'index']);
    Route::get('comments/{comment}', [\App\Http\Controllers\Admin\CommentController::class, 'show']);
    Route::patch('comments/{comment}', [\App\Http\Controllers\Admin\CommentController::class, 'update']);
    Route::delete('comments/{comment}', [\App\Http\Controllers\Admin\CommentController::class, 'destroy']);

}); // ⬅️ بسته شدن group