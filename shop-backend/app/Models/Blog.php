<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\Comment;

class Blog extends Model
{
    protected $fillable = [
        'slug',
        'title',
        'image',
        'caption',
        'excerpt',
        'subtitle1',
        'description1',
        'subtitle2',
        'description2',
        'is_published',
    ];

    protected $casts = [
        'is_published' => 'boolean',
    ];

    public function comments()
    {
        return $this->hasMany(Comment::class, 'blog_slug', 'slug');
    }
}