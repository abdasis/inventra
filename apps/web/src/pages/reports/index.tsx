import { HugeiconsIcon } from '@hugeicons/react'
import {
    Download04Icon,
    File01Icon,
    PrinterIcon,
    RefreshIcon,
} from '@hugeicons/core-free-icons'
import { useState } from 'react'
import { Link } from 'react-router-dom'

import { EmptyState } from '@/components/empty-state'
import { ErrorState } from '@/components/error-state'
import { Field } from '@/components/form/field'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatNumber } from '@/lib/format'
import { FormAlert } from '@/pages/shared/form-alert'
import { MetricGrid } from '@/pages/reports/metric-grid'
import { useReports } from '@/pages/reports/use-reports'
import type { ReportExportKind, ReportFilters } from '@/pages/reports/types'

const STATUS_OPTIONS = [
    { value: 'available', label: 'Tersedia' },
    { value: 'in_use', label: 'Dipakai' },
    { value: 'on_loan', label: 'Dipinjam' },
    { value: 'maintenance', label: 'Perbaikan' },
    { value: 'disposed', label: 'Dihapus/Afkir' },
]

const EXPORT_LABELS: Record<ReportExportKind, string> = {
    assets: 'Ekspor Aset (CSV)',
    stock: 'Ekspor Stok (CSV)',
    'low-stock': 'Stok Menipis (CSV)',
    activity: 'Ekspor Audit Trail (CSV)',
}

function ReportsSkeleton() {
    return (
        <div className="space-y-6">
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {Array.from({ length: 12 }, (_, index) => (
                    <Skeleton key={`report-metric-skeleton-${index}`} className="h-[108px] rounded-lg" />
                ))}
            </div>
            <div className="grid gap-4 xl:grid-cols-5">
                <Skeleton className="h-[320px] rounded-lg xl:col-span-3" />
                <Skeleton className="h-[320px] rounded-lg xl:col-span-2" />
            </div>
        </div>
    )
}

export default function ReportsPage() {
    const {
        summary,
        categories,
        locations,
        isLoading,
        error,
        reload,
        exporting,
        exportError,
        download,
    } = useReports()

    const [status, setStatus] = useState('')
    const [categoryId, setCategoryId] = useState('')
    const [locationId, setLocationId] = useState('')

    const filters: ReportFilters = { status, categoryId, locationId }
    const hasFilters = status !== '' || categoryId !== '' || locationId !== ''

    const handleDownload = (kind: ReportExportKind) => {
        void download(kind, filters)
    }

    const resetFilters = () => {
        setStatus('')
        setCategoryId('')
        setLocationId('')
    }

    const isExporting = exporting !== null

    return (
        <div className="space-y-6">
            <PageHeader
                title="Laporan Inventaris"
                description="Ringkasan aset, persediaan, dan jejak aktivitas kantor dalam satu tampilan."
                actions={
                    <Button variant="outline" asChild>
                        <Link to="/reports/print" data-testid="report-print-link">
                            <HugeiconsIcon icon={PrinterIcon} aria-hidden />
                            Cetak Laporan
                        </Link>
                    </Button>
                }
            />

            {isLoading && !summary ? (
                <ReportsSkeleton />
            ) : error ? (
                <Card>
                    <ErrorState description={error} onRetry={reload} />
                </Card>
            ) : summary ? (
                <div className="space-y-6">
                    <MetricGrid summary={summary} />

                    <div className="grid items-start gap-4 xl:grid-cols-5">
                        <Card className="gap-0 overflow-clip [--card-spacing:0px] xl:col-span-3">
                            <div className="border-b border-border px-6 py-4">
                                <h2 className="text-base leading-6 font-semibold tracking-[-0.16px]">
                                    Ringkasan per kategori
                                </h2>
                                <p className="text-[13px] leading-[19.5px] text-muted-foreground">
                                    Kategori dengan jumlah aset terbanyak beserta porsinya.
                                </p>
                            </div>

                            {summary.top_categories.length === 0 ? (
                                <EmptyState
                                    title="Belum ada data kategori"
                                    description="Kategori aset akan muncul di sini setelah aset tercatat."
                                />
                            ) : (
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead scope="col">Kategori</TableHead>
                                            <TableHead scope="col" className="text-right">
                                                Jumlah aset
                                            </TableHead>
                                            <TableHead scope="col" className="text-right">
                                                Porsi
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {summary.top_categories.map((category) => (
                                            <TableRow key={category.category_name}>
                                                <TableCell className="font-medium">
                                                    {category.category_name || 'Tanpa kategori'}
                                                </TableCell>
                                                <TableCell className="text-right tabular-nums">
                                                    {formatNumber(category.count)}
                                                </TableCell>
                                                <TableCell className="text-right text-muted-foreground tabular-nums">
                                                    {formatNumber(category.percentage)}%
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            )}
                        </Card>

                        <Card className="gap-0 overflow-clip [--card-spacing:0px] xl:col-span-2">
                            <div className="border-b border-border px-6 py-4">
                                <h2 className="text-base leading-6 font-semibold tracking-[-0.16px]">
                                    Ekspor &amp; cetak
                                </h2>
                                <p className="text-[13px] leading-[19.5px] text-muted-foreground">
                                    Unduh data sebagai CSV atau cetak laporan ringkas untuk arsip.
                                </p>
                            </div>

                            <div className="space-y-4 p-6">
                                <div className="grid gap-3 sm:grid-cols-3 xl:grid-cols-1">
                                    <Field id="report-export-status" label="Status aset">
                                        <Select value={status} onValueChange={setStatus}>
                                            <SelectTrigger
                                                id="report-export-status"
                                                aria-label="Filter status ekspor aset"
                                                data-testid="report-export-status"
                                            >
                                                <SelectValue placeholder="Semua status" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="">Semua status</SelectItem>
                                                {STATUS_OPTIONS.map((option) => (
                                                    <SelectItem key={option.value} value={option.value}>
                                                        {option.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </Field>

                                    <Field id="report-export-category" label="Kategori">
                                        <Select value={categoryId} onValueChange={setCategoryId}>
                                            <SelectTrigger
                                                id="report-export-category"
                                                aria-label="Filter kategori ekspor aset"
                                                data-testid="report-export-category"
                                            >
                                                <SelectValue placeholder="Semua kategori" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="">Semua kategori</SelectItem>
                                                {categories.map((category) => (
                                                    <SelectItem key={category.id} value={String(category.id)}>
                                                        {category.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </Field>

                                    <Field id="report-export-location" label="Lokasi">
                                        <Select value={locationId} onValueChange={setLocationId}>
                                            <SelectTrigger
                                                id="report-export-location"
                                                aria-label="Filter lokasi ekspor aset"
                                                data-testid="report-export-location"
                                            >
                                                <SelectValue placeholder="Semua lokasi" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="">Semua lokasi</SelectItem>
                                                {locations.map((location) => (
                                                    <SelectItem key={location.id} value={String(location.id)}>
                                                        {location.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </Field>
                                </div>

                                <div className="flex items-start justify-between gap-2">
                                    <p className="text-xs leading-4 text-muted-foreground text-pretty">
                                        Filter di atas hanya berlaku untuk ekspor aset.
                                    </p>
                                    {hasFilters ? (
                                        <Button
                                            variant="ghost"
                                            size="xs"
                                            onClick={resetFilters}
                                            disabled={isExporting}
                                        >
                                            <HugeiconsIcon icon={RefreshIcon} aria-hidden />
                                            Reset
                                        </Button>
                                    ) : null}
                                </div>

                                {exportError ? (
                                    <FormAlert testId="report-export-error">{exportError}</FormAlert>
                                ) : null}

                                <div className="flex flex-col gap-2">
                                    <Button
                                        onClick={() => handleDownload('assets')}
                                        disabled={isExporting}
                                        data-testid="report-export-assets"
                                    >
                                        <HugeiconsIcon icon={Download04Icon} aria-hidden />
                                        {exporting === 'assets'
                                            ? 'Mengunduh...'
                                            : EXPORT_LABELS.assets}
                                    </Button>

                                    <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-1">
                                        {(['stock', 'low-stock', 'activity'] as const).map((kind) => (
                                            <Button
                                                key={kind}
                                                variant="outline"
                                                onClick={() => handleDownload(kind)}
                                                disabled={isExporting}
                                                data-testid={`report-export-${kind}`}
                                            >
                                                <HugeiconsIcon icon={File01Icon} aria-hidden />
                                                {exporting === kind
                                                    ? 'Mengunduh...'
                                                    : EXPORT_LABELS[kind]}
                                            </Button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </Card>
                    </div>
                </div>
            ) : null}
        </div>
    )
}
