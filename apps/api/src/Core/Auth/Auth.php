<?php

declare(strict_types=1);

namespace Inventra\Core\Auth;

use Inventra\Core\Enums\UserRole;

/**
 * Penampung user hasil validasi token pada request berjalan. Middleware auth
 * mengisi lewat setUser(), sehingga controller tetap memakai akses statis tanpa
 * bergantung pada sesi PHP.
 */
final class Auth
{
    /** @var array<string, mixed>|null */
    private static ?array $currentUser = null;

    /**
     * @param array<string, mixed> $user
     */
    public static function setUser(array $user): void
    {
        self::$currentUser = $user;
    }

    public static function forget(): void
    {
        self::$currentUser = null;
    }

    /**
     * @return array<string, mixed>|null
     */
    public static function user(): ?array
    {
        return self::$currentUser;
    }

    public static function check(): bool
    {
        return self::$currentUser !== null;
    }

    public static function id(): ?int
    {
        return self::$currentUser !== null ? (int)self::$currentUser['id'] : null;
    }

    public static function isAdmin(): bool
    {
        if (self::$currentUser === null) {
            return false;
        }

        return UserRole::tryFrom((string)self::$currentUser['role'])?->isAdmin() ?? false;
    }
}
