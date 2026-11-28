export type SelectOption = {
    value: string
    label: string
}

export type MasterCategory = {
    id: number
    code: string
    name: string
    description: string | null
    parent_id: number | null
    parent_name?: string | null
    created_at: string
}

export type MasterUnit = {
    id: number
    code: string
    name: string
    description: string | null
    created_at: string
}

export type MasterLocation = {
    id: number
    code: string
    name: string
    building: string | null
    floor: string | null
    created_at: string
}

export type ItemType = 'asset' | 'consumable'

export type MasterItem = {
    id: number
    code: string
    name: string
    brand: string | null
    model: string | null
    specification: string | null
    category_id: number
    category_name: string | null
    unit_id: number
    unit_name: string | null
    item_type: ItemType
    item_type_label: string
    minimum_stock: number
    description: string | null
}

export type MasterEmployee = {
    id: number
    employee_number: string
    name: string
    department: string | null
    position: string | null
    email: string | null
    phone: string | null
    is_active: boolean | number
    created_at: string
    updated_at: string
}

export type MasterSupplier = {
    id: number
    code: string
    name: string
    contact_person: string | null
    phone: string | null
    email: string | null
    address: string | null
    is_active: boolean | number
    created_at: string
    updated_at: string
}

export type DeleteTarget = {
    id: number
    label: string
}

export const ITEM_TYPE_OPTIONS: SelectOption[] = [
    { value: 'asset', label: 'Aset' },
    { value: 'consumable', label: 'Barang Habis Pakai' },
]

export function toSelectOptions<T extends { id: number; name: string }>(rows: T[]): SelectOption[] {
    return rows.map((row) => ({ value: String(row.id), label: row.name }))
}

export function emptyOrNull(value: string): string | null {
    const text = value.trim()
    return text === '' ? null : text
}
