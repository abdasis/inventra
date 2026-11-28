import { HugeiconsIcon } from '@hugeicons/react'
import { PrinterIcon, RefreshIcon } from '@hugeicons/core-free-icons'
import { useState } from 'react'
import { Link } from 'react-router-dom'

import { Button } from '@/components/ui/button'
import { formatNumber } from '@/lib/format'
import { reportMetricItems } from '@/pages/reports/metric-grid'
import { useReportSummary } from '@/pages/reports/use-reports'

const PRINT_STYLES = `
@page { margin: 14mm; }
@media print {
  body { background: #ffffff; }
}
`

function formatPrintDate(): string {
    return new Date().toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short' })
}

export default function ReportPrintPage() {
    const { summary, isLoading, error, reload } = useReportSummary()
    const [printedAt] = useState(formatPrintDate)

    return (
        <div className="min-h-dvh bg-[#f1f5f9] px-4 py-6 text-[#171717] print:min-h-0 print:bg-white print:p-0">
            <style>{PRINT_STYLES}</style>

            <div className="mx-auto mb-4 flex max-w-[900px] flex-wrap items-center justify-between gap-2 print:hidden">
                <div className="flex flex-wrap items-center gap-2">
                    <Button
                        onClick={() => window.print()}
                        disabled={isLoading || Boolean(error) || !summary}
                        data-testid="report-print-button"
                    >
                        <HugeiconsIcon icon={PrinterIcon} aria-hidden />
                        Cetak
                    </Button>
                    <Button variant="outline" asChild>
                        <Link to="/reports" data-testid="report-print-back">
                            Kembali ke laporan
                        </Link>
                    </Button>
                </div>
                <Button variant="ghost" onClick={reload} disabled={isLoading}>
                    <HugeiconsIcon icon={RefreshIcon} aria-hidden />
                    Muat ulang
                </Button>
            </div>

            <main
                aria-busy={isLoading}
                className="mx-auto max-w-[900px] rounded-xl border border-[#cbd5e1] bg-white p-8 shadow-sm print:max-w-none print:rounded-none print:border-0 print:p-0 print:shadow-none"
            >
                <header>
                    <p className="text-[11px] font-bold tracking-[0.18em] text-[#64748b] uppercase">
                        Inventra
                    </p>
                    <h1 className="mt-1 text-2xl font-bold tracking-[-0.16px] text-balance">
                        Laporan Inventaris Kantor
                    </h1>
                    <p className="mt-1 text-sm text-[#64748b] text-pretty">
                        Rekapitulasi aset, persediaan barang habis pakai, dan aktivitas inventaris
                    </p>
                    <p className="mt-3 border-b-2 border-[#171717] pb-3 text-[13px] text-[#334155] tabular-nums">
                        Tanggal cetak: {printedAt}
                    </p>
                </header>

                {isLoading && !summary ? (
                    <div className="space-y-3 py-8" aria-label="Memuat data laporan">
                        <div className="h-4 w-40 animate-pulse rounded bg-[#e2e8f0]" />
                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                            {Array.from({ length: 8 }, (_, index) => (
                                <div
                                    key={`report-print-skeleton-${index}`}
                                    className="h-16 animate-pulse rounded-lg bg-[#e2e8f0]"
                                />
                            ))}
                        </div>
                        <div className="h-32 animate-pulse rounded-lg bg-[#e2e8f0]" />
                    </div>
                ) : error ? (
                    <div role="alert" className="my-8 space-y-2 rounded-lg border border-[#fecaca] bg-[#fef2f2] px-4 py-3 print:hidden">
                        <p className="text-sm font-semibold text-[#b91c1c]">Gagal memuat laporan</p>
                        <p className="text-[13px] text-[#b91c1c] text-pretty">{error}</p>
                        <Button variant="outline" size="sm" onClick={reload}>
                            Muat ulang
                        </Button>
                    </div>
                ) : summary ? (
                    <>
                        <section aria-label="Ringkasan inventaris" className="my-5 grid grid-cols-2 gap-2 sm:grid-cols-3 print:grid-cols-4">
                            {reportMetricItems(summary).map((item) => (
                                <div
                                    key={item.key}
                                    className="rounded-lg border border-[#cbd5e1] px-3 py-2"
                                    data-testid={`report-print-metric-${item.key}`}
                                >
                                    <span className="block text-[10px] font-bold tracking-[0.06em] text-[#64748b] uppercase text-pretty">
                                        {item.label}
                                    </span>
                                    <span className="mt-0.5 block text-lg font-bold tabular-nums">
                                        {item.value}
                                    </span>
                                </div>
                            ))}
                        </section>

                        <section className="mb-5 break-inside-avoid">
                            <h2 className="mb-2 border-b border-[#cbd5e1] pb-1 text-[15px] font-bold text-balance">
                                Rekapitulasi per Status
                            </h2>
                            <table className="w-full border-collapse text-[13px]">
                                <thead>
                                    <tr>
                                        <th className="border border-[#cbd5e1] bg-[#f1f5f9] px-2 py-1.5 text-left text-[11px] font-bold tracking-[0.05em] text-[#475569] uppercase">
                                            Status
                                        </th>
                                        <th className="w-[22%] border border-[#cbd5e1] bg-[#f1f5f9] px-2 py-1.5 text-right text-[11px] font-bold tracking-[0.05em] text-[#475569] uppercase">
                                            Jumlah
                                        </th>
                                        <th className="w-[22%] border border-[#cbd5e1] bg-[#f1f5f9] px-2 py-1.5 text-right text-[11px] font-bold tracking-[0.05em] text-[#475569] uppercase">
                                            Porsi
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {summary.assets_by_status.map((entry) => (
                                        <tr key={entry.status}>
                                            <td className="border border-[#cbd5e1] px-2 py-1.5">
                                                {entry.status_label || entry.status}
                                            </td>
                                            <td className="border border-[#cbd5e1] px-2 py-1.5 text-right tabular-nums">
                                                {formatNumber(entry.count)}
                                            </td>
                                            <td className="border border-[#cbd5e1] px-2 py-1.5 text-right tabular-nums">
                                                {formatNumber(entry.percentage)}%
                                            </td>
                                        </tr>
                                    ))}
                                    <tr className="bg-[#f8fafc] font-bold">
                                        <td className="border border-[#cbd5e1] px-2 py-1.5">Total</td>
                                        <td className="border border-[#cbd5e1] px-2 py-1.5 text-right tabular-nums">
                                            {formatNumber(summary.assets_total)}
                                        </td>
                                        <td className="border border-[#cbd5e1] px-2 py-1.5 text-right tabular-nums">
                                            100%
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </section>

                        <section className="mb-5 break-inside-avoid">
                            <h2 className="mb-2 border-b border-[#cbd5e1] pb-1 text-[15px] font-bold text-balance">
                                Rekapitulasi Kategori Teratas
                            </h2>
                            <table className="w-full border-collapse text-[13px]">
                                <thead>
                                    <tr>
                                        <th className="border border-[#cbd5e1] bg-[#f1f5f9] px-2 py-1.5 text-left text-[11px] font-bold tracking-[0.05em] text-[#475569] uppercase">
                                            Kategori
                                        </th>
                                        <th className="w-[22%] border border-[#cbd5e1] bg-[#f1f5f9] px-2 py-1.5 text-right text-[11px] font-bold tracking-[0.05em] text-[#475569] uppercase">
                                            Jumlah Aset
                                        </th>
                                        <th className="w-[22%] border border-[#cbd5e1] bg-[#f1f5f9] px-2 py-1.5 text-right text-[11px] font-bold tracking-[0.05em] text-[#475569] uppercase">
                                            Porsi
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {summary.top_categories.length === 0 ? (
                                        <tr>
                                            <td colSpan={3} className="border border-[#cbd5e1] px-2 py-3 text-center text-[#64748b]">
                                                Belum ada data kategori.
                                            </td>
                                        </tr>
                                    ) : (
                                        summary.top_categories.map((category) => (
                                            <tr key={category.category_name}>
                                                <td className="border border-[#cbd5e1] px-2 py-1.5">
                                                    {category.category_name || 'Tanpa kategori'}
                                                </td>
                                                <td className="border border-[#cbd5e1] px-2 py-1.5 text-right tabular-nums">
                                                    {formatNumber(category.count)}
                                                </td>
                                                <td className="border border-[#cbd5e1] px-2 py-1.5 text-right tabular-nums">
                                                    {formatNumber(category.percentage)}%
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </section>

                        <section className="mb-8 break-inside-avoid">
                            <h2 className="mb-2 border-b border-[#cbd5e1] pb-1 text-[15px] font-bold text-balance">
                                Barang Habis Pakai Stok Rendah
                            </h2>
                            <p className="text-[13px] text-[#334155] text-pretty">
                                {summary.low_stock_items === 0
                                    ? 'Tidak ada barang habis pakai yang stoknya menyentuh batas minimum.'
                                    : `Terdapat ${formatNumber(summary.low_stock_items)} barang habis pakai yang stoknya menyentuh atau di bawah batas minimum.`}
                            </p>
                        </section>

                        <section className="mt-10 grid gap-8 break-inside-avoid sm:grid-cols-2">
                            <div>
                                <p className="mb-14 text-[13px] font-semibold">Disiapkan oleh</p>
                                <div className="border-t border-[#171717] pt-1 text-center text-xs text-[#64748b]">
                                    Nama dan tanda tangan
                                </div>
                            </div>
                            <div>
                                <p className="mb-14 text-[13px] font-semibold">Disetujui oleh</p>
                                <div className="border-t border-[#171717] pt-1 text-center text-xs text-[#64748b]">
                                    Nama dan tanda tangan
                                </div>
                            </div>
                        </section>
                    </>
                ) : null}
            </main>
        </div>
    )
}
