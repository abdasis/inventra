<?php

declare(strict_types=1);

namespace Inventra\Core\Enums;

enum PurchaseStatus: string
{
    case Draft = 'draft';
    case Partial = 'partial';
    case Received = 'received';
    case Cancelled = 'cancelled';

    public function label(): string
    {
        return match ($this) {
            self::Draft => 'Draf',
            self::Partial => 'Diterima Sebagian',
            self::Received => 'Diterima',
            self::Cancelled => 'Dibatalkan',
        };
    }
}
