import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { CurrencyInput } from '@/components/form/currency-input'
import { DateInput } from '@/components/form/date-input'
import { SelectInput } from '@/components/form/select-input'
import { TextInput } from '@/components/form/text-input'
import { TextareaInput } from '@/components/form/textarea-input'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { api } from '@/lib/api'
import { todayIsoDate } from '@/lib/date'
import { FormAlert } from '@/pages/shared/form-alert'
import { useFocusFirstError, useOperationForm } from '@/pages/operations/use-operation-form'
import {
    assetOptions,
    MAINTENANCE_TYPE_OPTIONS,
    useOperationOptions,
} from '@/pages/operations/use-operation-options'

export default function MaintenanceCreatePage() {
    const navigate = useNavigate()
    const options = useOperationOptions()
    const form = useOperationForm()

    const [assetId, setAssetId] = useState('')
    const [type, setType] = useState('preventive')
    const [maintenanceDate, setMaintenanceDate] = useState(todayIsoDate())
    const [vendor, setVendor] = useState('')
    const [cost, setCost] = useState<number | null>(null)
    const [damage, setDamage] = useState('')
    const [nextSchedule, setNextSchedule] = useState('')
    const [notes, setNotes] = useState('')

    const selectableAssets = useMemo(
        () => assetOptions(options.assets, 'available'),
        [options.assets]
    )

    useFocusFirstError(form.fieldErrors, [
        { field: 'asset_id', id: 'maintenance-asset' },
        { field: 'maintenance_type', id: 'maintenance-type' },
        { field: 'maintenance_date', id: 'maintenance-date' },
        { field: 'vendor', id: 'maintenance-vendor' },
        { field: 'cost', id: 'maintenance-cost' },
        { field: 'next_schedule', id: 'maintenance-next' },
    ])

    const handleSubmit = async () => {
        const success = await form.submit(async () => {
            await api.post('/maintenances', {
                asset_id: Number(assetId),
                maintenance_type: type,
                maintenance_date: maintenanceDate,
                vendor: vendor.trim() || null,
                cost: cost ?? 0,
                damage_description: damage.trim() || null,
                next_schedule: nextSchedule || null,
                notes: notes.trim() || null,
            })
        })

        if (success) {
            navigate('/maintenances', {
                state: { message: 'Pemeliharaan aset berhasil dicatat.' },
            })
        }
    }

    return (
        <form noValidate
            id="maintenance-create-page-form"
            data-testid="maintenance-create-form"
            className="space-y-6"
            onSubmit={(event) => {
                event.preventDefault()
                void handleSubmit()
            }}
        >
            <PageHeader
                title="Catat Pemeliharaan"
                description="Aset yang dicatat di sini berstatus dalam perbaikan sampai pekerjaannya diselesaikan."
                actions={
                    <>
                        <Button asChild variant="outline" size="sm" disabled={form.isSubmitting}>
                            <Link to="/maintenances">Batal</Link>
                        </Button>
                        <Button
                            type="submit"
                            size="sm"
                            disabled={form.isSubmitting}
                            data-testid="maintenance-create-submit"
                        >
                            {form.isSubmitting ? 'Menyimpan...' : 'Simpan pemeliharaan'}
                        </Button>
                    </>
                }
            />

            {form.formError ? (
                <FormAlert testId="maintenance-create-error">{form.formError}</FormAlert>
            ) : null}

            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
                <Card>
                    <CardHeader>
                        <CardTitle>Aset & jadwal</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <SelectInput
                            id="maintenance-asset"
                            label="Aset"
                            value={assetId}
                            onChange={setAssetId}
                            options={selectableAssets}
                            placeholder={
                                options.isLoading ? 'Memuat aset...' : 'Pilih aset'
                            }
                            hint="Hanya aset berstatus tersedia yang dapat dipelihara."
                            error={form.fieldErrors.asset_id}
                            disabled={form.isSubmitting || options.isLoading}
                            required
                            testId="maintenance-asset"
                        />

                        <SelectInput
                            id="maintenance-type"
                            label="Jenis pemeliharaan"
                            value={type}
                            onChange={setType}
                            options={MAINTENANCE_TYPE_OPTIONS}
                            error={form.fieldErrors.maintenance_type}
                            disabled={form.isSubmitting}
                            required
                            testId="maintenance-type"
                        />

                        <DateInput
                            id="maintenance-date"
                            label="Tanggal pemeliharaan"
                            value={maintenanceDate}
                            onChange={setMaintenanceDate}
                            error={form.fieldErrors.maintenance_date}
                            disabled={form.isSubmitting}
                            required
                            testId="maintenance-date"
                        />

                        <DateInput
                            id="maintenance-next"
                            label="Jadwal berikutnya"
                            value={nextSchedule}
                            onChange={setNextSchedule}
                            hint="Opsional, untuk pemeliharaan berkala."
                            error={form.fieldErrors.next_schedule}
                            disabled={form.isSubmitting}
                            testId="maintenance-next"
                        />
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Pekerjaan & biaya</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <TextInput
                            id="maintenance-vendor"
                            label="Vendor"
                            value={vendor}
                            onChange={setVendor}
                            placeholder="Contoh: CV Servis Elektronik"
                            error={form.fieldErrors.vendor}
                            disabled={form.isSubmitting}
                            testId="maintenance-vendor"
                        />

                        <CurrencyInput
                            id="maintenance-cost"
                            label="Biaya"
                            value={cost}
                            onChange={setCost}
                            hint="Kosongkan bila belum ada biaya."
                            error={form.fieldErrors.cost}
                            disabled={form.isSubmitting}
                            testId="maintenance-cost"
                        />

                        <TextareaInput
                            id="maintenance-damage"
                            label="Deskripsi kerusakan"
                            value={damage}
                            onChange={setDamage}
                            placeholder="Gejala atau pekerjaan yang perlu dilakukan."
                            rows={4}
                            error={form.fieldErrors.damage_description}
                            disabled={form.isSubmitting}
                            testId="maintenance-damage"
                        />

                        <TextareaInput
                            id="maintenance-notes"
                            label="Catatan"
                            value={notes}
                            onChange={setNotes}
                            rows={3}
                            error={form.fieldErrors.notes}
                            disabled={form.isSubmitting}
                            testId="maintenance-notes"
                        />
                    </CardContent>
                </Card>
            </div>
        </form>
    )
}
