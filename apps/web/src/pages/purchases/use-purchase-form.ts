import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { api, ApiError } from '@/lib/api'
import { todayIsoDate } from '@/lib/date'
import type { ApiEnvelope } from '@/types/api'
import type { Item, Supplier } from '@/types/domain'
import type {
    PurchaseDetail,
    PurchaseFormErrors,
    PurchaseFormRow,
    PurchaseFormValues,
} from '@/pages/purchases/types'

type HeaderField = 'purchase_number' | 'supplier_id' | 'purchase_date' | 'reference' | 'notes'

function createRow(): PurchaseFormRow {
    return {
        key: crypto.randomUUID(),
        item_id: '',
        quantity_ordered: '1',
        unit_price: null,
        notes: '',
    }
}

function initialValues(): PurchaseFormValues {
    return {
        purchase_number: '',
        supplier_id: '',
        purchase_date: todayIsoDate(),
        reference: '',
        notes: '',
        details: [createRow()],
    }
}

/** Baris tanpa barang diabaikan: tidak divalidasi, tidak dihitung, tidak dikirim. */
function activeRows(rows: PurchaseFormRow[]): PurchaseFormRow[] {
    return rows.filter((row) => row.item_id !== '')
}

function valuesFromDetail(detail: PurchaseDetail): PurchaseFormValues {
    const rows = detail.details.map((row) => ({
        key: crypto.randomUUID(),
        item_id: String(row.item_id),
        quantity_ordered: String(row.quantity_ordered),
        unit_price: row.unit_price,
        notes: row.notes ?? '',
    }))

    return {
        purchase_number: detail.purchase_number,
        supplier_id: detail.supplier_id ? String(detail.supplier_id) : '',
        purchase_date: detail.purchase_date,
        reference: detail.reference ?? '',
        notes: detail.notes ?? '',
        details: rows.length > 0 ? rows : [createRow()],
    }
}

export function usePurchaseForm(purchaseId: number | null) {
    const navigate = useNavigate()
    const isEditing = purchaseId !== null

    const [values, setValues] = useState<PurchaseFormValues>(initialValues)
    const [items, setItems] = useState<Item[]>([])
    const [suppliers, setSuppliers] = useState<Supplier[]>([])
    const [optionsLoading, setOptionsLoading] = useState(true)
    const [optionsError, setOptionsError] = useState<string | null>(null)
    const [optionsVersion, setOptionsVersion] = useState(0)

    const [detail, setDetail] = useState<PurchaseDetail | null>(null)
    const [detailLoading, setDetailLoading] = useState(isEditing)
    const [detailError, setDetailError] = useState<string | null>(null)
    const [detailVersion, setDetailVersion] = useState(0)
    const hydratedId = useRef<number | null>(null)

    const [errors, setErrors] = useState<PurchaseFormErrors>({})
    const [formError, setFormError] = useState<string | null>(null)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const submitLock = useRef(false)

    useEffect(() => {
        const controller = new AbortController()
        setOptionsLoading(true)
        setOptionsError(null)

        Promise.all([
            api.get<ApiEnvelope<Item[]>>('/items', controller.signal),
            api.get<ApiEnvelope<Supplier[]>>('/suppliers', controller.signal),
        ])
            .then(([itemsResponse, suppliersResponse]) => {
                if (controller.signal.aborted) return
                setItems(itemsResponse.data)
                setSuppliers(suppliersResponse.data)
                setOptionsLoading(false)
            })
            .catch((caught: unknown) => {
                if (controller.signal.aborted) return

                setOptionsError(
                    caught instanceof ApiError
                        ? caught.message
                        : 'Gagal memuat pilihan barang dan supplier. Coba lagi ya.'
                )
                setOptionsLoading(false)
            })

        return () => controller.abort()
    }, [optionsVersion])

    useEffect(() => {
        if (purchaseId === null) {
            setDetail(null)
            setDetailLoading(false)
            return
        }

        const controller = new AbortController()
        setDetailLoading(true)
        setDetailError(null)

        api.get<ApiEnvelope<PurchaseDetail>>(`/purchases/${purchaseId}`, controller.signal)
            .then((response) => {
                if (controller.signal.aborted) return

                // Prefill hanya sekali per pembelian agar isian pengguna tidak tertimpa.
                if (hydratedId.current !== response.data.id) {
                    hydratedId.current = response.data.id
                    setValues(valuesFromDetail(response.data))
                }

                setDetail(response.data)
                setDetailLoading(false)
            })
            .catch((caught: unknown) => {
                if (controller.signal.aborted) return

                setDetail(null)
                setDetailError(
                    caught instanceof ApiError
                        ? caught.message
                        : 'Gagal memuat data pembelian. Coba lagi ya.'
                )
                setDetailLoading(false)
            })

        return () => controller.abort()
    }, [purchaseId, detailVersion])

    const updateHeader = useCallback((field: HeaderField, value: string) => {
        setValues((current) => ({ ...current, [field]: value }))
        setErrors((current) => {
            if (!current[field]) return current
            const next = { ...current }
            delete next[field]
            return next
        })
    }, [])

    const updateRow = useCallback((key: string, patch: Partial<Omit<PurchaseFormRow, 'key'>>) => {
        setValues((current) => ({
            ...current,
            details: current.details.map((row) => (row.key === key ? { ...row, ...patch } : row)),
        }))
        setErrors((current) => {
            const prefix = `rows.${key}.`
            const keys = Object.keys(current).filter((entry) => entry.startsWith(prefix))
            if (keys.length === 0) return current
            const next = { ...current }
            for (const entry of keys) delete next[entry]
            return next
        })
    }, [])

    const addRow = useCallback(() => {
        setValues((current) => ({ ...current, details: [...current.details, createRow()] }))
        setErrors((current) => {
            if (!current.details) return current
            const next = { ...current }
            delete next.details
            return next
        })
    }, [])

    const removeRow = useCallback((key: string) => {
        setValues((current) =>
            current.details.length <= 1
                ? current
                : { ...current, details: current.details.filter((row) => row.key !== key) }
        )
    }, [])

    const total = useMemo(
        () =>
            activeRows(values.details).reduce(
                (sum, row) =>
                    sum + Number(row.quantity_ordered || 0) * (row.unit_price ?? 0),
                0
            ),
        [values.details]
    )

    const submit = useCallback(async () => {
        if (submitLock.current) return

        const rows = activeRows(values.details)
        const nextErrors: PurchaseFormErrors = {}

        if (values.purchase_date === '') {
            nextErrors.purchase_date = 'Tanggal pembelian wajib diisi.'
        }

        if (rows.length === 0) {
            nextErrors.details = 'Pembelian harus memiliki minimal satu baris barang.'
        }

        for (const row of rows) {
            const quantity = Number(row.quantity_ordered)
            if (!Number.isInteger(quantity) || quantity < 1) {
                nextErrors[`rows.${row.key}.quantity_ordered`] =
                    'Jumlah dipesan harus bilangan bulat minimal 1.'
            }

            if (row.unit_price !== null && row.unit_price < 0) {
                nextErrors[`rows.${row.key}.unit_price`] = 'Harga satuan tidak boleh negatif.'
            }
        }

        setErrors(nextErrors)
        setFormError(null)
        if (Object.keys(nextErrors).length > 0) return

        submitLock.current = true
        setIsSubmitting(true)

        const payload = {
            purchase_number: values.purchase_number.trim(),
            supplier_id: values.supplier_id === '' ? null : Number(values.supplier_id),
            purchase_date: values.purchase_date,
            reference: values.reference.trim() || null,
            notes: values.notes.trim() || null,
            details: rows.map((row) => ({
                item_id: Number(row.item_id),
                quantity_ordered: Number(row.quantity_ordered),
                unit_price: row.unit_price ?? 0,
                notes: row.notes.trim() || null,
            })),
        }

        try {
            const response = isEditing
                ? await api.put<ApiEnvelope<PurchaseDetail>>(
                      `/purchases/${purchaseId}`,
                      payload
                  )
                : await api.post<ApiEnvelope<PurchaseDetail>>('/purchases', payload)

            navigate(`/purchases/${response.data.id}`, {
                state: {
                    flash: isEditing
                        ? 'Perubahan pembelian berhasil disimpan.'
                        : 'Pembelian berhasil dicatat.',
                },
            })
        } catch (caught: unknown) {
            if (caught instanceof ApiError) {
                const mapped: PurchaseFormErrors = {}
                const rowKeys = rows.map((row) => row.key)

                for (const [key, message] of Object.entries(caught.fields ?? {})) {
                    const match = /^details\.(\d+)\.(\w+)$/.exec(key)
                    const rowKey = match ? rowKeys[Number(match[1])] : undefined

                    if (match && rowKey) {
                        mapped[`rows.${rowKey}.${match[2]}`] = message
                    } else {
                        mapped[key] = message
                    }
                }

                setErrors(mapped)
                setFormError(caught.message)
            } else {
                setFormError('Gagal menyimpan pembelian. Coba lagi ya.')
            }
        } finally {
            submitLock.current = false
            setIsSubmitting(false)
        }
    }, [isEditing, navigate, purchaseId, values])

    const reload = useCallback(() => {
        setOptionsVersion((current) => current + 1)
        setDetailVersion((current) => current + 1)
    }, [])

    return {
        values,
        items,
        suppliers,
        errors,
        formError,
        isSubmitting,
        total,
        isEditing,
        isLoading: optionsLoading || (isEditing && detailLoading),
        loadError: optionsError ?? detailError,
        isDraft: !isEditing || detail?.status === 'draft',
        purchaseId,
        updateHeader,
        updateRow,
        addRow,
        removeRow,
        submit,
        reload,
    }
}

export type PurchaseFormState = ReturnType<typeof usePurchaseForm>
