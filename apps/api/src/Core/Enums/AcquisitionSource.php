<?php

declare(strict_types=1);

namespace Inventra\Core\Enums;

enum AcquisitionSource: string
{
    case Purchase = 'purchase';
    case Grant = 'grant';
    case Transfer = 'transfer';
    case Other = 'other';

    public function label(): string
    {
        return match ($this) {
            self::Purchase => 'Pembelian',
            self::Grant => 'Hibah/Donasi',
            self::Transfer => 'Transfer Antar Unit',
            self::Other => 'Lainnya',
        };
    }
}
