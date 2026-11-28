import { useNavigate, useParams } from 'react-router-dom'

import { ErrorState } from '@/components/error-state'
import { PageHeader } from '@/components/page-header'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { api } from '@/lib/api'
import {
    ItemForm,
    toItemFormValues,
    toItemPayload,
} from '@/pages/master/items/item-form'
import {
    toSelectOptions,
    type MasterCategory,
    type MasterItem,
    type MasterUnit,
} from '@/pages/master/master-types'
import { useMasterList } from '@/pages/master/use-master-list'
import { useMasterRecord } from '@/pages/master/use-master-record'

export default function ItemEditPage() {
    const { id } = useParams<{ id: string }>()
    const navigate = useNavigate()
    const record = useMasterRecord<MasterItem>(`/items/${id ?? ''}`)
    const categories = useMasterList<MasterCategory>('/categories')
    const units = useMasterList<MasterUnit>('/units')
    const item = record.data

    return (
        <div className="max-w-3xl space-y-6">
            <PageHeader
                title="Ubah Barang"
                description="Perbarui identitas barang, kategori, satuan, dan ambang stok minimum."
            />

            <Card>
                <CardContent>
                    {record.isLoading ? (
                        <div className="space-y-3" aria-busy="true">
                            {Array.from({ length: 6 }, (_, index) => (
                                <Skeleton key={`item-edit-skeleton-${index}`} className="h-9 w-full" />
                            ))}
                        </div>
                    ) : record.error || !item ? (
                        <ErrorState description={record.error ?? undefined} onRetry={record.reload} />
                    ) : (
                        <ItemForm
                            key={item.id}
                            initialValues={toItemFormValues(item)}
                            categoryOptions={toSelectOptions(categories.data)}
                            unitOptions={toSelectOptions(units.data)}
                            submitLabel="Simpan perubahan"
                            onSubmit={async (values) => {
                                await api.put(`/items/${item.id}`, toItemPayload(values))
                                navigate('/master/items')
                            }}
                            onCancel={() => navigate('/master/items')}
                        />
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
