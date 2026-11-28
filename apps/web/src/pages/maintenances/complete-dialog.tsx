import { useEffect, useState } from 'react'

import { CurrencyInput } from '@/components/form/currency-input'
import { DateInput } from '@/components/form/date-input'
import { TextareaInput } from '@/components/form/textarea-input'
import { Button } from '@/components/ui/button'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { FormAlert } from '@/pages/shared/form-alert'
import { useFocusFirstError, useOperationForm } from '@/pages/operations/use-operation-form'
import type { Maintenance } from '@/types/domain'

export type MaintenanceCompletePayload = {
    work_result: string
    cost: number | null
    next_schedule: string | null
    notes: string | null
}

type MaintenanceCompleteDialogProps = {
    row: Maintenance | null
    onOpenChange: (open: boolean) => void
    onSubmit: (payload: MaintenanceCompletePayload) => Promise<void>
}

export function MaintenanceCompleteDialog({
    row,
    onOpenChange,
    onSubmit,
}: MaintenanceCompleteDialogProps) {
    const form = useOperationForm()
    const [workResult, setWorkResult] = useState('')
    const [cost, setCost] = useState<number | null>(null)
    const [nextSchedule, setNextSchedule] = useState('')
    const [notes, setNotes] = useState('')

    const open = row !== null

    useEffect(() => {
        if (!row) return
        setWorkResult('')
        setCost(row.cost)
        setNextSchedule(row.next_schedule ?? '')
        setNotes(row.notes ?? '')
        form.reset()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [row])

    useFocusFirstError(form.fieldErrors, [
        { field: 'work_result', id: 'maintenance-complete-result' },
        { field: 'cost', id: 'maintenance-complete-cost' },
        { field: 'next_schedule', id: 'maintenance-complete-next' },
    ])

    const handleSubmit = async () => {
        const success = await form.submit(async () => {
            await onSubmit({
                work_result: workResult.trim(),
                cost,
                next_schedule: nextSchedule || null,
                notes: notes.trim() || null,
            })
        })

        if (success) onOpenChange(false)
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent
                className="sm:max-w-[520px]"
                data-testid="maintenance-complete-dialog"
            >
                <DialogHeader>
                    <DialogTitle>Selesaikan pemeliharaan</DialogTitle>
                    <DialogDescription>
                        {row
                            ? `${row.asset_code} — ${row.asset_name}. Aset kembali berstatus tersedia setelah ditutup.`
                            : 'Tutup catatan pemeliharaan yang sedang dikerjakan.'}
                    </DialogDescription>
                </DialogHeader>

                <form noValidate
                    id="maintenance-complete-form"
                    data-testid="maintenance-complete-form"
                    className="space-y-4"
                    onSubmit={(event) => {
                        event.preventDefault()
                        void handleSubmit()
                    }}
                >
                    {form.formError ? (
                        <FormAlert testId="maintenance-complete-error">{form.formError}</FormAlert>
                    ) : null}

                    <TextareaInput
                        id="maintenance-complete-result"
                        label="Hasil pekerjaan"
                        value={workResult}
                        onChange={setWorkResult}
                        placeholder="Contoh: modul daya diganti dan diuji 30 menit."
                        rows={3}
                        error={form.fieldErrors.work_result}
                        disabled={form.isSubmitting}
                        required
                        testId="maintenance-complete-result"
                    />

                    <CurrencyInput
                        id="maintenance-complete-cost"
                        label="Biaya akhir"
                        value={cost}
                        onChange={setCost}
                        error={form.fieldErrors.cost}
                        disabled={form.isSubmitting}
                        testId="maintenance-complete-cost"
                    />

                    <DateInput
                        id="maintenance-complete-next"
                        label="Jadwal pemeliharaan berikutnya"
                        value={nextSchedule}
                        onChange={setNextSchedule}
                        hint="Opsional."
                        error={form.fieldErrors.next_schedule}
                        disabled={form.isSubmitting}
                        testId="maintenance-complete-next"
                    />

                    <TextareaInput
                        id="maintenance-complete-notes"
                        label="Catatan"
                        value={notes}
                        onChange={setNotes}
                        rows={2}
                        error={form.fieldErrors.notes}
                        disabled={form.isSubmitting}
                        testId="maintenance-complete-notes"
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
                        form="maintenance-complete-form"
                        disabled={form.isSubmitting}
                        data-testid="maintenance-complete-submit"
                    >
                        {form.isSubmitting ? 'Menyimpan...' : 'Selesaikan'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
