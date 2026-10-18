<?php

namespace App\Http\Middleware;

use Illuminate\Auth\Middleware\Authenticate as Middleware;
use Illuminate\Http\Request;

class Authenticate extends Middleware
{
    /**
     * Handle an incoming request.
     */
    protected function redirectTo(Request $request): ?string
    {
        // ✅ اگه درخواست JSON یا API هست، null برگردون (یعنی redirect نکن)
        return $request->expectsJson() ? null : route('login');
    }
}