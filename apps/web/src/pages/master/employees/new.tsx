import { useNavigate } from 'react-router-dom'

import { PageHeader } from '@/components/page-header'
import { Card, CardContent } from '@/components/ui/card'
import { api } from '@/lib/api'
import {
    EMPTY_EMPLOYEE_FORM,
    EmployeeForm,
    toEmployeePayload,
} from '@/pages/master/employees/employee-form'

export default function EmployeeCreatePage() {
    const navigate = useNavigate()

    return (
        <div className="max-w-3xl space-y-6">
            <PageHeader
                title="Tambah Karyawan"
                description="Daftarkan karyawan agar bisa dipilih sebagai pemegang atau peminjam aset."
            />

            <Card>
                <CardContent>
                    <EmployeeForm
                        initialValues={EMPTY_EMPLOYEE_FORM}
                        submitLabel="Simpan karyawan"
                        onSubmit={async (values) => {
                            await api.post('/employees', toEmployeePayload(values))
                            navigate('/master/employees')
                        }}
                        onCancel={() => navigate('/master/employees')}
                    />
                </CardContent>
            </Card>
        </div>
    )
}
