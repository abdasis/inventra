import { SelectInput } from '@/components/form/select-input'
import { TextInput } from '@/components/form/text-input'
import { TextareaInput } from '@/components/form/textarea-input'
import { Button } from '@/components/ui/button'
import {
    ITEM_TYPE_OPTIONS,
    emptyOrNull,
    type ItemType,
    type MasterItem,
    type SelectOption,
} from '@/pages/master/master-types'
import { useMasterForm } from '@/pages/master/use-master-form'
import { FormAlert } from '@/pages/shared/form-alert'

export type ItemFormValues = {
    code: string
    name: string
    brand: string
    model: string
    category_id: string
    unit_id: string
    item_type: ItemType
    minimum_stock: string
    specification: string
    description: string
}

export const EMPTY_ITEM_FORM: ItemFormValues = {
    code: '',
    name: '',
    brand: '',
    model: '',
    category_id: '',
    unit_id: '',
    item_type: 'asset',
    minimum_stock: '0',
    specification: '',
    description: '',
}

export function toItemFormValues(item: MasterItem): ItemFormValues {
    return {
        code: item.code,
        name: item.name,
        brand: item.brand ?? '',
        model: item.model ?? '',
        category_id: String(item.category_id),
        unit_id: String(item.unit_id),
        item_type: item.item_type,
        minimum_stock: String(item.minimum_stock),
        specification: item.specification ?? '',
        description: item.description ?? '',
    }
}

function validateItem(values: ItemFormValues) {
    const errors: Record<string, string> = {}

    if (!values.code.trim()) errors.code = 'Kode barang wajib diisi.'
    else if (values.code.trim().length > 32) errors.code = 'Kode barang maksimal 32 karakter.'

    if (!values.name.trim()) errors.name = 'Nama barang wajib diisi.'
    else if (values.name.trim().length > 160) errors.name = 'Nama barang maksimal 160 karakter.'

    if (values.brand.trim().length > 128) errors.brand = 'Merek maksimal 128 karakter.'
    if (values.model.trim().length > 128) errors.model = 'Model maksimal 128 karakter.'

    if (!values.category_id) errors.category_id = 'Kategori wajib diisi.'
    if (!values.unit_id) errors.unit_id = 'Satuan wajib diisi.'

    const stock = values.minimum_stock.trim()
    if (stock !== '' && (Number.isNaN(Number(stock)) || Number(stock) < 0)) {
        errors.minimum_stock = 'Stok minimum harus berupa angka 0 atau lebih.'
    }

    return errors
}

export function toItemPayload(values: ItemFormValues) {
    const stock = values.minimum_stock.trim()

    return {
        code: values.code.trim(),
        name: values.name.trim(),
        brand: emptyOrNull(values.brand),
        model: emptyOrNull(values.model),
        specification: emptyOrNull(values.specification),
        category_id: Number(values.category_id),
        unit_id: Number(values.unit_id),
        item_type: values.item_type,
        minimum_stock: stock === '' ? 0 : Number(stock),
        description: emptyOrNull(values.description),
    }
}

type ItemFormProps = {
    initialValues: ItemFormValues
    categoryOptions: SelectOption[]
    unitOptions: SelectOption[]
    submitLabel: string
    onSubmit: (values: ItemFormValues) => Promise<void>
    onCancel: () => void
}

export function ItemForm({
    initialValues,
    categoryOptions,
    unitOptions,
    submitLabel,
    onSubmit,
    onCancel,
}: ItemFormProps) {
    const { values, setValues, errors, formError, isSubmitting, clearFieldError, handleSubmit } =
        useMasterForm<ItemFormValues>(initialValues, validateItem, onSubmit)

    return (
        <form noValidate
            className="space-y-6"
            data-testid="item-form"
            onSubmit={(event) => {
                event.preventDefault()
                void handleSubmit()
            }}
        >
            <div className="grid gap-4 md:grid-cols-2">
                <TextInput
                    id="item-code"
                    label="Kode barang"
                    value={values.code}
                    onChange={(value) => {
                        setValues((previous) => ({ ...previous, code: value }))
                        clearFieldError('code')
                    }}
                    placeholder="ITM-IT-001"
                    error={errors.code}
                    disabled={isSubmitting}
                    maxLength={32}
                    required
                    testId="item-code-input"
                />
                <TextInput
                    id="item-name"
                    label="Nama barang"
                    value={values.name}
                    onChange={(value) => {
                        setValues((previous) => ({ ...previous, name: value }))
                        clearFieldError('name')
                    }}
                    placeholder="Laptop Standar"
                    error={errors.name}
                    disabled={isSubmitting}
                    maxLength={160}
                    required
                    testId="item-name-input"
                />
                <TextInput
                    id="item-brand"
                    label="Merek"
                    value={values.brand}
                    onChange={(value) => {
                        setValues((previous) => ({ ...previous, brand: value }))
                        clearFieldError('brand')
                    }}
                    placeholder="Lenovo"
                    error={errors.brand}
                    disabled={isSubmitting}
                    maxLength={128}
                    testId="item-brand-input"
                />
                <TextInput
                    id="item-model"
                    label="Model"
                    value={values.model}
                    onChange={(value) => {
                        setValues((previous) => ({ ...previous, model: value }))
                        clearFieldError('model')
                    }}
                    placeholder="ThinkPad E14"
                    error={errors.model}
                    disabled={isSubmitting}
                    maxLength={128}
                    testId="item-model-input"
                />
                <SelectInput
                    id="item-category"
                    label="Kategori"
                    value={values.category_id}
                    onChange={(value) => {
                        setValues((previous) => ({ ...previous, category_id: value }))
                        clearFieldError('category_id')
                    }}
                    options={categoryOptions}
                    placeholder="Pilih kategori"
                    error={errors.category_id}
                    disabled={isSubmitting}
                    required
                    testId="item-category-input"
                />
                <SelectInput
                    id="item-unit"
                    label="Satuan"
                    value={values.unit_id}
                    onChange={(value) => {
                        setValues((previous) => ({ ...previous, unit_id: value }))
                        clearFieldError('unit_id')
                    }}
                    options={unitOptions}
                    placeholder="Pilih satuan"
                    error={errors.unit_id}
                    disabled={isSubmitting}
                    required
                    testId="item-unit-input"
                />
                <SelectInput
                    id="item-type"
                    label="Jenis barang"
                    value={values.item_type}
                    onChange={(value) => {
                        setValues((previous) => ({
                            ...previous,
                            item_type: value === 'consumable' ? 'consumable' : 'asset',
                        }))
                        clearFieldError('item_type')
                    }}
                    options={ITEM_TYPE_OPTIONS}
                    error={errors.item_type}
                    disabled={isSubmitting}
                    hint="Aset dicatat per unit, barang habis pakai dihitung stoknya."
                    testId="item-type-input"
                />
                <TextInput
                    id="item-minimum-stock"
                    label="Stok minimum"
                    inputMode="numeric"
                    value={values.minimum_stock}
                    onChange={(value) => {
                        setValues((previous) => ({ ...previous, minimum_stock: value }))
                        clearFieldError('minimum_stock')
                    }}
                    placeholder="0"
                    hint="Batas peringatan stok rendah untuk barang habis pakai."
                    error={errors.minimum_stock}
                    disabled={isSubmitting}
                    testId="item-minimum-stock-input"
                />
                <TextareaInput
                    id="item-specification"
                    label="Spesifikasi"
                    value={values.specification}
                    onChange={(value) =>
                        setValues((previous) => ({ ...previous, specification: value }))
                    }
                    placeholder="Core i5, RAM 16 GB, SSD 512 GB"
                    rows={2}
                    disabled={isSubmitting}
                    className="md:col-span-2"
                    testId="item-specification-input"
                />
                <TextareaInput
                    id="item-description"
                    label="Deskripsi"
                    value={values.description}
                    onChange={(value) =>
                        setValues((previous) => ({ ...previous, description: value }))
                    }
                    placeholder="Keterangan tambahan barang"
                    rows={2}
                    disabled={isSubmitting}
                    className="md:col-span-2"
                    testId="item-description-input"
                />
            </div>

            {formError ? <FormAlert testId="item-form-error">{formError}</FormAlert> : null}

            <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
                <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
                    Batal
                </Button>
                <Button type="submit" disabled={isSubmitting} data-testid="item-submit">
                    {isSubmitting ? 'Menyimpan...' : submitLabel}
                </Button>
            </div>
        </form>
    )
}
