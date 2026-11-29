<?php

namespace App\Http\Controllers\Admin;


use App\Http\Controllers\Controller;
use App\Models\Blog;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class BlogController extends Controller
{
    // دریافت فهرست مقالات
    public function index(Request $request)
    {
        $query = Blog::query();

        // جستجو
        if ($search = $request->get('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('slug', 'like', "%{$search}%");
            });
        }

        // فیلتر وضعیت انتشار
        if ($request->has('is_published')) {
            $query->where(
                'is_published',
                $request->boolean('is_published')
            );
        }

        $blogs = $query
            ->withCount([
                'comments' => function ($q) {
                    $q->where('is_approved', true);
                }
            ])
            ->orderBy('created_at', 'desc')
            ->paginate($request->get('per_page', 20));

        return response()->json([
            'success' => true,
            'data' => $blogs,
        ]);
    }

    // ایجاد مقاله
    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'slug' => 'required|string|max:255|unique:blogs,slug',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:5120',
            'caption' => 'nullable|string|max:255',
            'excerpt' => 'nullable|string',
            'subtitle1' => 'nullable|string|max:255',
            'description1' => 'nullable|string',
            'subtitle2' => 'nullable|string|max:255',
            'description2' => 'nullable|string',
            'is_published' => 'sometimes|boolean',
        ]);

        if ($request->hasFile('image')) {
    $validated['image'] = $request->file('image')->store('blogs', 'public');
}
        $blog = Blog::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'مقاله با موفقیت ایجاد شد.',
            'data' => $blog,
        ], 201);
    }

    // نمایش یک مقاله
    public function show(Blog $blog)
    {
        $blog->loadCount([
            'comments' => function ($q) {
                $q->where('is_approved', true);
            }
        ]);

        return response()->json([
            'success' => true,
            'data' => $blog,
        ]);
    }

    // ویرایش مقاله
    public function update(Request $request, Blog $blog)
    {
        $validated = $request->validate([
            'title' => 'sometimes|required|string|max:255',
            'slug' => [
                'sometimes',
                'required',
                'string',
                'max:255',
                Rule::unique('blogs', 'slug')->ignore($blog->id),
            ],
            'image' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:5120',
            'caption' => 'nullable|string|max:255',
            'excerpt' => 'nullable|string',
            'subtitle1' => 'nullable|string|max:255',
            'description1' => 'nullable|string',
            'subtitle2' => 'nullable|string|max:255',
            'description2' => 'nullable|string',
            'is_published' => 'sometimes|boolean',
        ]);
        if ($request->hasFile('image')) {
    $validated['image'] = $request->file('image')->store('blogs', 'public');
}

        $blog->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'مقاله با موفقیت ویرایش شد.',
            'data' => $blog->fresh(),
        ]);
    }

    // حذف مقاله
    public function destroy(Blog $blog)
    {
        // برای حفظ نظرات قبلی، مقاله دارای نظر حذف نمی‌شود.
        if ($blog->comments()->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'این مقاله دارای نظر است و برای حفظ نظرات قابل حذف نیست.',
            ], 422);
        }

        $blog->delete();

        return response()->json([
            'success' => true,
            'message' => 'مقاله با موفقیت حذف شد.',
        ]);
    }

    // تغییر وضعیت انتشار
    public function togglePublished(Blog $blog)
    {
        $blog->update([
            'is_published' => !$blog->is_published,
        ]);

        return response()->json([
            'success' => true,
            'message' => $blog->is_published
                ? 'مقاله منتشر شد.'
                : 'انتشار مقاله متوقف شد.',
            'data' => $blog,
        ]);
    }
}
