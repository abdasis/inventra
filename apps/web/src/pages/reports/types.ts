import type { ReportSummary } from '@/types/domain'

export type { ReportSummary }

export type ReportFilters = {
    status: string
    categoryId: string
    locationId: string
}

export type ReportExportKind = 'assets' | 'stock' | 'low-stock' | 'activity'
