import { useNavigate } from 'react-router-dom'

import { PageHeader } from '@/components/page-header'
import { Card, CardContent } from '@/components/ui/card'
import { api } from '@/lib/api'
import {
    EMPTY_SUPPLIER_FORM,
    SupplierForm,
    toSupplierPayload,
} from '@/pages/master/suppliers/supplier-form'

export default function SupplierCreatePage() {
    const navigate = useNavigate()

    return (
        <div className="max-w-3xl space-y-6">
            <PageHeader
                title="Tambah Supplier"
                description="Daftarkan pemasok agar pembelian barang bisa dicatat dengan rapi."
            />

            <Card>
                <CardContent>
                    <SupplierForm
                        initialValues={EMPTY_SUPPLIER_FORM}
                        submitLabel="Simpan supplier"
                        onSubmit={async (values) => {
                            await api.post('/suppliers', toSupplierPayload(values))
                            navigate('/master/suppliers')
                        }}
                        onCancel={() => navigate('/master/suppliers')}
                    />
                </CardContent>
            </Card>
        </div>
    )
}
