<?php

declare(strict_types=1);

namespace Inventra\Core\Enums;

enum AssetCondition: string
{
    case New = 'new';
    case Good = 'good';
    case Fair = 'fair';
    case Damaged = 'damaged';

    public function label(): string
    {
        return match ($this) {
            self::New => 'Sangat Baik (Baru)',
            self::Good => 'Baik (Normal)',
            self::Fair => 'Cukup (Ada Aus)',
            self::Damaged => 'Rusak',
        };
    }
}
