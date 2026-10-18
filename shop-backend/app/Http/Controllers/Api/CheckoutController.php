<?php

namespace App\Http\Controllers\Api; // ← namespace واقعی کنترلر چک‌اوت خودتان

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CheckoutController extends Controller
{
    public function store(Request $request)
    {
        $validated = $request->validate([
            'address'             => 'required|array',
            'address.full_name'   => 'required|string|max:255',
            'address.phone'       => 'required|string|max:50',
            'address.address'     => 'required|string',
            'address.city'        => 'nullable|string|max:255',
            'address.province'    => 'nullable|string|max:255',
            'address.postal_code' => 'nullable|string|max:20',

            'items'               => 'required|array|min:1',
            'items.*.product_id'  => 'required|integer|exists:products,id',
            'items.*.quantity'    => 'required|integer|min:1',

            'payment_method'      => 'required|in:card,cod,wallet',
            'notes'               => 'nullable|string|max:1000',
        ]);

        $user = $request->user();

        try {
            $order = DB::transaction(function () use ($user, $validated) {

                // ۱) ساخت آدرس
                $address = $user->addresses()->create([
                    'full_name'   => $validated['address']['full_name'],
                    'phone'       => $validated['address']['phone'],
                    'address'     => $validated['address']['address'],
                    'city'        => $validated['address']['city'] ?? null,
                    'province'    => $validated['address']['province'] ?? null,
                    'postal_code' => $validated['address']['postal_code'] ?? null,
                    'is_default'  => false,
                ]);

                // ۲) محاسبه مبالغ + بررسی موجودی
                $totalAmount = 0;
                $itemsData   = [];

                foreach ($validated['items'] as $item) {
                    $product = Product::findOrFail($item['product_id']);

                    if ($product->stock < $item['quantity']) {
                        throw ValidationException::withMessages([
                            'items' => ["موجودی کافی برای محصول «{$product->name}» وجود ندارد."],
                        ]);
                    }

                    $lineTotal   = $product->price * $item['quantity'];
                    $totalAmount += $lineTotal;

                    $itemsData[] = [
                        'product_id'    => $product->id,
                        'product_name'  => $product->name,
                        'product_image' => $product->image,
                        'quantity'      => $item['quantity'],
                        'price'         => $product->price,
                        'total'         => $lineTotal,
                    ];

                    $product->decrement('stock', $item['quantity']);
                }

                // ۳) ساخت سفارش
                $order = $user->orders()->create([
                    'address_id'      => $address->id,
                    'order_number'    => $this->generateOrderNumber(),
                    'total_amount'    => $totalAmount,
                    'discount_amount' => 0,
                    'shipping_cost'   => 0,
                    'final_amount'    => $totalAmount,
                    'status'          => 'pending',
                    'payment_status'  => 'pending',
                    'payment_method'  => $validated['payment_method'],
                    'notes'           => $validated['notes'] ?? null,
                ]);

                // ۴) ساخت آیتم‌های سفارش
                foreach ($itemsData as $data) {
                    $order->items()->create($data);
                }

                // ۵) ساخت رکورد پرداخت
                $order->payment()->create([
                    'payment_method' => $validated['payment_method'],
                    'amount'         => $totalAmount,
                    'status'         => 'pending',
                ]);

                return $order;
            });

            return response()->json([
                'success' => true,
                'message' => 'سفارش با موفقیت ثبت شد',
                'data'    => [
                    'id'           => $order->id,
                    'order_number' => $order->order_number,
                ],
            ], 201);

        } catch (ValidationException $e) {
            return response()->json([
                'message' => $e->getMessage(),
                'errors'  => $e->errors(),
            ], 422);
        } catch (\Exception $e) {
            report($e); // ثبت در laravel.log
            return response()->json([
                'message' => 'خطا در ثبت سفارش: ' . $e->getMessage(),
            ], 500);
        }
    }

    private function generateOrderNumber(): string
    {
        do {
            $number = 'ORD-' . now()->format('ymd') . '-'
                    . str_pad((string) random_int(1, 99999), 5, '0', STR_PAD_LEFT);
        } while (Order::where('order_number', $number)->exists());

        return $number;
    }
}