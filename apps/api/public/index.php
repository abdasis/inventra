<?php

declare(strict_types=1);

require_once __DIR__ . '/../../../vendor/autoload.php';

use Inventra\Api\Http\ExceptionHandler;
use Inventra\Api\Http\Request;

$request = Request::fromGlobals();

// API hanya melayani JSON dari origin yang sama. Autentikasi memakai Bearer
// token, bukan cookie, jadi tidak ada sesi PHP yang perlu dimulai di sini.
$router = (require __DIR__ . '/../routes/api.php')($request);

try {
    $router->dispatch($request);
} catch (\Throwable $throwable) {
    (new ExceptionHandler())->handle($throwable);
}
