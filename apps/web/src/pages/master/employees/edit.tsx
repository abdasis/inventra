import { useNavigate, useParams } from 'react-router-dom'

import { ErrorState } from '@/components/error-state'
import { PageHeader } from '@/components/page-header'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { api } from '@/lib/api'
import {
    EmployeeForm,
    toEmployeeFormValues,
    toEmployeePayload,
} from '@/pages/master/employees/employee-form'
import type { MasterEmployee } from '@/pages/master/master-types'
import { useMasterRecord } from '@/pages/master/use-master-record'

export default function EmployeeEditPage() {
    const { id } = useParams<{ id: string }>()
    const navigate = useNavigate()
    const record = useMasterRecord<MasterEmployee>(`/employees/${id ?? ''}`)
    const employee = record.data

    return (
        <div className="max-w-3xl space-y-6">
            <PageHeader
                title="Ubah Karyawan"
                description="Perbarui identitas, kontak, dan status aktif karyawan."
            />

            <Card>
                <CardContent>
                    {record.isLoading ? (
                        <div className="space-y-3" aria-busy="true">
                            {Array.from({ length: 5 }, (_, index) => (
                                <Skeleton
                                    key={`employee-edit-skeleton-${index}`}
                                    className="h-9 w-full"
                                />
                            ))}
                        </div>
                    ) : record.error || !employee ? (
                        <ErrorState description={record.error ?? undefined} onRetry={record.reload} />
                    ) : (
                        <EmployeeForm
                            key={employee.id}
                            initialValues={toEmployeeFormValues(employee)}
                            submitLabel="Simpan perubahan"
                            onSubmit={async (values) => {
                                await api.put(
                                    `/employees/${employee.id}`,
                                    toEmployeePayload(values)
                                )
                                navigate('/master/employees')
                            }}
                            onCancel={() => navigate('/master/employees')}
                        />
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
