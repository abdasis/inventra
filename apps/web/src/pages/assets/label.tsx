import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowLeft01Icon, PrinterIcon } from '@hugeicons/core-free-icons'
import QRCode from 'react-qr-code'
import { Link, useParams } from 'react-router-dom'

import { ErrorState } from '@/components/error-state'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useAssetDetail } from '@/pages/assets/use-asset-detail'

export default function AssetLabelPage() {
    const { id } = useParams()
    const { detail, isLoading, error, reload } = useAssetDetail(id)

    return (
        <div className="min-h-screen bg-muted/40 px-4 py-8 print:min-h-0 print:bg-white print:p-0">
            <div className="mx-auto w-full max-w-md space-y-4">
                <div className="flex items-center justify-between gap-2 print:hidden">
                    <Button variant="outline" size="sm" asChild>
                        <Link to={id ? `/assets/${id}` : '/'} data-testid="asset-label-back">
                            <HugeiconsIcon icon={ArrowLeft01Icon} aria-hidden />
                            Kembali ke detail
                        </Link>
                    </Button>
                    <Button
                        size="sm"
                        onClick={() => window.print()}
                        disabled={!detail}
                        data-testid="asset-label-print"
                    >
                        <HugeiconsIcon icon={PrinterIcon} aria-hidden />
                        Cetak label
                    </Button>
                </div>

                <Card className="print:rounded-none print:shadow-none print:ring-0">
                    <CardContent className="flex flex-col items-center gap-5 py-10 text-center print:py-6">
                        {isLoading ? (
                            <div className="flex w-full flex-col items-center gap-4">
                                <Skeleton className="size-[180px] rounded-lg" />
                                <Skeleton className="h-5 w-48" />
                                <Skeleton className="h-4 w-32" />
                            </div>
                        ) : error || !detail ? (
                            <ErrorState
                                description={error ?? 'Aset tidak ditemukan.'}
                                onRetry={error ? reload : undefined}
                                className="py-6"
                            />
                        ) : (
                            <>
                                <div className="bg-white p-3" aria-label={`Kode QR aset ${detail.asset_code}`}>
                                    <QRCode value={detail.asset_code} size={180} />
                                </div>

                                <div className="space-y-1">
                                    <p className="text-[11px] leading-4 font-medium tracking-[0.08em] text-muted-foreground uppercase">
                                        Inventra · Label aset
                                    </p>
                                    <p className="text-lg leading-6 font-semibold tracking-[-0.16px] text-balance">
                                        {detail.name}
                                    </p>
                                    <p
                                        className="font-mono text-sm leading-[21px] tabular-nums"
                                        data-testid="asset-label-code"
                                    >
                                        {detail.asset_code}
                                    </p>
                                </div>

                                <dl className="w-full space-y-1.5 border-t border-border pt-4 text-left text-[13px] leading-[19.5px] print:text-black">
                                    <div className="flex justify-between gap-3">
                                        <dt className="text-muted-foreground">Kategori</dt>
                                        <dd className="text-right">{detail.category_name ?? '—'}</dd>
                                    </div>
                                    <div className="flex justify-between gap-3">
                                        <dt className="text-muted-foreground">Lokasi</dt>
                                        <dd className="text-right">{detail.location_name ?? '—'}</dd>
                                    </div>
                                    <div className="flex justify-between gap-3">
                                        <dt className="text-muted-foreground">Nomor seri</dt>
                                        <dd className="text-right">{detail.serial_number ?? '—'}</dd>
                                    </div>
                                    <div className="flex justify-between gap-3">
                                        <dt className="text-muted-foreground">Kondisi</dt>
                                        <dd className="text-right">{detail.condition_label}</dd>
                                    </div>
                                </dl>

                                <p className="text-[11px] leading-4 text-muted-foreground">
                                    Pindai kode untuk menelusuri identitas aset di Inventra.
                                </p>
                            </>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
