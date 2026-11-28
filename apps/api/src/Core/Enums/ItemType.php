<?php

declare(strict_types=1);

namespace Inventra\Core\Enums;

enum ItemType: string
{
    case Asset = 'asset';
    case Consumable = 'consumable';

    public function label(): string
    {
        return match ($this) {
            self::Asset => 'Aset',
            self::Consumable => 'Barang Habis Pakai',
        };
    }
}
