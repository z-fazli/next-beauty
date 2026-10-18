<?php
// app/Http/Controllers/Admin/OrderController.php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Transaction;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class OrderController extends Controller
{
      public function index(Request $request)
    {
        $query = Order::with(['user', 'address', 'items.product', 'payment'])
                      ->latest();

        // جستجو
        if ($search = $request->query('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('order_number', 'like', "%{$search}%")
                  ->orWhereHas('user', function ($uq) use ($search) {
                      $uq->where('name', 'like', "%{$search}%")
                         ->orWhere('phone', 'like', "%{$search}%");
                  });
            });
        }

        // فیلتر وضعیت
        if ($status = $request->query('status')) {
            $query->where('status', $status);
        }

        $orders = $query->paginate(15);

        return response()->json($orders);
    }

     public function show($order)
    {
        $order = Order::with(['user', 'address', 'items.product', 'payment', 'transactions'])
                      ->findOrFail($order);

        return response()->json(['data' => $order]);
    }

    public function updateStatus(Request $request, Order $order)
    {
        $validated = $request->validate([
            'status' => 'required|in:pending,processing,shipped,delivered,cancelled,completed',
            'note' => 'nullable|string|max:500',
        ]);

        DB::beginTransaction();
        try {
            $oldStatus = $order->status;
            $order->update(['status' => $validated['status']]);

            // اگر سفارش لغو شد، موجودی رو برگردون
            if ($validated['status'] === 'cancelled' && $oldStatus !== 'cancelled') {
                foreach ($order->items as $item) {
                    if ($item->product) {
                        $item->product->increment('stock', $item->quantity);
                    }
                }
            }

            // اگر سفارش تکمیل شد
            if ($validated['status'] === 'completed') {
                $order->update(['completed_at' => now()]);
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'وضعیت سفارش به‌روزرسانی شد',
                'data' => $order->fresh(),
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'خطا در به‌روزرسانی: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function destroy(Order $order)
    {
        if (in_array($order->status, ['completed', 'processing'])) {
            return response()->json([
                'success' => false,
                'message' => 'سفارشات تکمیل شده یا در حال پردازش قابل حذف نیستند',
            ], 422);
        }

        $order->delete();
        return response()->json([
            'success' => true,
            'message' => 'سفارش حذف شد',
        ]);
    }

    public function statistics(Request $request)
    {
        $stats = [
            'today' => Order::whereDate('created_at', today())->count(),
            'this_week' => Order::whereBetween('created_at', [now()->startOfWeek(), now()->endOfWeek()])->count(),
            'this_month' => Order::whereMonth('created_at', now()->month)->count(),
            'pending' => Order::where('status', 'pending')->count(),
            'processing' => Order::where('status', 'processing')->count(),
            'shipped' => Order::where('status', 'shipped')->count(),
            'delivered' => Order::where('status', 'delivered')->count(),
            'cancelled' => Order::where('status', 'cancelled')->count(),
        ];

        return response()->json([
            'success' => true,
            'data' => $stats,
        ]);
    }
}