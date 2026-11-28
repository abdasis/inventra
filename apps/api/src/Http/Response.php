<?php

declare(strict_types=1);

namespace Inventra\Api\Http;

/**
 * Satu-satunya tempat lapisan transport API menulis status, header, dan body.
 * Selalu exit setelah mengirim supaya tidak ada kode lanjutan yang ikut jalan.
 */
final class Response
{
    /**
     * Envelope sukses. Bila $count dikirim, respons memuat meta.count untuk
     * daftar; objek tunggal cukup membawa data.
     */
    public static function success(mixed $data = null, ?int $count = null, int $status = 200): void
    {
        $payload = ['data' => $data];
        if ($count !== null) {
            $payload['meta'] = ['count' => $count];
        }

        self::send($status, $payload);
    }

    /**
     * @param array<string, string> $fields
     */
    public static function error(string $code, string $message, int $status, array $fields = []): void
    {
        $error = ['code' => $code, 'message' => $message];
        if ($fields !== []) {
            $error['fields'] = $fields;
        }

        self::send($status, ['error' => $error]);
    }

    /**
     * Respons tanpa body untuk operasi hapus dan logout.
     */
    public static function noContent(): void
    {
        http_response_code(204);
        exit;
    }

    /**
     * Unduhan berkas mentah. Ekspor CSV tidak bisa memakai envelope JSON, jadi
     * ini satu-satunya jalur transport di luar JSON yang dilayani modul laporan.
     */
    public static function download(
        string $filename,
        string $content,
        string $contentType = 'text/csv; charset=utf-8'
    ): void {
        http_response_code(200);
        header('Content-Type: ' . $contentType);
        header('Content-Disposition: attachment; filename="' . $filename . '"');
        echo $content;
        exit;
    }

    /**
     * @param array<string, mixed> $payload
     */
    public static function send(int $status, array $payload): void
    {
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($payload, JSON_UNESCAPED_UNICODE);
        exit;
    }
}
