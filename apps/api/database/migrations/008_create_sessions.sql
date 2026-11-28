-- Inventra: Office Asset & Inventory Management System
-- Migration 008: Create API Sessions

-- Token Bearer disimpan apa adanya (hex 64 karakter). Masa berlaku diperiksa
-- di query, dan sesi ikut terhapus saat pengguna dihapus.
CREATE TABLE IF NOT EXISTS sessions (
    token CHAR(64) NOT NULL,
    user_id INT NOT NULL,
    expires_at DATETIME NOT NULL,
    created_at DATETIME NOT NULL,
    PRIMARY KEY (token),
    INDEX idx_sessions_user (user_id),
    INDEX idx_sessions_expires (expires_at),
    CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
