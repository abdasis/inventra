<?php

declare(strict_types=1);

namespace Inventra\Api\Http;

use Inventra\Core\Exceptions\AccountLockedException;
use Inventra\Core\Exceptions\DomainException;
use Inventra\Core\Exceptions\ForbiddenException;
use Inventra\Core\Exceptions\InactiveAccountException;
use Inventra\Core\Exceptions\InvalidCredentialsException;
use Inventra\Core\Exceptions\MethodNotAllowedException;
use Inventra\Core\Exceptions\NotFoundException;
use Inventra\Core\Exceptions\UnauthenticatedException;
use Inventra\Core\Exceptions\ValidationException;
use Throwable;

/**
 * Menerjemahkan exception menjadi respons JSON. Exception non-domain tidak
 * pernah membocorkan pesan aslinya ke klien, hanya dicatat ke error log.
 */
final class ExceptionHandler
{
    public function handle(Throwable $throwable): void
    {
        if ($throwable instanceof DomainException) {
            Response::error(
                $this->code($throwable),
                $throwable->getMessage(),
                $throwable->status(),
                $throwable->errors()
            );

            return;
        }

        error_log(sprintf(
            'Unhandled %s: %s in %s:%d',
            $throwable::class,
            $throwable->getMessage(),
            $throwable->getFile(),
            $throwable->getLine()
        ));

        Response::error(
            'internal_error',
            'Terjadi kesalahan pada server. Coba beberapa saat lagi.',
            500
        );
    }

    private function code(DomainException $throwable): string
    {
        return match (true) {
            $throwable instanceof ValidationException => 'validation_error',
            $throwable instanceof InvalidCredentialsException => 'invalid_credentials',
            $throwable instanceof InactiveAccountException => 'inactive_account',
            $throwable instanceof AccountLockedException => 'account_locked',
            $throwable instanceof UnauthenticatedException => 'unauthenticated',
            $throwable instanceof ForbiddenException => 'forbidden',
            $throwable instanceof NotFoundException => 'not_found',
            $throwable instanceof MethodNotAllowedException => 'method_not_allowed',
            default => 'internal_error',
        };
    }
}
