<?php

declare(strict_types=1);

namespace Inventra\Core\Enums;

enum AssetStatus: string
{
    case Available = 'available';
    case InUse = 'in_use';
    case Maintenance = 'maintenance';
    case Disposed = 'disposed';
    case OnLoan = 'on_loan';

    public function label(): string
    {
        return match ($this) {
            self::Available => 'Tersedia',
            self::InUse => 'Dipakai',
            self::Maintenance => 'Perbaikan',
            self::Disposed => 'Dihapus/Afkir',
            self::OnLoan => 'Sedang Dipinjam',
        };
    }
}
