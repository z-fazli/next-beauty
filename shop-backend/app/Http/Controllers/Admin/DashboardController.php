<?php
// app/Http/Controllers/Admin/DashboardController.php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Product;
use App\Models\Order;
use App\Models\Transaction;
use App\Models\Category;
use App\Models\Brand;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        $period = $request->get('period', '30'); // پیش‌فرض ۳۰ روز

        // آمار کلی
        $stats = [
            'total_users' => User::count(),
            'total_products' => Product::count(),
            'total_categories' => Category::count(),
            'total_brands' => Brand::count(),
            'total_orders' => Order::count(),
            'pending_orders' => Order::where('status', 'pending')->count(),
            'total_revenue' => Transaction::where('status', 'success')->sum('amount'),
            'today_revenue' => Transaction::where('status', 'success')
                ->whereDate('paid_at', today())
                ->sum('amount'),
            'this_month_revenue' => Transaction::where('status', 'success')
                ->whereMonth('paid_at', now()->month)
                ->whereYear('paid_at', now()->year)
                ->sum('amount'),
        ];

        // نمودار فروش (۳۰ روز اخیر)
        $salesChart = Transaction::where('status', 'success')
            ->where('paid_at', '>=', now()->subDays($period))
            ->select(
                DB::raw('DATE(paid_at) as date'),
                DB::raw('SUM(amount) as total'),
                DB::raw('COUNT(*) as count')
            )
            ->groupBy('date')
            ->orderBy('date')
            ->get();

        // محصولات پرفروش
        $topProducts = Product::withCount(['orderItems as sold_count' => function ($q) {
                $q->select(DB::raw('SUM(quantity)'));
            }])
            ->orderByDesc('sold_count')
            ->limit(10)
            ->get(['id', 'name', 'main_image', 'price']);

        // آخرین سفارشات
        $recentOrders = Order::with(['user:id,name,phone', 'latestTransaction'])
            ->latest()
            ->limit(10)
            ->get();

        // کاربران جدید (این ماه)
        $newUsersThisMonth = User::whereMonth('created_at', now()->month)
            ->whereYear('created_at', now()->year)
            ->count();

        // محصولات با موجودی کم
        $lowStockProducts = Product::where('stock', '<', 10)
            ->where('is_active', true)
            ->limit(10)
            ->get(['id', 'name', 'stock', 'main_image']);

        // توزیع سفارشات بر اساس وضعیت
        $ordersByStatus = Order::select('status', DB::raw('COUNT(*) as count'))
            ->groupBy('status')
            ->get();

        return response()->json([
            'success' => true,
            'data' => [
                'stats' => $stats,
                'sales_chart' => $salesChart,
                'top_products' => $topProducts,
                'recent_orders' => $recentOrders,
                'new_users_this_month' => $newUsersThisMonth,
                'low_stock_products' => $lowStockProducts,
                'orders_by_status' => $ordersByStatus,
            ],
        ]);
    }
}