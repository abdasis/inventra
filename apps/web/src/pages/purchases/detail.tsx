import type { ReactNode } from 'react'
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'

import { EmptyState } from '@/components/empty-state'
import { ErrorState } from '@/components/error-state'
import { PageHeader } from '@/components/page-header'
import { PurchaseStatusBadge } from '@/components/status-badge'
import { Button } from '@/components/ui/button'
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
    Table,
    TableBody,
    TableCell,
    TableFooter,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import { useAuth } from '@/lib/auth'
import { formatDate, formatDateTime } from '@/lib/date'
import { formatCurrency, formatNumber } from '@/lib/format'
import { CancelDialog } from '@/pages/purchases/cancel-dialog'
import { ReceivePanel } from '@/pages/purchases/receive-panel'
import { ITEM_TYPE_LABELS } from '@/pages/purchases/types'
import { usePurchaseDetail } from '@/pages/purchases/use-purchase-detail'
import { SuccessAlert } from '@/pages/shared/form-alert'

function IdentityItem({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div className="space-y-1">
            <dt className="text-[13px] leading-[19.5px] font-medium text-muted-foreground">
                {label}
            </dt>
            <dd className="text-sm leading-[21px] text-foreground">{children}</dd>
        </div>
    )
}

export default function PurchaseDetailPage() {
    const { id } = useParams()
    const purchaseId = id && !Number.isNaN(Number(id)) ? Number(id) : null
    const { detail, isLoading, error, reload } = usePurchaseDetail(purchaseId)
    const { isAdmin } = useAuth()
    const location = useLocation()
    const navigate = useNavigate()
    const [flash, setFlash] = useState<string | null>(() => {
        const state = location.state as { flash?: string } | null
        return state?.flash ?? null
    })
    const [cancelOpen, setCancelOpen] = useState(false)

    // Pesan sekali tampil dari navigasi; state riwayat dibersihkan agar tidak berulang.
    useEffect(() => {
        if (!flash) return
        navigate(location.pathname, { replace: true, state: null })
    }, [flash, location.pathname, navigate])

    const subtitle = detail
        ? [formatDate(detail.purchase_date), detail.supplier_name ?? 'Tanpa supplier'].join(' · ')
        : undefined

    const canWrite = isAdmin && detail?.status === 'draft'
    const canReceive = isAdmin && (detail?.status === 'draft' || detail?.status === 'partial')

    return (
        <div className="space-y-6">
            <PageHeader
                title={detail?.purchase_number ?? 'Detail Pembelian'}
                description={subtitle}
                actions={
                    detail ? (
                        <>
                            <Button variant="outline" asChild>
                                <Link to="/purchases">Kembali</Link>
                            </Button>
                            {canWrite ? (
                                <Button variant="outline" asChild>
                                    <Link
                                        to={`/purchases/${detail.id}/edit`}
                                        data-testid="purchase-edit"
                                    >
                                        Ubah
                                    </Link>
                                </Button>
                            ) : null}
                            {canWrite ? (
                                <Button
                                    variant="destructive"
                                    onClick={() => setCancelOpen(true)}
                                    data-testid="purchase-cancel"
                                >
                                    Batalkan
                                </Button>
                            ) : null}
                        </>
                    ) : undefined
                }
            />

            {flash ? <SuccessAlert testId="purchase-flash">{flash}</SuccessAlert> : null}

            {isLoading && !detail ? (
                <div className="space-y-6" aria-busy>
                    <Skeleton className="h-[220px] rounded-lg" />
                    <Skeleton className="h-[320px] rounded-lg" />
                </div>
            ) : error ? (
                <Card>
                    <ErrorState description={error} onRetry={reload} />
                </Card>
            ) : detail ? (
                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Informasi pembelian</CardTitle>
                            <CardDescription>
                                Identitas dokumen, status, dan ringkasan kuantitas.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                <IdentityItem label="Tanggal pembelian">
                                    {formatDate(detail.purchase_date)}
                                </IdentityItem>
                                <IdentityItem label="Supplier">
                                    {detail.supplier_name ?? 'Tanpa supplier'}
                                </IdentityItem>
                                <IdentityItem label="Status">
                                    <PurchaseStatusBadge
                                        status={detail.status}
                                        label={detail.status_label}
                                    />
                                </IdentityItem>
                                <IdentityItem label="Total">
                                    <span className="font-medium tabular-nums" data-testid="purchase-total-detail">
                                        {detail.total_amount_formatted ||
                                            formatCurrency(detail.total_amount)}
                                    </span>
                                </IdentityItem>
                                <IdentityItem label="Referensi dokumen">
                                    {detail.reference ?? '—'}
                                </IdentityItem>
                                <IdentityItem label="Dibuat oleh">
                                    {detail.created_by_name ?? 'Sistem'}
                                </IdentityItem>
                                <IdentityItem label="Jumlah barang">
                                    {formatNumber(detail.quantity_ordered)} dipesan,{' '}
                                    {formatNumber(detail.quantity_received)} diterima
                                </IdentityItem>
                                <IdentityItem label="Dibuat pada">
                                    {formatDateTime(detail.created_at)}
                                </IdentityItem>

                                {detail.received_at ? (
                                    <IdentityItem label="Diterima pada">
                                        {formatDateTime(detail.received_at)}
                                    </IdentityItem>
                                ) : null}
                                {detail.cancelled_at ? (
                                    <IdentityItem label="Dibatalkan pada">
                                        {formatDateTime(detail.cancelled_at)}
                                    </IdentityItem>
                                ) : null}
                                {detail.cancel_reason ? (
                                    <IdentityItem label="Alasan pembatalan">
                                        {detail.cancel_reason}
                                    </IdentityItem>
                                ) : null}

                                {detail.notes ? (
                                    <div className="space-y-1 sm:col-span-2 lg:col-span-4">
                                        <dt className="text-[13px] leading-[19.5px] font-medium text-muted-foreground">
                                            Catatan
                                        </dt>
                                        <dd className="text-sm leading-[21px] text-pretty text-foreground">
                                            {detail.notes}
                                        </dd>
                                    </div>
                                ) : null}
                            </dl>
                        </CardContent>
                    </Card>

                    <Card
                        className="gap-0 overflow-clip [--card-spacing:0px]"
                        data-testid="purchase-items"
                    >
                        <div className="border-b border-border px-6 py-4">
                            <CardTitle>Barang pembelian</CardTitle>
                            <CardDescription>
                                Rincian pesanan beserta jumlah yang sudah diterima dan ditolak.
                            </CardDescription>
                        </div>

                        {detail.details.length === 0 ? (
                            <EmptyState
                                title="Belum ada barang"
                                description="Pembelian ini tidak memiliki baris barang."
                            />
                        ) : (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead scope="col">Barang</TableHead>
                                        <TableHead scope="col">Jenis</TableHead>
                                        <TableHead scope="col">Satuan</TableHead>
                                        <TableHead scope="col" className="text-right">
                                            Dipesan
                                        </TableHead>
                                        <TableHead scope="col" className="text-right">
                                            Diterima
                                        </TableHead>
                                        <TableHead scope="col" className="text-right">
                                            Ditolak
                                        </TableHead>
                                        <TableHead scope="col" className="text-right">
                                            Sisa
                                        </TableHead>
                                        <TableHead scope="col" className="text-right">
                                            Harga satuan
                                        </TableHead>
                                        <TableHead scope="col" className="text-right">
                                            Subtotal
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {detail.details.map((row) => (
                                        <TableRow key={row.id} data-testid={`purchase-item-row-${row.id}`}>
                                            <TableCell>
                                                <span className="block text-sm font-medium">
                                                    {row.item_name}
                                                </span>
                                                <span className="block text-[12px] leading-4 text-muted-foreground tabular-nums">
                                                    {row.item_code}
                                                </span>
                                            </TableCell>
                                            <TableCell className="text-muted-foreground">
                                                {ITEM_TYPE_LABELS[row.item_type] ?? row.item_type}
                                            </TableCell>
                                            <TableCell className="text-muted-foreground">
                                                {row.unit_name ?? '—'}
                                            </TableCell>
                                            <TableCell className="text-right tabular-nums">
                                                {formatNumber(row.quantity_ordered)}
                                            </TableCell>
                                            <TableCell className="text-right font-medium text-success tabular-nums">
                                                {formatNumber(row.quantity_received)}
                                            </TableCell>
                                            <TableCell className="text-right tabular-nums">
                                                {formatNumber(row.quantity_rejected)}
                                            </TableCell>
                                            <TableCell className="text-right font-medium tabular-nums">
                                                {formatNumber(row.quantity_outstanding)}
                                            </TableCell>
                                            <TableCell className="text-right tabular-nums">
                                                {row.unit_price_formatted ||
                                                    formatCurrency(row.unit_price)}
                                            </TableCell>
                                            <TableCell className="text-right font-medium tabular-nums">
                                                {row.subtotal_formatted || formatCurrency(row.subtotal)}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                                <TableFooter>
                                    <TableRow>
                                        <TableCell colSpan={8} className="text-right">
                                            Total
                                        </TableCell>
                                        <TableCell className="text-right font-semibold tabular-nums">
                                            {detail.total_amount_formatted ||
                                                formatCurrency(detail.total_amount)}
                                        </TableCell>
                                    </TableRow>
                                </TableFooter>
                            </Table>
                        )}
                    </Card>

                    {canReceive ? (
                        <ReceivePanel
                            detail={detail}
                            onReceived={(message) => {
                                setFlash(message)
                                reload()
                            }}
                        />
                    ) : null}

                    <CancelDialog
                        open={cancelOpen && canWrite}
                        purchase={detail}
                        onOpenChange={setCancelOpen}
                        onCancelled={(message) => {
                            setFlash(message)
                            reload()
                        }}
                    />
                </div>
            ) : null}
        </div>
    )
}
