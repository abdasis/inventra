import { PageHeader } from '@/components/page-header'
import { PurchaseForm } from '@/pages/purchases/purchase-form'
import { usePurchaseForm } from '@/pages/purchases/use-purchase-form'

export default function PurchaseCreatePage() {
    const form = usePurchaseForm(null)

    return (
        <div className="space-y-6">
            <PageHeader
                title="Tambah Pembelian"
                description="Catat pesanan pembelian barang aset maupun habis pakai."
            />

            <PurchaseForm form={form} />
        </div>
    )
}
