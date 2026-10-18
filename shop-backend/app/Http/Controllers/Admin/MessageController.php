<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Message;
use Illuminate\Http\Request;

class MessageController extends Controller
{
    /**
     * لیست پیام‌ها با جستجو، فیلتر و صفحه‌بندی
     */
    public function index(Request $request)
    {
        $query = Message::latest();

        // ── جستجو ──
        if ($search = $request->query('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('last_name', 'like', "%{$search}%")
                  ->orWhere('phone', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%")
                  ->orWhere('message', 'like', "%{$search}%");
            });
        }

        // ── فیلتر وضعیت ──
        if ($request->query('status') === 'read') {
            $query->where('is_read', true);
        } elseif ($request->query('status') === 'unread') {
            $query->where('is_read', false);
        }

        $messages = $query->paginate(15);

        return response()->json($messages);
    }

    /**
     * نمایش تک پیام
     */
    public function show(Message $message)
    {
        // اگر خوانده نشده، علامت خوانده شده بزن
        if (!$message->is_read) {
            $message->update(['is_read' => true]);
        }

        return response()->json(['data' => $message->fresh()]);
    }

    /**
     * تغییر وضعیت خوانده/خوانده‌نشده
     */
    public function update(Request $request, Message $message)
    {
        $validated = $request->validate([
            'is_read' => 'required|boolean',
        ]);

        $message->update(['is_read' => $validated['is_read']]);

        return response()->json([
            'success' => true,
            'message' => 'وضعیت پیام به‌روزرسانی شد',
            'data'    => $message->fresh(),
        ]);
    }

    /**
     * حذف پیام
     */
    public function destroy(Message $message)
    {
        $message->delete();

        return response()->json([
            'success' => true,
            'message' => 'پیام حذف شد',
        ]);
    }

    /**
     * آمار پیام‌ها
     */
    public function statistics()
    {
        $stats = [
            'total'  => Message::count(),
            'unread' => Message::where('is_read', false)->count(),
            'read'   => Message::where('is_read', true)->count(),
        ];

        return response()->json([
            'success' => true,
            'data'    => $stats,
        ]);
    }
}