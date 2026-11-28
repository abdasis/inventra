import type { Purchase, PurchaseItem } from '@/types/domain'

/** Respons detail memakai key `details`, bukan `items` seperti tipe domain. */
export type PurchaseDetail = Purchase & { details: PurchaseItem[] }

export type PurchaseFormRow = {
    key: string
    item_id: string
    quantity_ordered: string
    unit_price: number | null
    notes: string
}

export type PurchaseFormValues = {
    purchase_number: string
    supplier_id: string
    purchase_date: string
    reference: string
    notes: string
    details: PurchaseFormRow[]
}

export type PurchaseFormErrors = Record<string, string>

export type ReceiveLine = {
    id: number
    item_name: string
    item_code: string
    outstanding: number
    received: string
    rejected: string
}

export const ITEM_TYPE_LABELS: Record<string, string> = {
    asset: 'Aset',
    consumable: 'Habis Pakai',
}
