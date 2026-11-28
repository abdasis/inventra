import { useNavigate } from 'react-router-dom'

import { PageHeader } from '@/components/page-header'
import { Card, CardContent } from '@/components/ui/card'
import { api } from '@/lib/api'
import {
    EMPTY_ITEM_FORM,
    ItemForm,
    toItemPayload,
} from '@/pages/master/items/item-form'
import {
    toSelectOptions,
    type MasterCategory,
    type MasterUnit,
} from '@/pages/master/master-types'
import { useMasterList } from '@/pages/master/use-master-list'

export default function ItemCreatePage() {
    const navigate = useNavigate()
    const categories = useMasterList<MasterCategory>('/categories')
    const units = useMasterList<MasterUnit>('/units')

    return (
        <div className="max-w-3xl space-y-6">
            <PageHeader
                title="Tambah Barang"
                description="Daftarkan barang baru agar bisa dipakai pada pengadaan dan pencatatan stok."
            />

            <Card>
                <CardContent>
                    <ItemForm
                        initialValues={EMPTY_ITEM_FORM}
                        categoryOptions={toSelectOptions(categories.data)}
                        unitOptions={toSelectOptions(units.data)}
                        submitLabel="Simpan barang"
                        onSubmit={async (values) => {
                            await api.post('/items', toItemPayload(values))
                            navigate('/master/items')
                        }}
                        onCancel={() => navigate('/master/items')}
                    />
                </CardContent>
            </Card>
        </div>
    )
}
