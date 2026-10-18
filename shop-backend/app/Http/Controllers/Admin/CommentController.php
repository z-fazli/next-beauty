<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Comment;
use Illuminate\Http\Request;

class CommentController extends Controller
{
    /**
     * GET /api/admin/comments
     * blog_slug و is_approved هر دو اختیاری هستند
     */
    public function index(Request $request)
    {
        $query = Comment::query();

        if ($request->filled('blog_slug')) {
            $query->where('blog_slug', $request->blog_slug);
        }

        if ($request->filled('is_approved')) {
            $query->where('is_approved', $request->is_approved === 'true');
        }

        $comments = $query->orderBy('created_at', 'desc')->paginate(15);

        return response()->json($comments);
    }

    public function show(Comment $comment)
    {
        return response()->json($comment);
    }

    public function update(Request $request, Comment $comment)
    {
        $validated = $request->validate([
            'is_approved' => 'sometimes|boolean',
            'name'        => 'sometimes|string|max:255',
            'email'       => 'sometimes|email|max:255',
            'comment'     => 'sometimes|string|max:5000',
        ]);

        $comment->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'نظر با موفقیت به‌روزرسانی شد.',
            'data'    => $comment->fresh(),
        ]);
    }

    public function destroy(Comment $comment)
    {
        $comment->delete();

        return response()->json([
            'success' => true,
            'message' => 'نظر با موفقیت حذف شد.',
        ]);
    }
}