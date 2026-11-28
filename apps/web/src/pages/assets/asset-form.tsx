import { useMemo } from 'react'

import { CurrencyInput } from '@/components/form/currency-input'
import { DateInput } from '@/components/form/date-input'
import { SelectInput } from '@/components/form/select-input'
import { TextInput } from '@/components/form/text-input'
import { TextareaInput } from '@/components/form/textarea-input'
import { Button } from '@/components/ui/button'
import { ASSET_CONDITION_LABELS, ASSET_STATUS_LABELS } from '@/lib/format'
import { FormAlert, SuccessAlert } from '@/pages/shared/form-alert'
import { useAssetForm } from '@/pages/assets/use-asset-form'
import type {
    AssetFormMode,
    AssetOptions,
} from '@/pages/assets/types'
import type { AcquisitionSource, Asset, AssetCondition, AssetStatus } from '@/types/domain'

const ACQUISITION_SOURCE_OPTIONS: { value: AcquisitionSource; label: string }[] = [
    { value: 'purchase', label: 'Pembelian' },
    { value: 'grant', label: 'Hibah' },
    { value: 'transfer', label: 'Mutasi masuk' },
    { value: 'other', label: 'Lainnya' },
]

const CONDITION_OPTIONS: { value: AssetCondition; label: string }[] = [
    { value: 'new', label: ASSET_CONDITION_LABELS.new },
    { value: 'good', label: ASSET_CONDITION_LABELS.good },
    { value: 'fair', label: ASSET_CONDITION_LABELS.fair },
    { value: 'damaged', label: ASSET_CONDITION_LABELS.damaged },
]

const STATUS_ORDER: AssetStatus[] = ['available', 'in_use', 'maintenance', 'disposed']

function SectionTitle({ title, description }: { title: string; description: string }) {
    return (
        <div className="space-y-1 sm:col-span-2">
            <h2 className="text-base leading-6 font-semibold tracking-[-0.16px]">{title}</h2>
            <p className="text-[13px] leading-[19.5px] text-muted-foreground">{description}</p>
        </div>
    )
}

type AssetFormProps = {
    mode: AssetFormMode
    options: AssetOptions
    asset?: Asset | null
    onSuccess: (asset: Asset) => void
    onCancel: () => void
}

export function AssetForm({ mode, options, asset, onSuccess, onCancel }: AssetFormProps) {
    const { values, errors, formError, successMessage, isSubmitting, updateValues, submit } =
        useAssetForm({ mode, asset, onSuccess })

    const itemOptions = useMemo(
        () =>
            options.items.map((item) => ({
                value: String(item.id),
                label: `${item.code} — ${item.name}`,
            })),
        [options.items]
    )

    const categoryOptions = useMemo(
        () =>
            options.categories.map((category) => ({
                value: String(category.id),
                label: category.name,
            })),
        [options.categories]
    )

    const locationOptions = useMemo(
        () =>
            options.locations.map((location) => ({
                value: String(location.id),
                label: location.building
                    ? `${location.name} — ${location.building}`
                    : location.name,
            })),
        [options.locations]
    )

    const statusOptions = useMemo(() => {
        const statuses = values.status === 'on_loan' ? [...STATUS_ORDER, 'on_loan'] : STATUS_ORDER

        return statuses.map((status) => ({
            value: status,
            label: ASSET_STATUS_LABELS[status] ?? status,
        }))
    }, [values.status])

    const handleItemChange = (value: string) => {
        const item = options.items.find((candidate) => String(candidate.id) === value)

        updateValues({
            item_id: value,
            ...(item ? { category_id: String(item.category_id) } : {}),
            ...(item && values.name.trim() === '' ? { name: item.name } : {}),
        })
    }

    return (
        <form noValidate
            data-testid="asset-form"
            className="space-y-5"
            onSubmit={(event) => {
                event.preventDefault()
                void submit()
            }}
        >
            {formError ? <FormAlert testId="asset-form-error">{formError}</FormAlert> : null}
            {successMessage ? (
                <SuccessAlert testId="asset-form-success">{successMessage}</SuccessAlert>
            ) : null}

            <div className="grid gap-4 sm:grid-cols-2">
                <SectionTitle
                    title="Identitas aset"
                    description="Tautkan ke barang master agar kategori dan nama terisi otomatis."
                />

                <SelectInput
                    id="asset-item_id"
                    label="Barang master"
                    hint="Opsional. Memilih barang menyalin kategorinya."
                    value={values.item_id}
                    onChange={handleItemChange}
                    options={itemOptions}
                    placeholder="Tanpa barang master"
                    disabled={isSubmitting}
                    testId="asset-item-input"
                />

                <TextInput
                    id="asset-name"
                    label="Nama aset"
                    value={values.name}
                    onChange={(value) => updateValues({ name: value })}
                    placeholder="Contoh: Laptop Dell Latitude 7420"
                    error={errors.name}
                    disabled={isSubmitting}
                    required
                    maxLength={255}
                    testId="asset-name-input"
                />

                <SelectInput
                    id="asset-category_id"
                    label="Kategori"
                    value={values.category_id}
                    onChange={(value) => updateValues({ category_id: value })}
                    options={categoryOptions}
                    placeholder="Pilih kategori"
                    error={errors.category_id}
                    disabled={isSubmitting || values.item_id !== ''}
                    required
                    testId="asset-category-input"
                />

                <SelectInput
                    id="asset-location_id"
                    label="Lokasi penyimpanan"
                    value={values.location_id}
                    onChange={(value) => updateValues({ location_id: value })}
                    options={locationOptions}
                    placeholder="Pilih lokasi"
                    error={errors.location_id}
                    disabled={isSubmitting}
                    required
                    testId="asset-location-input"
                />

                <TextInput
                    id="asset-serial_number"
                    label="Nomor seri"
                    value={values.serial_number}
                    onChange={(value) => updateValues({ serial_number: value })}
                    placeholder="SN-..."
                    hint="Opsional, maksimal 128 karakter."
                    error={errors.serial_number}
                    disabled={isSubmitting}
                    maxLength={128}
                    testId="asset-serial-number-input"
                />

                <SelectInput
                    id="asset-condition_level"
                    label="Kondisi fisik"
                    value={values.condition_level}
                    onChange={(value) =>
                        updateValues({ condition_level: value as AssetCondition })
                    }
                    options={CONDITION_OPTIONS}
                    error={errors.condition_level}
                    disabled={isSubmitting}
                    required
                    testId="asset-condition-input"
                />

                {mode === 'create' ? (
                    <TextInput
                        id="asset-quantity"
                        label="Jumlah unit"
                        value={values.quantity}
                        onChange={(value) => updateValues({ quantity: value })}
                        type="number"
                        min={1}
                        step={1}
                        hint="1 sampai 50 unit. Setiap unit mendapat kode aset sendiri."
                        error={errors.quantity}
                        disabled={isSubmitting}
                        required
                        inputMode="numeric"
                        testId="asset-quantity-input"
                    />
                ) : (
                    <SelectInput
                        id="asset-status"
                        label="Status aset"
                        value={values.status}
                        onChange={(value) => updateValues({ status: value as AssetStatus })}
                        options={statusOptions}
                        hint="Serah terima dan pengembalian tetap lewat tombol aksi di detail aset."
                        error={errors.status}
                        disabled={isSubmitting}
                        required
                        testId="asset-status-input"
                    />
                )}

                <SectionTitle
                    title="Data perolehan"
                    description="Catat asal perolehan dan dokumen pendukung aset."
                />

                <DateInput
                    id="asset-purchase_date"
                    label="Tanggal perolehan"
                    value={values.purchase_date}
                    onChange={(value) => updateValues({ purchase_date: value })}
                    error={errors.purchase_date}
                    disabled={isSubmitting}
                    testId="asset-purchase-date-input"
                />

                <CurrencyInput
                    id="asset-purchase_cost"
                    label="Harga perolehan"
                    value={values.purchase_cost}
                    onChange={(value) => updateValues({ purchase_cost: value })}
                    hint="Nilai rupiah bulat."
                    error={errors.purchase_cost}
                    disabled={isSubmitting}
                    testId="asset-purchase-cost-input"
                />

                <SelectInput
                    id="asset-acquisition_source"
                    label="Sumber perolehan"
                    value={values.acquisition_source}
                    onChange={(value) =>
                        updateValues({ acquisition_source: value as AcquisitionSource })
                    }
                    options={ACQUISITION_SOURCE_OPTIONS}
                    error={errors.acquisition_source}
                    disabled={isSubmitting}
                    required
                    testId="asset-acquisition-source-input"
                />

                <TextInput
                    id="asset-purchase_reference"
                    label="Referensi pengadaan"
                    value={values.purchase_reference}
                    onChange={(value) => updateValues({ purchase_reference: value })}
                    placeholder="Nomor PO, faktur, atau berita acara"
                    hint="Opsional."
                    error={errors.purchase_reference}
                    disabled={isSubmitting}
                    maxLength={128}
                    testId="asset-purchase-reference-input"
                />

                <DateInput
                    id="asset-warranty_expiry"
                    label="Masa garansi berakhir"
                    value={values.warranty_expiry}
                    onChange={(value) => updateValues({ warranty_expiry: value })}
                    hint="Tidak boleh lebih awal dari tanggal perolehan."
                    error={errors.warranty_expiry}
                    disabled={isSubmitting}
                    testId="asset-warranty-expiry-input"
                />

                <TextInput
                    id="asset-photo_path"
                    label="Tautan foto"
                    value={values.photo_path}
                    onChange={(value) => updateValues({ photo_path: value })}
                    placeholder="https://... atau /berkas/foto.jpg"
                    hint="Opsional. Hanya tautan http(s) atau path yang diawali /."
                    error={errors.photo_path}
                    disabled={isSubmitting}
                    maxLength={255}
                    testId="asset-photo-path-input"
                />

                <TextInput
                    id="asset-document_path"
                    label="Tautan dokumen"
                    value={values.document_path}
                    onChange={(value) => updateValues({ document_path: value })}
                    placeholder="https://... atau /berkas/dokumen.pdf"
                    hint="Opsional."
                    error={errors.document_path}
                    disabled={isSubmitting}
                    maxLength={255}
                    testId="asset-document-path-input"
                />

                <SectionTitle
                    title="Catatan"
                    description="Informasi tambahan yang membantu penelusuran aset."
                />

                <TextareaInput
                    id="asset-notes"
                    label="Catatan aset"
                    value={values.notes}
                    onChange={(value) => updateValues({ notes: value })}
                    placeholder="Kondisi khusus, kelengkapan, atau keterangan lain"
                    rows={3}
                    error={errors.notes}
                    disabled={isSubmitting}
                    testId="asset-notes-input"
                    className="sm:col-span-2"
                />
            </div>

            <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
                <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
                    Batal
                </Button>
                <Button type="submit" disabled={isSubmitting} data-testid="asset-submit">
                    {isSubmitting
                        ? 'Menyimpan...'
                        : mode === 'create'
                          ? 'Simpan aset'
                          : 'Simpan perubahan'}
                </Button>
            </div>
        </form>
    )
}
