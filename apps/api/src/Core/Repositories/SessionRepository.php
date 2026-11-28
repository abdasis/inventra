<?php

declare(strict_types=1);

namespace Inventra\Core\Repositories;

use Inventra\Core\Database\Connection;
use PDO;

/**
 * Akses tabel sessions: token Bearer beserta masa berlakunya. Waktu selalu
 * dikirim dari PHP supaya query portabel ke SQLite saat test.
 */
final class SessionRepository
{
    /** Kolom publik user yang ikut dikembalikan saat token divalidasi. */
    private const USER_COLUMNS = 'u.id, u.name, u.email, u.role, u.is_active, u.last_login_at, u.created_at, u.updated_at';

    private PDO $db;

    public function __construct(?PDO $db = null)
    {
        $this->db = $db ?? Connection::get();
    }

    public function create(string $token, int $userId, string $expiresAt, string $createdAt): void
    {
        $stmt = $this->db->prepare(
            'INSERT INTO sessions (token, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)'
        );
        $stmt->execute([$token, $userId, $expiresAt, $createdAt]);
    }

    /**
     * @return array<string, mixed>|null Baris user pemilik token yang masih berlaku.
     */
    public function findUserByToken(string $token, string $now): ?array
    {
        $stmt = $this->db->prepare(
            'SELECT ' . self::USER_COLUMNS . '
             FROM sessions s
             INNER JOIN users u ON u.id = s.user_id
             WHERE s.token = ? AND s.expires_at > ?
             LIMIT 1'
        );
        $stmt->execute([$token, $now]);
        $row = $stmt->fetch();

        return $row ?: null;
    }

    public function delete(string $token): bool
    {
        $stmt = $this->db->prepare('DELETE FROM sessions WHERE token = ?');

        return $stmt->execute([$token]);
    }
}
