<?php
// app/Http/Controllers/Admin/TransactionController.php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use Illuminate\Http\Request;

class TransactionController extends Controller
{
    public function index(Request $request)
    {
        $query = Transaction::with(['user:id,name,phone', 'order:id,order_number,total']);

        if ($search = $request->get('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('transaction_id', 'like', "%{$search}%")
                  ->orWhere('reference_id', 'like', "%{$search}%")
                  ->orWhereHas('user', fn($u) => $u->where('phone', 'like', "%{$search}%"));
            });
        }

        if ($status = $request->get('status')) {
            $query->where('status', $status);
        }

        if ($method = $request->get('method')) {
            $query->where('method', $method);
        }

        if ($from = $request->get('from_date')) {
            $query->whereDate('created_at', '>=', $from);
        }
        if ($to = $request->get('to_date')) {
            $query->whereDate('created_at', '<=', $to);
        }

        $transactions = $query->latest()->paginate($request->get('per_page', 20));

        // جمع کل
        $totalAmount = (clone $query)->sum('amount');
        $successAmount = (clone $query)->where('status', 'success')->sum('amount');

        return response()->json([
            'success' => true,
            'data' => $transactions,
            'meta' => [
                'total_amount' => $totalAmount,
                'success_amount' => $successAmount,
            ],
        ]);
    }

    public function show(Transaction $transaction)
    {
        $transaction->load(['user', 'order.user', 'order.items']);
        return response()->json([
            'success' => true,
            'data' => $transaction,
        ]);
    }

    public function updateStatus(Request $request, Transaction $transaction)
    {
        $validated = $request->validate([
            'status' => 'required|in:pending,success,failed,refunded',
            'description' => 'nullable|string|max:500',
        ]);

        $data = ['status' => $validated['status']];
        if ($validated['status'] === 'success') {
            $data['paid_at'] = now();
        }
        if (!empty($validated['description'])) {
            $data['description'] = $validated['description'];
        }

        $transaction->update($data);

        // اگر تراکنش موفق شد، سفارش رو هم به‌روز کن
        if ($validated['status'] === 'success' && $transaction->order) {
            $transaction->order->update(['status' => 'processing']);
        }

        return response()->json([
            'success' => true,
            'message' => 'وضعیت تراکنش به‌روزرسانی شد',
            'data' => $transaction->fresh(),
        ]);
    }

    public function refund(Request $request, Transaction $transaction)
    {
        if ($transaction->status !== 'success') {
            return response()->json([
                'success' => false,
                'message' => 'فقط تراکنش‌های موفق قابل بازگشت هستند',
            ], 422);
        }

        $validated = $request->validate([
            'reason' => 'required|string|max:500',
        ]);

        $transaction->update([
            'status' => 'refunded',
            'description' => $validated['reason'],
        ]);

        // موجودی رو برگردون
        if ($transaction->order) {
            foreach ($transaction->order->items as $item) {
                if ($item->product) {
                    $item->product->increment('stock', $item->quantity);
                }
            }
            $transaction->order->update(['status' => 'cancelled']);
        }

        return response()->json([
            'success' => true,
            'message' => 'بازگشت وجه با موفقیت انجام شد',
            'data' => $transaction->fresh(),
        ]);
    }

    public function statistics(Request $request)
    {
        $stats = [
            'total_transactions' => Transaction::count(),
            'success_transactions' => Transaction::where('status', 'success')->count(),
            'failed_transactions' => Transaction::where('status', 'failed')->count(),
            'pending_transactions' => Transaction::where('status', 'pending')->count(),
            'refunded_transactions' => Transaction::where('status', 'refunded')->count(),
            'total_revenue' => Transaction::where('status', 'success')->sum('amount'),
            'today_revenue' => Transaction::where('status', 'success')->whereDate('paid_at', today())->sum('amount'),
            'this_month_revenue' => Transaction::where('status', 'success')
                ->whereMonth('paid_at', now()->month)
                ->whereYear('paid_at', now()->year)
                ->sum('amount'),
        ];

        return response()->json([
            'success' => true,
            'data' => $stats,
        ]);
    }
}