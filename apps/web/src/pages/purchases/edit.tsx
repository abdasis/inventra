import { Link, useParams } from 'react-router-dom'

import { EmptyState } from '@/components/empty-state'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useAuth } from '@/lib/auth'
import { PurchaseForm } from '@/pages/purchases/purchase-form'
import { usePurchaseForm } from '@/pages/purchases/use-purchase-form'

export default function PurchaseEditPage() {
    const { id } = useParams()
    const purchaseId = id && !Number.isNaN(Number(id)) ? Number(id) : null
    const form = usePurchaseForm(purchaseId)
    const { isAdmin } = useAuth()

    return (
        <div className="space-y-6">
            <PageHeader
                title="Ubah Pembelian"
                description="Perbarui data pembelian selama statusnya masih draf."
            />

            {isAdmin ? (
                <PurchaseForm form={form} />
            ) : (
                <Card>
                    <EmptyState
                        title="Hanya administrator"
                        description="Hanya administrator yang dapat mengubah data pembelian."
                        action={
                            <Button variant="outline" size="sm" asChild>
                                <Link to="/purchases">Kembali ke daftar</Link>
                            </Button>
                        }
                    />
                </Card>
            )}
        </div>
    )
}
