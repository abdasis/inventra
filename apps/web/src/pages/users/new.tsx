import { useNavigate } from 'react-router-dom'

import { PageHeader } from '@/components/page-header'
import { UserForm } from '@/pages/users/user-form'
import { useUserForm } from '@/pages/users/use-user-form'

export default function UserCreatePage() {
    const navigate = useNavigate()
    const form = useUserForm('create')

    const handleSubmit = async () => {
        const saved = await form.submit()
        if (saved) {
            navigate('/users', {
                replace: true,
                state: { message: 'Pengguna baru berhasil ditambahkan.' },
            })
        }
    }

    return (
        <div className="space-y-6">
            <PageHeader
                title="Tambah Pengguna"
                description="Buat akun baru untuk administrator atau staf."
            />

            <div className="mx-auto w-full max-w-3xl">
                <UserForm
                    mode="create"
                    values={form.values}
                    fieldErrors={form.fieldErrors}
                    formError={form.formError}
                    successMessage={form.successMessage}
                    isSubmitting={form.isSubmitting}
                    onFieldChange={form.setField}
                    onSubmit={() => void handleSubmit()}
                    onCancel={() => navigate('/users')}
                />
            </div>
        </div>
    )
}
