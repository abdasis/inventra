<?php

declare(strict_types=1);

namespace Inventra\Core\Exceptions;

final class MethodNotAllowedException extends DomainException
{
    public function __construct(string $message)
    {
        parent::__construct($message, 405);
    }
}
