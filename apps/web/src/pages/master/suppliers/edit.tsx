import { useNavigate, useParams } from 'react-router-dom'

import { ErrorState } from '@/components/error-state'
import { PageHeader } from '@/components/page-header'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { api } from '@/lib/api'
import type { MasterSupplier } from '@/pages/master/master-types'
import {
    SupplierForm,
    toSupplierFormValues,
    toSupplierPayload,
} from '@/pages/master/suppliers/supplier-form'
import { useMasterRecord } from '@/pages/master/use-master-record'

export default function SupplierEditPage() {
    const { id } = useParams<{ id: string }>()
    const navigate = useNavigate()
    const record = useMasterRecord<MasterSupplier>(`/suppliers/${id ?? ''}`)
    const supplier = record.data

    return (
        <div className="max-w-3xl space-y-6">
            <PageHeader
                title="Ubah Supplier"
                description="Perbarui kontak, alamat, dan status aktif supplier."
            />

            <Card>
                <CardContent>
                    {record.isLoading ? (
                        <div className="space-y-3" aria-busy="true">
                            {Array.from({ length: 5 }, (_, index) => (
                                <Skeleton
                                    key={`supplier-edit-skeleton-${index}`}
                                    className="h-9 w-full"
                                />
                            ))}
                        </div>
                    ) : record.error || !supplier ? (
                        <ErrorState description={record.error ?? undefined} onRetry={record.reload} />
                    ) : (
                        <SupplierForm
                            key={supplier.id}
                            initialValues={toSupplierFormValues(supplier)}
                            submitLabel="Simpan perubahan"
                            onSubmit={async (values) => {
                                await api.put(
                                    `/suppliers/${supplier.id}`,
                                    toSupplierPayload(values)
                                )
                                navigate('/master/suppliers')
                            }}
                            onCancel={() => navigate('/master/suppliers')}
                        />
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
