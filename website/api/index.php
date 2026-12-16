<?php

use Illuminate\Foundation\Application;
use Illuminate\Http\Request;

define('LARAVEL_START', microtime(true));

// Cari folder keduva-api di luar public_html (sejajar dengan public_html)
$base = dirname(__DIR__, 2) . '/keduva-api';
if (!is_dir($base)) {
    $base = dirname(__DIR__) . '/keduva-api';
}

// Pastikan prefix /api tetap terbaca oleh Laravel meski index.php berada di folder /api
if (isset($_SERVER['SCRIPT_NAME']) && str_ends_with($_SERVER['SCRIPT_NAME'], '/api/index.php')) {
    $dir = substr($_SERVER['SCRIPT_NAME'], 0, -strlen('/api/index.php'));
    $_SERVER['SCRIPT_NAME'] = $dir . '/index.php';
    $_SERVER['PHP_SELF'] = $_SERVER['SCRIPT_NAME'];
}

if (file_exists($maintenance = $base . '/storage/framework/maintenance.php')) {
    require $maintenance;
}

require $base . '/vendor/autoload.php';

/** @var Application $app */
$app = require_once $base . '/bootstrap/app.php';

$app->handleRequest(Request::capture());
