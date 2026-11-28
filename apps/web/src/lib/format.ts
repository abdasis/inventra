const currencyFormatter = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
})

const numberFormatter = new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: 2,
})

/** Nominal uang dari API (angka atau string desimal) menjadi "Rp24.500". */
export function formatCurrency(value: string | number | null | undefined): string {
    if (value === null || value === undefined || value === '') return '—'

    const amount = typeof value === 'number' ? value : Number(value)
    if (Number.isNaN(amount)) return '—'

    return currencyFormatter.format(amount)
}

export function formatNumber(value: string | number | null | undefined): string {
    if (value === null || value === undefined || value === '') return '—'

    const amount = typeof value === 'number' ? value : Number(value)
    if (Number.isNaN(amount)) return '—'

    return numberFormatter.format(amount)
}

/** Angka mentah untuk input form, tanpa pemisah ribuan. */
export function toAmountInput(value: string | number | null | undefined): string {
    if (value === null || value === undefined) return ''

    return String(value).replace(/\.00$/, '')
}

export const ASSET_STATUS_LABELS: Record<string, string> = {
    available: 'Tersedia',
    in_use: 'Dipakai',
    maintenance: 'Perbaikan',
    disposed: 'Dihapus/Afkir',
    on_loan: 'Sedang Dipinjam',
}

export const ASSET_CONDITION_LABELS: Record<string, string> = {
    new: 'Sangat Baik (Baru)',
    good: 'Baik (Normal)',
    fair: 'Cukup (Ada Aus)',
    damaged: 'Rusak',
}

export const USER_ROLE_LABELS: Record<string, string> = {
    admin: 'Administrator',
    staff: 'Staf',
}

export const MOVEMENT_TYPE_LABELS: Record<string, string> = {
    check_out: 'Serah terima',
    check_in: 'Pengembalian',
    relocate: 'Mutasi ruangan',
    repair: 'Kirim servis',
    dispose: 'Pemusnahan',
}
