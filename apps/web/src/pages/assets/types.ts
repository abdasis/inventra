import { MOVEMENT_TYPE_LABELS } from '@/lib/format'
import type {
    AcquisitionSource,
    Asset,
    AssetCondition,
    AssetMovement,
    AssetStatus,
    Category,
    Employee,
    Item,
    Location,
} from '@/types/domain'

export type AssetMovementEntry = AssetMovement & { movement_label?: string | null }

export type AssetDetail = Asset & { movements: AssetMovementEntry[] }

export type AssetOptions = {
    categories: Category[]
    locations: Location[]
    items: Item[]
    employees: Employee[]
}

export type AssetFormMode = 'create' | 'edit'

export type AssetFormValues = {
    item_id: string
    name: string
    category_id: string
    location_id: string
    serial_number: string
    purchase_date: string
    purchase_cost: number | null
    acquisition_source: AcquisitionSource
    purchase_reference: string
    warranty_expiry: string
    condition_level: AssetCondition
    photo_path: string
    document_path: string
    notes: string
    quantity: string
    status: AssetStatus
}

export type AssetPayload = {
    item_id: number | null
    name: string
    category_id: number | null
    location_id: number | null
    serial_number: string | null
    purchase_date: string | null
    purchase_cost: number
    acquisition_source: AcquisitionSource
    purchase_reference: string | null
    warranty_expiry: string | null
    condition_level: AssetCondition
    photo_path: string | null
    document_path: string | null
    notes: string | null
    quantity?: number
    status?: AssetStatus
}

export const EMPTY_ASSET_FORM: AssetFormValues = {
    item_id: '',
    name: '',
    category_id: '',
    location_id: '',
    serial_number: '',
    purchase_date: '',
    purchase_cost: null,
    acquisition_source: 'purchase',
    purchase_reference: '',
    warranty_expiry: '',
    condition_level: 'good',
    photo_path: '',
    document_path: '',
    notes: '',
    quantity: '1',
    status: 'available',
}

export function assetFormValues(asset: Asset): AssetFormValues {
    return {
        item_id: asset.item_id ? String(asset.item_id) : '',
        name: asset.name,
        category_id: String(asset.category_id),
        location_id: String(asset.location_id),
        serial_number: asset.serial_number ?? '',
        purchase_date: asset.purchase_date ?? '',
        purchase_cost: asset.purchase_cost > 0 ? Math.trunc(asset.purchase_cost) : null,
        acquisition_source: asset.acquisition_source,
        purchase_reference: asset.purchase_reference ?? '',
        warranty_expiry: asset.warranty_expiry ?? '',
        condition_level: asset.condition_level,
        photo_path: asset.photo_path ?? '',
        document_path: asset.document_path ?? '',
        notes: asset.notes ?? '',
        quantity: '1',
        status: asset.status,
    }
}

function optionalText(value: string): string | null {
    const text = value.trim()

    return text === '' ? null : text
}

function optionalId(value: string): number | null {
    if (value === '') return null
    const parsed = Number(value)

    return Number.isInteger(parsed) && parsed > 0 ? parsed : null
}

/** Teks kosong dikirim null, relasi angka/null, dan nominal uang selalu angka bulat. */
export function toAssetPayload(values: AssetFormValues, mode: AssetFormMode): AssetPayload {
    const payload: AssetPayload = {
        item_id: optionalId(values.item_id),
        name: values.name.trim(),
        category_id: optionalId(values.category_id),
        location_id: optionalId(values.location_id),
        serial_number: optionalText(values.serial_number),
        purchase_date: optionalText(values.purchase_date),
        purchase_cost: Math.trunc(values.purchase_cost ?? 0),
        acquisition_source: values.acquisition_source,
        purchase_reference: optionalText(values.purchase_reference),
        warranty_expiry: optionalText(values.warranty_expiry),
        condition_level: values.condition_level,
        photo_path: optionalText(values.photo_path),
        document_path: optionalText(values.document_path),
        notes: optionalText(values.notes),
    }

    if (mode === 'create') {
        payload.quantity = Math.trunc(Number(values.quantity) || 1)
    } else {
        payload.status = values.status
    }

    return payload
}

export function validateAssetForm(
    values: AssetFormValues,
    mode: AssetFormMode
): Record<string, string> {
    const errors: Record<string, string> = {}

    if (!values.name.trim()) errors.name = 'Nama aset wajib diisi.'
    // Barang membawa kategorinya sendiri di server, jadi cukup salah satu.
    if (!optionalId(values.category_id) && !optionalId(values.item_id)) {
        errors.category_id = 'Pilih kategori aset.'
    }
    if (!optionalId(values.location_id)) {
        errors.location_id = 'Pilih lokasi penyimpanan aset.'
    }

    if (
        values.purchase_date &&
        values.warranty_expiry &&
        values.warranty_expiry < values.purchase_date
    ) {
        errors.warranty_expiry = 'Masa garansi tidak boleh lebih awal dari tanggal perolehan.'
    }

    if (mode === 'create') {
        const quantity = Number(values.quantity)

        if (!Number.isInteger(quantity) || quantity < 1 || quantity > 50) {
            errors.quantity = 'Jumlah unit harus antara 1 dan 50.'
        }
    }

    return errors
}

/** Hanya tautan http(s) atau path absolut yang aman dirender sebagai tautan. */
export function safeAssetLink(value: string | null | undefined): string | null {
    if (!value) return null

    return /^https?:\/\//i.test(value) || value.startsWith('/') ? value : null
}

export function assetMovementLabel(movement: AssetMovementEntry): string {
    return (
        movement.movement_label ??
        movement.movement_type_label ??
        MOVEMENT_TYPE_LABELS[movement.movement_type] ??
        movement.movement_type
    )
}
