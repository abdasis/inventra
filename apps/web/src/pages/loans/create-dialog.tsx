import { useEffect, useState } from 'react'

import { DateInput } from '@/components/form/date-input'
import { SelectInput } from '@/components/form/select-input'
import { TextInput } from '@/components/form/text-input'
import { Button } from '@/components/ui/button'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { todayIsoDate } from '@/lib/date'
import { FormAlert } from '@/pages/shared/form-alert'
import { HolderSelect } from '@/pages/operations/holder-select'
import { useFocusFirstError, useOperationForm } from '@/pages/operations/use-operation-form'
import { CONDITION_OPTIONS } from '@/pages/operations/use-operation-options'
import type { Employee } from '@/types/domain'

export type LoanCreatePayload = {
    asset_id: number
    employee_id: number | null
    borrower_name: string | null
    due_at: string | null
    condition_out: string | null
    purpose: string | null
}

type LoanCreateDialogProps = {
    open: boolean
    onOpenChange: (open: boolean) => void
    assetOptions: { value: string; label: string }[]
    employees: Employee[]
    optionsLoading?: boolean
    onSubmit: (payload: LoanCreatePayload) => Promise<void>
}

export function LoanCreateDialog({
    open,
    onOpenChange,
    assetOptions,
    employees,
    optionsLoading,
    onSubmit,
}: LoanCreateDialogProps) {
    const form = useOperationForm()
    const [assetId, setAssetId] = useState('')
    const [holder, setHolder] = useState('')
    const [holderName, setHolderName] = useState('')
    const [dueAt, setDueAt] = useState('')
    const [condition, setCondition] = useState('good')
    const [purpose, setPurpose] = useState('')

    useEffect(() => {
        if (!open) return
        setAssetId('')
        setHolder('')
        setHolderName('')
        setDueAt('')
        setCondition('good')
        setPurpose('')
        form.reset()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open])

    useFocusFirstError(form.fieldErrors, [
        { field: 'asset_id', id: 'loan-asset' },
        { field: 'employee_id', id: 'loan-holder' },
        { field: 'holder', id: 'loan-holder' },
        { field: 'borrower_name', id: 'loan-holder-name' },
        { field: 'due_at', id: 'loan-due-at' },
        { field: 'condition_out', id: 'loan-condition' },
    ])

    const handleSubmit = async () => {
        if (!holder) {
            form.setFieldErrors({ holder: 'Pilih peminjam terlebih dahulu.' })
            return
        }

        if (holder === 'free' && !holderName.trim()) {
            form.setFieldErrors({ borrower_name: 'Nama peminjam wajib diisi.' })
            return
        }

        if (dueAt && dueAt < todayIsoDate()) {
            form.setFieldErrors({ due_at: 'Jatuh tempo tidak boleh lebih awal dari hari ini.' })
            return
        }

        const employeeId = holder.startsWith('emp:') ? Number(holder.slice(4)) : null

        const success = await form.submit(async () => {
            await onSubmit({
                asset_id: Number(assetId),
                employee_id: employeeId,
                borrower_name: holder === 'free' ? holderName.trim() || null : null,
                due_at: dueAt || null,
                condition_out: condition || null,
                purpose: purpose.trim() || null,
            })
        })

        if (success) onOpenChange(false)
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[520px]" data-testid="loan-create-dialog">
                <DialogHeader>
                    <DialogTitle>Catat peminjaman aset</DialogTitle>
                    <DialogDescription>
                        Lokasi aset tidak berubah; peminjaman hanya menandai pemegang sementaranya.
                    </DialogDescription>
                </DialogHeader>

                <form noValidate
                    id="loan-create-form"
                    data-testid="loan-create-form"
                    className="space-y-4"
                    onSubmit={(event) => {
                        event.preventDefault()
                        void handleSubmit()
                    }}
                >
                    {form.formError ? (
                        <FormAlert testId="loan-create-error">{form.formError}</FormAlert>
                    ) : null}

                    <SelectInput
                        id="loan-asset"
                        label="Aset"
                        value={assetId}
                        onChange={setAssetId}
                        options={assetOptions}
                        placeholder={
                            optionsLoading ? 'Memuat aset...' : 'Pilih aset yang tersedia'
                        }
                        hint="Hanya aset berstatus tersedia yang dapat dipinjamkan."
                        error={form.fieldErrors.asset_id}
                        disabled={form.isSubmitting || optionsLoading}
                        required
                        testId="loan-asset"
                    />

                    <HolderSelect
                        idPrefix="loan"
                        employeeLabel="Peminjam"
                        nameLabel="Nama peminjam"
                        nameFieldKey="borrower_name"
                        holder={holder}
                        onHolderChange={setHolder}
                        holderName={holderName}
                        onHolderNameChange={setHolderName}
                        employees={employees}
                        errors={form.fieldErrors}
                        disabled={form.isSubmitting || optionsLoading}
                    />

                    <DateInput
                        id="loan-due-at"
                        label="Jatuh tempo"
                        value={dueAt}
                        onChange={setDueAt}
                        hint="Kosongkan bila belum ditentukan."
                        error={form.fieldErrors.due_at}
                        disabled={form.isSubmitting}
                        testId="loan-due-at"
                    />

                    <SelectInput
                        id="loan-condition"
                        label="Kondisi saat dipinjam"
                        value={condition}
                        onChange={setCondition}
                        options={CONDITION_OPTIONS}
                        error={form.fieldErrors.condition_out}
                        disabled={form.isSubmitting}
                        testId="loan-condition"
                    />

                    <TextInput
                        id="loan-purpose"
                        label="Keperluan"
                        value={purpose}
                        onChange={setPurpose}
                        placeholder="Contoh: dinas luar kota"
                        error={form.fieldErrors.purpose}
                        disabled={form.isSubmitting}
                        testId="loan-purpose"
                    />
                </form>

                <DialogFooter>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        disabled={form.isSubmitting}
                    >
                        Batal
                    </Button>
                    <Button
                        type="submit"
                        form="loan-create-form"
                        disabled={form.isSubmitting}
                        data-testid="loan-create-submit"
                    >
                        {form.isSubmitting ? 'Menyimpan...' : 'Catat peminjaman'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
