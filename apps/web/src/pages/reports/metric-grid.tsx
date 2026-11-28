import { formatCurrency, formatNumber } from '@/lib/format'
import { MetricCard } from '@/pages/dashboard/metric-card'
import type { AssetStatus, ReportSummary } from '@/types/domain'

export type ReportMetricItem = {
    key: string
    label: string
    value: string
    description?: string
    tone?: 'default' | 'danger'
}

function statusCount(summary: ReportSummary, status: AssetStatus): number {
    return summary.assets_by_status.find((entry) => entry.status === status)?.count ?? 0
}

/** Dua belas kartu ringkasan yang sama dengan halaman cetak. */
export function reportMetricItems(summary: ReportSummary): ReportMetricItem[] {
    const overdue = summary.overdue_loans

    return [
        {
            key: 'total-assets',
            label: 'Total aset',
            value: formatNumber(summary.assets_total),
            description: 'Seluruh aset yang terdata.',
        },
        {
            key: 'available',
            label: 'Tersedia',
            value: formatNumber(statusCount(summary, 'available')),
            description: 'Siap dipakai atau didistribusikan.',
        },
        {
            key: 'in-use',
            label: 'Dipakai',
            value: formatNumber(statusCount(summary, 'in_use')),
            description: 'Sedang dipegang unit kerja.',
        },
        {
            key: 'on-loan',
            label: 'Dipinjam',
            value: formatNumber(statusCount(summary, 'on_loan')),
            description: 'Keluar lewat peminjaman.',
        },
        {
            key: 'maintenance',
            label: 'Perbaikan',
            value: formatNumber(statusCount(summary, 'maintenance')),
            description: 'Sedang dalam pemeliharaan.',
        },
        {
            key: 'disposed',
            label: 'Dihapus',
            value: formatNumber(statusCount(summary, 'disposed')),
            description: 'Sudah dikeluarkan dari inventaris.',
        },
        {
            key: 'valuation',
            label: 'Total valuasi',
            value: summary.total_valuation_formatted || formatCurrency(summary.total_valuation),
            description: 'Total nilai perolehan aset.',
        },
        {
            key: 'low-stock',
            label: 'Stok rendah',
            value: formatNumber(summary.low_stock_items),
            description: 'Barang habis pakai menyentuh stok minimum.',
            tone: summary.low_stock_items > 0 ? 'danger' : 'default',
        },
        {
            key: 'active-loans',
            label: 'Peminjaman aktif',
            value: formatNumber(summary.active_loans),
            description:
                overdue > 0
                    ? `${formatNumber(overdue)} peminjaman terlambat`
                    : 'Tidak ada peminjaman terlambat.',
            tone: overdue > 0 ? 'danger' : 'default',
        },
        {
            key: 'maintenance-cost',
            label: 'Biaya pemeliharaan',
            value:
                summary.maintenance_cost_this_year_formatted ||
                formatCurrency(summary.maintenance_cost_this_year),
            description: 'Realisasi biaya tahun ini.',
        },
        {
            key: 'disposals',
            label: 'Penghapusan tahun ini',
            value: formatNumber(summary.disposals_this_year),
            description: 'Aset yang dihapus tahun ini.',
        },
        {
            key: 'activity',
            label: 'Aktivitas 7 hari',
            value: formatNumber(summary.activity_last_7_days),
            description: 'Perubahan data tercatat sepekan terakhir.',
        },
    ]
}

export function MetricGrid({ summary }: { summary: ReportSummary }) {
    return (
        <section
            aria-label="Ringkasan inventaris"
            className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
        >
            {reportMetricItems(summary).map((item) => (
                <MetricCard
                    key={item.key}
                    label={item.label}
                    value={item.value}
                    description={item.description}
                    testId={`report-metric-${item.key}`}
                    tone={item.tone}
                />
            ))}
        </section>
    )
}
