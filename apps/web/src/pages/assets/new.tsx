import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { ErrorState } from '@/components/error-state'
import { PageHeader } from '@/components/page-header'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { AssetForm } from '@/pages/assets/asset-form'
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

export default function AssetCreatePage() {
    const navigate = useNavigate()
    const { options, isLoading, error, reload } = useAssetOptions()
    const [saved, setSaved] = useState<Asset | null>(null)

    useEffect(() => {
        if (!saved) return

        const timer = window.setTimeout(() => navigate(`/assets/${saved.id}`), 700)

        return () => window.clearTimeout(timer)
    }, [navigate, saved])

    return (
        <div className="max-w-4xl space-y-6">
            <PageHeader
                title="Tambah Aset"
                description="Daftarkan aset baru, satuan maupun massal, lalu lengkapi data perolehannya."
            />

            <Card>
                <CardContent>
                    {isLoading ? (
                        <FormSkeleton />
                    ) : error ? (
                        <ErrorState description={error} onRetry={reload} />
                    ) : (
                        <AssetForm
                            mode="create"
                            options={options}
                            onSuccess={setSaved}
                            onCancel={() => navigate('/')}
                        />
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
