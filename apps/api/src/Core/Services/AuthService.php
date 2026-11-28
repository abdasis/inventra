<?php

declare(strict_types=1);

namespace Inventra\Core\Services;

use Inventra\Core\Auth\Auth;
use Inventra\Core\Exceptions\AccountLockedException;
use Inventra\Core\Exceptions\InactiveAccountException;
use Inventra\Core\Exceptions\InvalidCredentialsException;
use Inventra\Core\Exceptions\UnauthenticatedException;
use Inventra\Core\Repositories\SessionRepository;
use Inventra\Core\Repositories\UserRepository;
use Inventra\Core\Support\ActivityLogger;

/**
 * Aturan autentikasi berbasis token Bearer: verifikasi password, penguncian
 * setelah percobaan gagal berulang, dan siklus hidup sesi.
 */
final class AuthService
{
    private const MAX_ATTEMPTS = 5;
    private const LOCK_MINUTES = 15;

    /**
     * Pesan sengaja generik dan sama untuk semua kegagalan, supaya tidak bisa
     * dipakai menebak email mana yang terdaftar.
     */
    private const INVALID_CREDENTIALS = 'Email atau kata sandi salah.';

    public function __construct(
        private readonly UserRepository $users,
        private readonly SessionRepository $sessions,
        private readonly int $sessionTtlHours = 24,
        private readonly ?string $ipAddress = null,
    ) {
    }

    /**
     * @return array{token: string, user: array<string, mixed>}
     */
    public function login(string $email, string $password): array
    {
        $email = trim($email);
        $user = $this->users->findByEmail($email);

        if ($user !== null && $this->isLocked($user)) {
            $remaining = (int)ceil((strtotime((string)$user['locked_until']) - time()) / 60);

            throw new AccountLockedException(
                'Akun terkunci sementara karena percobaan login gagal berulang. Coba lagi dalam ' . $remaining . ' menit.'
            );
        }

        if ($user === null || !password_verify($password, (string)$user['password_hash'])) {
            $this->recordFailure($user, $email);

            throw new InvalidCredentialsException(self::INVALID_CREDENTIALS);
        }

        if ((int)$user['is_active'] !== 1) {
            $this->recordFailure($user, $email);

            throw new InactiveAccountException('Akun Anda tidak aktif. Hubungi administrator.');
        }

        $token = bin2hex(random_bytes(32));
        $now = date('Y-m-d H:i:s');
        $expiresAt = date('Y-m-d H:i:s', time() + $this->sessionTtlHours * 3600);
        $this->sessions->create($token, (int)$user['id'], $expiresAt, $now);
        $this->users->markLogin((int)$user['id'], $now);

        // Dicatat sebagai pelaku sebelum log supaya causer tidak kosong.
        Auth::setUser($user);
        ActivityLogger::log(
            'login',
            'Pengguna ' . $user['name'] . ' (' . $user['email'] . ') berhasil login ke sistem.',
            'user',
            (int)$user['id'],
            $this->ipAddress
        );

        return [
            'token' => $token,
            'user' => $this->users->find((int)$user['id']) ?? $user,
        ];
    }

    /**
     * @return array<string, mixed> Baris user pemilik token yang valid dan aktif.
     */
    public function authenticate(string $token): array
    {
        $token = trim($token);
        $user = $token === ''
            ? null
            : $this->sessions->findUserByToken($token, date('Y-m-d H:i:s'));

        if ($user === null || (int)$user['is_active'] !== 1) {
            throw new UnauthenticatedException(
                'Sesi tidak ditemukan atau telah berakhir. Silakan login kembali.'
            );
        }

        return $user;
    }

    /**
     * @param array<string, mixed>|null $user
     */
    public function logout(string $token, ?array $user = null): void
    {
        if ($user !== null) {
            ActivityLogger::log(
                'logout',
                'Pengguna ' . $user['name'] . ' (' . $user['email'] . ') keluar dari sistem.',
                'user',
                (int)$user['id'],
                $this->ipAddress
            );
        }

        $this->sessions->delete($token);
        Auth::forget();
    }

    /**
     * @param array<string, mixed>|null $user
     */
    private function recordFailure(?array $user, string $email): void
    {
        if ($user !== null) {
            $attempts = (int)$user['failed_login_attempts'] + 1;
            $lockedUntil = $attempts >= self::MAX_ATTEMPTS
                ? date('Y-m-d H:i:s', time() + self::LOCK_MINUTES * 60)
                : null;
            $this->users->recordFailedLogin((int)$user['id'], $attempts, $lockedUntil);
        }

        ActivityLogger::log(
            'login_failed',
            'Percobaan login gagal untuk akun ' . $email . '.',
            'user',
            $user !== null ? (int)$user['id'] : null,
            $this->ipAddress
        );
    }

    /**
     * @param array<string, mixed> $user
     */
    private function isLocked(array $user): bool
    {
        $lockedUntil = $user['locked_until'] ?? null;
        if (!is_string($lockedUntil) || $lockedUntil === '') {
            return false;
        }

        return strtotime($lockedUntil) > time();
    }
}
