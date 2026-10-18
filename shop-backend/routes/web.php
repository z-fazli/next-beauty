<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::get('/debug/all-tables', function () {
    $tables = \DB::select('SHOW TABLES');
    $result = [];
    foreach ($tables as $table) {
        $tableName = collect($table)->first();
        if (!$tableName) continue;
        $columns = \Schema::getColumnListing($tableName);
        $result[$tableName] = $columns;
    }
    return response()->json($result, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
});

Route::get('/debug/brands', function () {
    $columns = \Schema::getColumnListing('brands');
    return response()->json($columns);
});