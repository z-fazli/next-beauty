<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Comment;
use Illuminate\Http\Request;

class CommentController extends Controller
{
    /**
     * POST /api/comments
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'blog_slug' => 'required|string|max:255',
            'name'      => 'required|string|max:255',
            'email'     => 'required|email|max:255',
            'comment'   => 'required|string|max:5000',
        ]);

        $comment = Comment::create([
            'blog_slug'   => $validated['blog_slug'],
            'name'        => $validated['name'],
            'email'       => $validated['email'],
            'comment'     => $validated['comment'],
            'is_approved' => true,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'نظر شما با موفقیت ثبت شد.',
            'data'    => $comment,
        ], 201);
    }

    /**
     * GET /api/comments?blog_slug=argan-oil
     */
    public function index(Request $request)
    {
        $blogSlug = $request->query('blog_slug');

        if (!$blogSlug) {
            return response()->json([
                'success' => false,
                'message' => 'blog_slug الزامی است.',
            ], 422);
        }

        $comments = Comment::where('blog_slug', $blogSlug)
            ->where('is_approved', true)
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'count'   => $comments->count(),
            'data'    => $comments,
        ]);
    }
}