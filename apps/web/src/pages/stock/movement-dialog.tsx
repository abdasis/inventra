import { useEffect, useRef, useState } from 'react'

import { SelectInput } from '@/components/form/select-input'
import { TextInput } from '@/components/form/text-input'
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
import { api, ApiError } from '@/lib/api'
import { formatNumber } from '@/lib/format'
import { FormAlert } from '@/pages/shared/form-alert'
import { MOVEMENT_TYPE_OPTIONS, type RecipientOption } from '@/pages/stock/types'
import type { Item, StockBalance } from '@/types/domain'

type MovementDialogProps = {
    open: boolean
    onOpenChange: (open: boolean) => void
    items: Item[]
    recipients: RecipientOption[]
    balances: StockBalance[]
    presetItemId: number | null
    onSaved: (message: string) => void
}

type FormValues = {
    item_id: string
    movement_type: string
    quantity: string
    recipient: string
    notes: string
}

type FormErrors = Record<string, string>

const EMPTY_VALUES: FormValues = {
    item_id: '',
    movement_type: 'in',
    quantity: '',
    recipient: '',
    notes: '',
}

export function MovementDialog({
    open,
    onOpenChange,
    items,
    recipients,
    balances,
    presetItemId,
    onSaved,
}: MovementDialogProps) {
    const [values, setValues] = useState<FormValues>(EMPTY_VALUES)
    const [errors, setErrors] = useState<FormErrors>({})
    const [formError, setFormError] = useState<string | null>(null)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [isConfirming, setIsConfirming] = useState(false)
    const submitLock = useRef(false)

    useEffect(() => {
        if (!open) return

        setValues({
            ...EMPTY_VALUES,
            item_id: presetItemId !== null ? String(presetItemId) : '',
        })
        setErrors({})
        setFormError(null)
        setIsSubmitting(false)
        setIsConfirming(false)
    }, [open, presetItemId])

    const isAdjustment = values.movement_type === 'adjustment'

    const update = (field: keyof FormValues, value: string) => {
        setValues((current) => ({
            ...current,
            [field]: value,
            ...(field === 'movement_type' && value === 'adjustment' ? { recipient: '' } : {}),
        }))
        setErrors((current) => {
            if (!current[field]) return current
            const next = { ...current }
            delete next[field]
            if (field === 'movement_type') delete next.notes
            return next
        })
    }

    const validate = (): FormErrors => {
        const next: FormErrors = {}

        if (values.item_id === '') next.item_id = 'Pilih barang terlebih dahulu.'

        const quantity = Number(values.quantity)
        if (!Number.isInteger(quantity) || quantity <= 0) {
            next.quantity = 'Jumlah harus bilangan bulat lebih dari 0.'
        }

        if (isAdjustment && values.notes.trim() === '') {
            next.notes = 'Alasan koreksi wajib diisi.'
        }

        return next
    }

    const submit = async () => {
        if (submitLock.current) return

        submitLock.current = true
        setIsSubmitting(true)
        setFormError(null)

        const payload: Record<string, unknown> = {
            item_id: Number(values.item_id),
            movement_type: values.movement_type,
            quantity: Number(values.quantity),
        }

        if (isAdjustment) {
            payload.reason = values.notes.trim()
        } else {
            payload.notes = values.notes.trim() || null

            if (values.recipient.startsWith('emp:')) {
                payload.employee_id = Number(values.recipient.slice(4))
            } else if (values.recipient.startsWith('dept:')) {
                payload.department = values.recipient.slice(5)
            }
        }

        try {
            await api.post('/stock/movements', payload)

            const message =
                values.movement_type === 'in'
                    ? 'Stok masuk berhasil dicatat.'
                    : values.movement_type === 'out'
                      ? 'Stok keluar berhasil dicatat.'
                      : 'Koreksi stok berhasil dicatat.'

            onSaved(message)
            onOpenChange(false)
        } catch (caught: unknown) {
            if (caught instanceof ApiError) {
                const mapped: FormErrors = {}

                for (const [key, message] of Object.entries(caught.fields ?? {})) {
                    if (key === 'employee_id' || key === 'department') mapped.recipient = message
                    else if (key === 'reason') mapped.notes = message
                    else mapped[key] = message
                }

                setErrors(mapped)
                setFormError(caught.message)
                setIsConfirming(false)
            } else {
                setFormError('Gagal mencatat pergerakan stok. Coba lagi ya.')
                setIsConfirming(false)
            }
        } finally {
            submitLock.current = false
            setIsSubmitting(false)
        }
    }

    const handleSubmit = () => {
        const next = validate()
        setErrors(next)
        setFormError(null)

        if (Object.keys(next).length > 0) return

        if (values.movement_type === 'in') {
            void submit()
            return
        }

        setIsConfirming(true)
    }

    const selectedItem = items.find((item) => String(item.id) === values.item_id)
    const selectedBalance = balances.find(
        (balance) => String(balance.item_id) === values.item_id
    )
    const itemName = selectedItem?.name ?? 'barang ini'
    const quantity = Number(values.quantity) || 0

    const confirmationText = isAdjustment
        ? `Saldo ${itemName} akan disesuaikan sebanyak ${formatNumber(quantity)} unit. Pastikan angka sudah sesuai hasil pemeriksaan fisik.`
        : selectedBalance
          ? `Stok ${itemName} akan berkurang ${formatNumber(quantity)} unit. Sisa saldo menjadi ${formatNumber(
                Math.max(selectedBalance.quantity - quantity, 0)
            )} unit.`
          : `Stok ${itemName} akan berkurang ${formatNumber(quantity)} unit.`

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[540px]" data-testid="movement-dialog">
                {isConfirming ? (
                    <>
                        <DialogHeader>
                            <DialogTitle>Catat pergerakan stok?</DialogTitle>
                            <DialogDescription>{confirmationText}</DialogDescription>
                        </DialogHeader>

                        {formError ? (
                            <FormAlert testId="movement-form-error">{formError}</FormAlert>
                        ) : null}

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setIsConfirming(false)}
                                disabled={isSubmitting}
                            >
                                Kembali
                            </Button>
                            <Button
                                type="button"
                                onClick={() => void submit()}
                                disabled={isSubmitting}
                                data-testid="movement-confirm"
                            >
                                {isSubmitting ? 'Menyimpan...' : 'Ya, catat'}
                            </Button>
                        </DialogFooter>
                    </>
                ) : (
                    <>
                        <DialogHeader>
                            <DialogTitle>Catat pergerakan stok</DialogTitle>
                            <DialogDescription>
                                Catat barang masuk, keluar, atau koreksi saldo barang habis pakai.
                            </DialogDescription>
                        </DialogHeader>

                        <form noValidate
                            id="stock-movement-form"
                            className="space-y-4"
                            data-testid="movement-form"
                            onSubmit={(event) => {
                                event.preventDefault()
                                handleSubmit()
                            }}
                        >
                            <div className="grid gap-4 sm:grid-cols-2">
                                <SelectInput
                                    id="movement-item"
                                    label="Barang"
                                    value={values.item_id}
                                    onChange={(value) => update('item_id', value)}
                                    options={items.map((item) => ({
                                        value: String(item.id),
                                        label: `${item.code} · ${item.name}`,
                                    }))}
                                    placeholder="Pilih barang"
                                    error={errors.item_id}
                                    disabled={isSubmitting}
                                    required
                                    testId="movement-item"
                                />
                                <SelectInput
                                    id="movement-type"
                                    label="Jenis pergerakan"
                                    value={values.movement_type}
                                    onChange={(value) => update('movement_type', value)}
                                    options={MOVEMENT_TYPE_OPTIONS}
                                    error={errors.movement_type}
                                    disabled={isSubmitting}
                                    required
                                    testId="movement-type"
                                />
                                <TextInput
                                    id="movement-quantity"
                                    label="Jumlah"
                                    value={values.quantity}
                                    onChange={(value) => update('quantity', value)}
                                    type="number"
                                    min={1}
                                    step={1}
                                    inputMode="numeric"
                                    error={errors.quantity}
                                    disabled={isSubmitting}
                                    required
                                    testId="movement-quantity"
                                />
                                <SelectInput
                                    id="movement-recipient"
                                    label="Penerima"
                                    value={values.recipient}
                                    onChange={(value) => update('recipient', value)}
                                    options={recipients}
                                    placeholder="Tanpa penerima tertentu"
                                    hint={
                                        isAdjustment
                                            ? 'Tidak dipakai untuk koreksi saldo.'
                                            : 'Opsional, untuk pengeluaran per departemen atau karyawan.'
                                    }
                                    error={errors.recipient}
                                    disabled={isSubmitting || isAdjustment}
                                    testId="movement-recipient"
                                />
                            </div>

                            <TextareaInput
                                id="movement-notes"
                                label={isAdjustment ? 'Alasan Koreksi' : 'Alasan / Catatan'}
                                value={values.notes}
                                onChange={(value) => update('notes', value)}
                                placeholder={
                                    isAdjustment
                                        ? 'Contoh: koreksi hasil stok opname'
                                        : 'Catatan pergerakan (opsional)'
                                }
                                hint={
                                    isAdjustment
                                        ? 'Wajib diisi: jelaskan alasan penyesuaian saldo.'
                                        : 'Opsional, isi bila ada keterangan penting.'
                                }
                                error={errors.notes}
                                rows={3}
                                disabled={isSubmitting}
                                required={isAdjustment}
                                testId="movement-notes"
                            />

                            {formError ? (
                                <FormAlert testId="movement-form-error">{formError}</FormAlert>
                            ) : null}
                        </form>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => onOpenChange(false)}
                                disabled={isSubmitting}
                            >
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                form="stock-movement-form"
                                disabled={isSubmitting}
                                data-testid="movement-submit"
                            >
                                {values.movement_type === 'in' ? 'Simpan' : 'Lanjutkan'}
                            </Button>
                        </DialogFooter>
                    </>
                )}
            </DialogContent>
        </Dialog>
    )
}
