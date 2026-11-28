import { HugeiconsIcon } from '@hugeicons/react'
import {
    ArrowLeft01Icon,
    CheckmarkCircle02Icon,
    Delete02Icon,
    PencilEdit02Icon,
    PrinterIcon,
} from '@hugeicons/core-free-icons'
import { useState, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'

import { EmptyState } from '@/components/empty-state'
import { ErrorState } from '@/components/error-state'
import { PageHeader } from '@/components/page-header'
import { AssetConditionBadge, AssetStatusBadge } from '@/components/status-badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatDate, formatDateTime } from '@/lib/date'
import { formatCurrency } from '@/lib/format'
import { useAuth } from '@/lib/auth'
import { CheckinDialog } from '@/pages/assets/checkin-dialog'
import { CheckoutDialog } from '@/pages/assets/checkout-dialog'
import { DeleteAssetDialog } from '@/pages/assets/delete-dialog'
import { useAssetDetail } from '@/pages/assets/use-asset-detail'
import { useAssetOptions } from '@/pages/assets/use-asset-options'
import {
    assetMovementLabel,
    safeAssetLink,
    type AssetDetail,
} from '@/pages/assets/types'
import { SuccessAlert } from '@/pages/shared/form-alert'

function DetailSkeleton() {
    return (
        <div className="space-y-4">
            <div className="grid gap-4 lg:grid-cols-2">
                {Array.from({ length: 2 }, (_, index) => (
                    <Skeleton key={`asset-card-${index}`} className="h-[260px] rounded-lg" />
                ))}
            </div>
            <Skeleton className="h-[240px] rounded-lg" />
        </div>
    )
}

function DetailItem({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div className="min-w-0 space-y-1">
            <dt className="text-[12px] leading-4 text-muted-foreground">{label}</dt>
            <dd className="text-sm leading-[21px] text-foreground">{children}</dd>
        </div>
    )
}

function LinkValue({ value }: { value: string | null | undefined }) {
    const href = safeAssetLink(value)

    if (href) {
        return (
            <a
                href={href}
                target="_blank"
                rel="noreferrer"
                className="break-all text-link underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
                Buka tautan
            </a>
        )
    }

    return value ? <span className="text-muted-foreground">Tautan tidak valid</span> : <>—</>
}

function AssetDetailView({
    detail,
    onDeleted,
    onRefresh,
}: {
    detail: AssetDetail
    onDeleted: () => void
    onRefresh: () => void
}) {
    const { isAdmin } = useAuth()
    const { options } = useAssetOptions()
    const [checkoutOpen, setCheckoutOpen] = useState(false)
    const [checkinOpen, setCheckinOpen] = useState(false)
    const [deleteOpen, setDeleteOpen] = useState(false)
    const [savedMessage, setSavedMessage] = useState<string | null>(null)

    return (
        <div className="space-y-6">
            <PageHeader
                title={detail.name}
                description={`${detail.asset_code} · ${detail.category_name ?? 'Tanpa kategori'}`}
                actions={
                    <div className="flex flex-wrap items-center gap-2">
                        <Button variant="outline" size="sm" asChild>
                            <Link to="/">
                                <HugeiconsIcon icon={ArrowLeft01Icon} aria-hidden />
                                Dasbor
                            </Link>
                        </Button>
                        {detail.status === 'available' ? (
                            <Button size="sm" onClick={() => setCheckoutOpen(true)} data-testid="asset-checkout-open">
                                <HugeiconsIcon icon={CheckmarkCircle02Icon} aria-hidden />
                                Serah terima
                            </Button>
                        ) : null}
                        {detail.status === 'in_use' ? (
                            <Button size="sm" onClick={() => setCheckinOpen(true)} data-testid="asset-checkin-open">
                                <HugeiconsIcon icon={CheckmarkCircle02Icon} aria-hidden />
                                Kembalikan
                            </Button>
                        ) : null}
                        <Button variant="outline" size="sm" asChild>
                            <Link to={`/assets/${detail.id}/edit`} data-testid="asset-edit-link">
                                <HugeiconsIcon icon={PencilEdit02Icon} aria-hidden />
                                Ubah
                            </Link>
                        </Button>
                        <Button variant="outline" size="sm" asChild>
                            <Link to={`/assets/${detail.id}/label`} data-testid="asset-label-link">
                                <HugeiconsIcon icon={PrinterIcon} aria-hidden />
                                Cetak label
                            </Link>
                        </Button>
                        {isAdmin ? (
                            <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => setDeleteOpen(true)}
                                data-testid="asset-delete-open"
                            >
                                <HugeiconsIcon icon={Delete02Icon} aria-hidden />
                                Hapus
                            </Button>
                        ) : null}
                    </div>
                }
            />

            {savedMessage ? (
                <SuccessAlert testId="asset-detail-success">{savedMessage}</SuccessAlert>
            ) : null}

            <div className="grid gap-4 lg:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Identitas aset</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <dl className="grid gap-4 sm:grid-cols-2">
                            <DetailItem label="Kode aset">
                                <span className="font-mono text-[13px] tabular-nums">
                                    {detail.asset_code}
                                </span>
                            </DetailItem>
                            <DetailItem label="Status">
                                <AssetStatusBadge
                                    status={detail.status}
                                    label={detail.status_label}
                                />
                            </DetailItem>
                            <DetailItem label="Kategori">{detail.category_name ?? '—'}</DetailItem>
                            <DetailItem label="Lokasi">{detail.location_name ?? '—'}</DetailItem>
                            <DetailItem label="Kondisi fisik">
                                <AssetConditionBadge
                                    condition={detail.condition_level}
                                    label={detail.condition_label}
                                />
                            </DetailItem>
                            <DetailItem label="Pemegang">
                                {detail.assigned_to ?? 'Belum ada pemegang'}
                            </DetailItem>
                            <DetailItem label="Nomor seri">
                                {detail.serial_number ?? '—'}
                            </DetailItem>
                            <DetailItem label="Barang master">
                                {detail.item_name ?? '—'}
                            </DetailItem>
                            <DetailItem label="Catatan">
                                <span className="whitespace-pre-line">{detail.notes ?? '—'}</span>
                            </DetailItem>
                        </dl>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Data perolehan</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <dl className="grid gap-4 sm:grid-cols-2">
                            <DetailItem label="Tanggal perolehan">
                                {formatDate(detail.purchase_date)}
                            </DetailItem>
                            <DetailItem label="Harga perolehan">
                                <span className="tabular-nums">
                                    {formatCurrency(detail.purchase_cost)}
                                </span>
                            </DetailItem>
                            <DetailItem label="Sumber perolehan">
                                {detail.acquisition_source_label}
                            </DetailItem>
                            <DetailItem label="Referensi pengadaan">
                                {detail.purchase_reference ?? '—'}
                            </DetailItem>
                            <DetailItem label="Masa garansi">
                                {formatDate(detail.warranty_expiry)}
                            </DetailItem>
                            <DetailItem label="Tautan foto">
                                <LinkValue value={detail.photo_path} />
                            </DetailItem>
                            <DetailItem label="Tautan dokumen">
                                <LinkValue value={detail.document_path} />
                            </DetailItem>
                        </dl>
                    </CardContent>
                </Card>
            </div>

            <Card className="gap-0 overflow-clip [--card-spacing:0px]">
                <div className="border-b border-border px-6 py-4">
                    <h2 className="text-base leading-6 font-semibold tracking-[-0.16px]">
                        Riwayat mutasi
                    </h2>
                    <p className="text-[13px] leading-[19.5px] text-muted-foreground">
                        Serah terima, pengembalian, dan perpindahan aset, terbaru di atas.
                    </p>
                </div>

                {detail.movements.length === 0 ? (
                    <EmptyState
                        title="Belum ada mutasi"
                        description="Riwayat serah terima dan pengembalian akan muncul di sini."
                    />
                ) : (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead scope="col">Waktu</TableHead>
                                <TableHead scope="col">Jenis</TableHead>
                                <TableHead scope="col">Dari</TableHead>
                                <TableHead scope="col">Ke</TableHead>
                                <TableHead scope="col">Petugas</TableHead>
                                <TableHead scope="col">Penerima</TableHead>
                                <TableHead scope="col">Catatan</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {detail.movements.map((movement) => (
                                <TableRow key={movement.id} data-testid={`asset-movement-${movement.id}`}>
                                    <TableCell className="text-[12px] text-muted-foreground tabular-nums">
                                        {formatDateTime(movement.created_at)}
                                    </TableCell>
                                    <TableCell>{assetMovementLabel(movement)}</TableCell>
                                    <TableCell className="text-muted-foreground">
                                        {movement.from_location_name ?? '—'}
                                    </TableCell>
                                    <TableCell className="text-muted-foreground">
                                        {movement.to_location_name ?? '—'}
                                    </TableCell>
                                    <TableCell>{movement.actor_name ?? '—'}</TableCell>
                                    <TableCell>{movement.recipient_name ?? '—'}</TableCell>
                                    <TableCell>
                                        <span className="block max-w-[220px] truncate text-muted-foreground">
                                            {movement.notes ?? '—'}
                                        </span>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                )}
            </Card>

            <CheckoutDialog
                open={checkoutOpen}
                asset={detail}
                locations={options.locations}
                employees={options.employees}
                onOpenChange={setCheckoutOpen}
                onSaved={(message) => {
                    setSavedMessage(message)
                    onRefresh()
                }}
            />
            <CheckinDialog
                open={checkinOpen}
                asset={detail}
                locations={options.locations}
                onOpenChange={setCheckinOpen}
                onSaved={(message) => {
                    setSavedMessage(message)
                    onRefresh()
                }}
            />
            <DeleteAssetDialog
                open={deleteOpen}
                asset={detail}
                onOpenChange={setDeleteOpen}
                onDeleted={onDeleted}
            />
        </div>
    )
}

export default function AssetDetailPage() {
    const { id } = useParams()
    const navigate = useNavigate()
    const { detail, isLoading, error, reload } = useAssetDetail(id)

    if (isLoading && !detail) {
        return (
            <div className="space-y-6">
                <PageHeader title="Detail Aset" />
                <DetailSkeleton />
            </div>
        )
    }

    if (error || !detail) {
        return (
            <div className="space-y-6">
                <PageHeader
                    title="Detail Aset"
                    actions={
                        <Button variant="outline" size="sm" asChild>
                            <Link to="/">
                                <HugeiconsIcon icon={ArrowLeft01Icon} aria-hidden />
                                Dasbor
                            </Link>
                        </Button>
                    }
                />
                <Card>
                    <ErrorState
                        description={error ?? 'Aset tidak ditemukan.'}
                        onRetry={error ? reload : undefined}
                    />
                </Card>
            </div>
        )
    }

    // Setelah checkout/checkin, detail dimuat ulang agar status dan riwayat sinkron.
    return (
        <AssetDetailView
            key={detail.id}
            detail={detail}
            onDeleted={() => navigate('/')}
            onRefresh={reload}
        />
    )
}
