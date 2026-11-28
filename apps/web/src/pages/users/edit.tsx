import { useNavigate, useParams } from 'react-router-dom'

import { ErrorState } from '@/components/error-state'
import { PageHeader } from '@/components/page-header'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { UserForm } from '@/pages/users/user-form'
import { useUserForm } from '@/pages/users/use-user-form'

function UserFormSkeleton() {
    return (
        <Card>
            <div className="space-y-4 p-6">
                <Skeleton className="h-6 w-48" />
                <div className="grid gap-4 md:grid-cols-2">
                    {Array.from({ length: 4 }, (_, index) => (
                        <Skeleton key={`user-field-skeleton-${index}`} className="h-[62px]" />
                    ))}
                </div>
                <Skeleton className="h-[130px]" />
            </div>
        </Card>
    )
}

export default function UserEditPage() {
    const navigate = useNavigate()
    const params = useParams()
    const userId = Number(params.id)
    const isValidId = Number.isInteger(userId) && userId > 0
    const form = useUserForm('edit', isValidId ? userId : undefined)

    return (
        <div className="space-y-6">
            <PageHeader
                title="Ubah Pengguna"
                description="Perbarui identitas, peran, status, atau kata sandi pengguna."
            />

            <div className="mx-auto w-full max-w-3xl">
                {!isValidId ? (
                    <Card>
                        <ErrorState
                            title="Pengguna tidak ditemukan"
                            description="Alamat halaman tidak memuat ID pengguna yang valid."
                            onRetry={() => navigate('/users')}
                            retryLabel="Kembali ke daftar"
                        />
                    </Card>
                ) : form.isLoading ? (
                    <UserFormSkeleton />
                ) : form.loadError ? (
                    <Card>
                        <ErrorState
                            description={form.loadError}
                            onRetry={form.reload}
                            retryLabel="Coba lagi"
                        />
                    </Card>
                ) : (
                    <UserForm
                        mode="edit"
                        values={form.values}
                        fieldErrors={form.fieldErrors}
                        formError={form.formError}
                        successMessage={form.successMessage}
                        isSubmitting={form.isSubmitting}
                        onFieldChange={form.setField}
                        onSubmit={() => void form.submit()}
                        onCancel={() => navigate('/users')}
                    />
                )}
            </div>
        </div>
    )
}
