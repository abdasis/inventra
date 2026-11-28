<?php

declare(strict_types=1);

namespace Inventra\Api\Http\Middleware;

use Inventra\Api\Http\Request;
use Inventra\Core\Auth\Auth;
use Inventra\Core\Exceptions\UnauthenticatedException;
use Inventra\Core\Services\AuthService;

/**
 * Guard global: seluruh endpoint selain login wajib membawa Bearer token yang
 * valid. User hasil validasi disimpan ke Auth untuk dipakai controller.
 */
final class AuthGuard
{
    public function __construct(private readonly AuthService $authService)
    {
    }

    public function __invoke(Request $request): void
    {
        if ($request->path() === '/auth/login') {
            return;
        }

        $token = $request->bearerToken();
        if ($token === null) {
            throw new UnauthenticatedException(
                'Sesi tidak ditemukan atau telah berakhir. Silakan login kembali.'
            );
        }

        Auth::setUser($this->authService->authenticate($token));
    }
}
