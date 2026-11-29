<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Blog;

class PublicBlogController extends Controller
{
    public function index()
    {
        $blogs = Blog::where('is_published', true)
            ->withCount([
                'comments' => function ($query) {
                    $query->where('is_approved', true);
                }
            ])
            ->latest()
            ->get();

        return response()->json([
            'success' => true,
            'count' => $blogs->count(),
            'data' => $blogs,
        ]);
    }

    public function show($slug)
    {
        $blog = Blog::where('slug', $slug)
            ->where('is_published', true)
            ->withCount([
                'comments' => function ($query) {
                    $query->where('is_approved', true);
                }
            ])
            ->first();

        if (!$blog) {
            return response()->json([
                'success' => false,
                'message' => 'مقاله موردنظر یافت نشد.',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $blog,
        ]);
    }
}