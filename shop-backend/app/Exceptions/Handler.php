<?php

namespace App\Exceptions;

use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Foundation\Exceptions\Handler as ExceptionHandler;
use Illuminate\Http\Request;
use Illuminate\Session\TokenMismatchException;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;
use Symfony\Component\HttpKernel\Exception\HttpException;
use Symfony\Component\HttpKernel\Exception\MethodNotAllowedHttpException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;
use Throwable;

class Handler extends ExceptionHandler
{
    /**
     * فیلدهایی که هرگز در flash session نمایش داده نمی‌شوند
     *
     * @var array<int, string>
     */
    protected $dontFlash = [
        'current_password',
        'password',
        'password_confirmation',
    ];

    /**
     * ثبت callback های مدیریت خطا
     *
     * @return void
     */
    public function register(): void
    {
        $this->reportable(function (Throwable $e) {
            //
        });
    }

    /**
     * رندر یک Exception به پاسخ HTTP
     *
     * @param  Request  $request
     * @param  Throwable  $e
     * @return Response
     *
     * @throws Throwable
     */
    public function render($request, Throwable $e): Response
    {
        // 🛡️ اگر درخواست API هست، JSON برگردون
        if ($request->is('api/*') || $request->expectsJson()) {
            return $this->renderApiException($request, $e);
        }

        return parent::render($request, $e);
    }

    /**
     * مدیریت خطاها برای درخواست‌های API
     *
     * @param  Request  $request
     * @param  Throwable  $e
     * @return Response
     */
    protected function renderApiException(Request $request, Throwable $e): Response
    {
        // 🔴 404 - مدل پیدا نشد (مثلاً Product, Category, ...)
        if ($e instanceof ModelNotFoundException) {
            $modelName = class_basename($e->getModel());
            return response()->json([
                'success' => false,
                'message' => $this->getModelNotFoundMessage($modelName),
                'resource' => $modelName
            ], 404);
        }

        // 🔴 404 - مسیر (Route) پیدا نشد
        if ($e instanceof NotFoundHttpException) {
            return response()->json([
                'success' => false,
                'message' => 'صفحه یا منبع درخواستی یافت نشد'
            ], 404);
        }

        // 🟡 401 - احراز هویت نامعتبر
        if ($e instanceof AuthenticationException) {
            return response()->json([
                'success' => false,
                'message' => 'لطفاً ابتدا وارد حساب کاربری خود شوید'
            ], 401);
        }

        // 🟠 403 - دسترسی غیرمجاز
        if ($e instanceof AuthorizationException || $e instanceof AccessDeniedHttpException) {
            return response()->json([
                'success' => false,
                'message' => 'شما دسترسی لازم برای انجام این عملیات را ندارید'
            ], 403);
        }

        // 🔵 405 - متد HTTP غیرمجاز
        if ($e instanceof MethodNotAllowedHttpException) {
            return response()->json([
                'success' => false,
                'message' => 'متد HTTP ارسالی مجاز نیست'
            ], 405);
        }

        // 🟡 419 - توکن CSRF نامعتبر
        if ($e instanceof TokenMismatchException) {
            return response()->json([
                'success' => false,
                'message' => 'توکن CSRF نامعتبر است. لطفاً صفحه را رفرش کنید'
            ], 419);
        }

        // 🟣 422 - خطای اعتبارسنجی (Validation)
        if ($e instanceof ValidationException) {
            return response()->json([
                'success' => false,
                'message' => 'اطلاعات ارسالی معتبر نیست',
                'errors' => $e->errors()
            ], 422);
        }

        // ⚪ سایر HttpException ها
        if ($e instanceof HttpException) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage() ?: 'خطای HTTP'
            ], $e->getStatusCode());
        }

        // ⚫ 500 - خطای عمومی سرور
        return $this->renderServerError($request, $e);
    }

    /**
     * رندر خطاهای سرور (500)
     *
     * @param  Request  $request
     * @param  Throwable  $e
     * @return Response
     */
    protected function renderServerError(Request $request, Throwable $e): Response
    {
        // در حالت debug، اطلاعات کامل نشان بده
        if (config('app.debug')) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
                'exception' => get_class($e),
                'file' => $e->getFile(),
                'line' => $e->getLine(),
                'trace' => collect($e->getTrace())->take(10)->map(function ($trace) {
                    return [
                        'file' => $trace['file'] ?? null,
                        'line' => $trace['line'] ?? null,
                        'function' => $trace['function'] ?? null,
                        'class' => $trace['class'] ?? null,
                    ];
                })->all()
            ], 500);
        }

        // در production، پیام عمومی نشان بده
        return response()->json([
            'success' => false,
            'message' => 'خطای سرور. لطفاً بعداً تلاش کنید'
        ], 500);
    }

    /**
     * پیام مناسب برای هر مدل
     *
     * @param  string  $modelName
     * @return string
     */
    protected function getModelNotFoundMessage(string $modelName): string
    {
        return match($modelName) {
            'Product'       => 'محصول درخواستی یافت نشد',
            'Category'      => 'دسته‌بندی درخواستی یافت نشد',
            'Brand'         => 'برند درخواستی یافت نشد',
            'User'          => 'کاربر درخواستی یافت نشد',
            'Order'         => 'سفارش درخواستی یافت نشد',
            'Discount'      => 'کد تخفیف درخواستی یافت نشد',
            'Transaction'   => 'تراکنش درخواستی یافت نشد',
            'ProductImage'  => 'تصویر محصول یافت نشد',
            'ProductVariant'=> 'تنوع محصول یافت نشد',
            'Address'       => 'آدرس درخواستی یافت نشد',
            'Review'        => 'نظر درخواستی یافت نشد',
            'Cart'          => 'سبد خرید یافت نشد',
            'CartItem'      => 'آیتم سبد خرید یافت نشد',
            'Wishlist'      => 'لیست علاقه‌مندی‌ها یافت نشد',
            'Coupon'        => 'کوپن درخواستی یافت نشد',
            'Shipping'      => 'روش ارسال یافت نشد',
            'Payment'       => 'روش پرداخت یافت نشد',
            default         => "{$modelName} درخواستی یافت نشد"
        };
    }

    /**
     * تبدیل یک AuthenticationException به پاسخ
     *
     * @param  Request  $request
     * @param  AuthenticationException  $exception
     * @return Response
     */
    protected function unauthenticated($request, AuthenticationException $exception): Response
    {
        if ($request->is('api/*') || $request->expectsJson()) {
            return response()->json([
                'success' => false,
                'message' => 'لطفاً ابتدا وارد حساب کاربری خود شوید'
            ], 401);
        }

        return parent::unauthenticated($request, $exception);
    }
}