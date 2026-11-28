<?php

declare(strict_types=1);

namespace Inventra\Api\Http\Controllers;

use Inventra\Api\Http\Request;
use Inventra\Api\Http\Response;
use Inventra\Core\Auth\Auth;
use Inventra\Core\DTO\UserDTO;
use Inventra\Core\Services\AuthService;

/**
 * Transport autentikasi. Controller tipis: menerjemahkan Request, menyerahkan
 * aturan login/sesi ke AuthService, lalu mengirim envelope.
 */
final class AuthController
{
    public function __construct(private readonly AuthService $service)
    {
    }

    public function login(Request $request): void
    {
        $payload = $request->json();
        $result = $this->service->login(
            is_string($payload['email'] ?? null) ? $payload['email'] : '',
            is_string($payload['password'] ?? null) ? $payload['password'] : ''
        );

        Response::success([
            'token' => $result['token'],
            'user' => UserDTO::fromRow($result['user']),
        ]);
    }

    public function me(): void
    {
        Response::success(['user' => UserDTO::fromRow(Auth::user() ?? [])]);
    }

    public function logout(Request $request): void
    {
        $this->service->logout($request->bearerToken() ?? '', Auth::user());

        Response::noContent();
    }
}
