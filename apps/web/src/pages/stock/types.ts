export type RecipientOption = {
    value: string
    label: string
}

export type StockMovementFormValues = {
    item_id: string
    movement_type: string
    quantity: string
    recipient: string
    notes: string
}

export const MOVEMENT_TYPE_OPTIONS = [
    { value: 'in', label: 'Stok masuk' },
    { value: 'out', label: 'Stok keluar' },
    { value: 'adjustment', label: 'Koreksi stok' },
]
