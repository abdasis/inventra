import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'

import { ErrorState } from '@/components/error-state'
import { PageHeader } from '@/components/page-header'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { AssetForm } from '@/pages/assets/asset-form'
import { useAssetDetail } from '@/pages/assets/use-asset-detail'
import { useAssetOptions } from '@/pages/assets/use-asset-options'
import type { Asset } from '@/types/domain'

function FormSkeleton() {
    return (
        <div className="grid gap-4 sm:grid-cols-2">
            {Array.from({ length: 8 }, (_, index) => (
                <div key={`asset-field-${index}`} className="space-y-1.5">
                    <Skeleton className="h-3 w-24" />
                    <Skeleton className="h-9 w-full rounded-lg" />
                </div>
            ))}
        </div>
    )
}

export default function AssetEditPage() {
    const { id } = useParams()
    const navigate = useNavigate()
    const detail = useAssetDetail(id)
    const optionsState = useAssetOptions()
    const [saved, setSaved] = useState<Asset | null>(null)

    useEffect(() => {
        if (!saved) return

        const timer = window.setTimeout(() => navigate(`/assets/${saved.id}`), 700)

        return () => window.clearTimeout(timer)
    }, [navigate, saved])

    const isLoading = detail.isLoading || optionsState.isLoading
    const error = detail.error ?? optionsState.error
    const reload = () => {
        detail.reload()
        optionsState.reload()
    }

    return (
        <div className="max-w-4xl space-y-6">
            <PageHeader
                title="Ubah Aset"
                description={
                    detail.detail
                        ? `${detail.detail.name} · ${detail.detail.asset_code}`
                        : 'Perbarui identitas, kondisi, dan data perolehan aset.'
                }
            />

            <Card>
                <CardContent>
                    {isLoading ? (
                        <FormSkeleton />
                    ) : error ? (
                        <ErrorState description={error} onRetry={reload} />
                    ) : detail.detail ? (
                        <AssetForm
                            mode="edit"
                            asset={detail.detail}
                            options={optionsState.options}
                            onSuccess={setSaved}
                            onCancel={() => navigate(`/assets/${detail.detail?.id ?? ''}`)}
                        />
                    ) : (
                        <ErrorState
                            title="Aset tidak ditemukan"
                            description="Data aset mungkin sudah dihapus."
                            onRetry={() => navigate('/')}
                            retryLabel="Kembali ke dasbor"
                        />
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
