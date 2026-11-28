import { HugeiconsIcon } from '@hugeicons/react'
import { PlusSignIcon } from '@hugeicons/core-free-icons'
import { Link } from 'react-router-dom'

import { EmptyState } from '@/components/empty-state'
import { ErrorState } from '@/components/error-state'
import { CurrencyInput } from '@/components/form/currency-input'
import { DateInput } from '@/components/form/date-input'
import { SelectInput } from '@/components/form/select-input'
import { TextInput } from '@/components/form/text-input'
import { TextareaInput } from '@/components/form/textarea-input'
import { Button } from '@/components/ui/button'
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { formatCurrency } from '@/lib/format'
import { FormAlert } from '@/pages/shared/form-alert'
import type { PurchaseFormState } from '@/pages/purchases/use-purchase-form'

function PurchaseFormSkeleton() {
    return (
        <div className="space-y-6" aria-busy>
            <Skeleton className="h-[310px] rounded-lg" />
            <Skeleton className="h-[260px] rounded-lg" />
        </div>
    )
}

export function PurchaseForm({ form }: { form: PurchaseFormState }) {
    const { values, errors, items, suppliers } = form

    if (form.isLoading) return <PurchaseFormSkeleton />

    if (form.loadError) {
        return (
            <Card>
                <ErrorState description={form.loadError} onRetry={form.reload} />
            </Card>
        )
    }

    if (!form.isDraft) {
        return (
            <Card>
                <EmptyState
                    title="Pembelian tidak dapat diubah"
                    description="Hanya pembelian berstatus draf yang masih bisa disunting."
                    action={
                        <Button variant="outline" size="sm" asChild>
                            <Link to={`/purchases/${form.purchaseId}`}>Kembali ke detail</Link>
                        </Button>
                    }
                />
            </Card>
        )
    }

    const itemOptions = items.map((item) => ({
        value: String(item.id),
        label: `${item.code} · ${item.name}`,
    }))

    const supplierOptions = suppliers.map((supplier) => ({
        value: String(supplier.id),
        label: supplier.name,
    }))

    return (
        <form noValidate
            className="space-y-6"
            data-testid="purchase-form"
            onSubmit={(event) => {
                event.preventDefault()
                void form.submit()
            }}
        >
            <Card>
                <CardHeader>
                    <CardTitle>Informasi pembelian</CardTitle>
                    <CardDescription>
                        Nomor kosong akan dibuat otomatis oleh sistem.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid gap-4 md:grid-cols-2">
                        <TextInput
                            id="purchase-number"
                            label="Nomor pembelian"
                            value={values.purchase_number}
                            onChange={(value) => form.updateHeader('purchase_number', value)}
                            placeholder="Otomatis bila dikosongkan"
                            error={errors.purchase_number}
                            disabled={form.isSubmitting}
                            maxLength={64}
                            testId="purchase-number-input"
                        />
                        <SelectInput
                            id="purchase-supplier"
                            label="Supplier"
                            value={values.supplier_id}
                            onChange={(value) => form.updateHeader('supplier_id', value)}
                            options={supplierOptions}
                            placeholder="Tanpa supplier"
                            hint="Opsional."
                            error={errors.supplier_id}
                            disabled={form.isSubmitting}
                            testId="purchase-supplier-input"
                        />
                        <DateInput
                            id="purchase-date"
                            label="Tanggal pembelian"
                            value={values.purchase_date}
                            onChange={(value) => form.updateHeader('purchase_date', value)}
                            error={errors.purchase_date}
                            disabled={form.isSubmitting}
                            required
                            testId="purchase-date-input"
                        />
                        <TextInput
                            id="purchase-reference"
                            label="Referensi dokumen"
                            value={values.reference}
                            onChange={(value) => form.updateHeader('reference', value)}
                            placeholder="Nomor PO, nota, atau faktur"
                            error={errors.reference}
                            disabled={form.isSubmitting}
                            maxLength={128}
                            testId="purchase-reference-input"
                        />
                        <TextareaInput
                            id="purchase-notes"
                            label="Catatan"
                            value={values.notes}
                            onChange={(value) => form.updateHeader('notes', value)}
                            placeholder="Keterangan tambahan untuk pembelian ini"
                            rows={2}
                            disabled={form.isSubmitting}
                            className="md:col-span-2"
                            testId="purchase-notes-input"
                        />
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="flex-row items-start justify-between gap-3">
                    <div className="space-y-1">
                        <CardTitle>Baris barang</CardTitle>
                        <CardDescription>
                            Baris tanpa barang diabaikan saat disimpan.
                        </CardDescription>
                    </div>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={form.addRow}
                        disabled={form.isSubmitting}
                        data-testid="purchase-add-row"
                    >
                        <HugeiconsIcon icon={PlusSignIcon} aria-hidden />
                        Tambah baris
                    </Button>
                </CardHeader>
                <CardContent className="space-y-3">
                    {values.details.map((row, index) => {
                        const subtotal =
                            Number(row.quantity_ordered || 0) * (row.unit_price ?? 0)

                        return (
                            <div
                                key={row.key}
                                className="space-y-3 rounded-lg border border-border p-3"
                                data-testid={`purchase-row-${index}`}
                            >
                                <div className="grid gap-3 md:grid-cols-[minmax(0,1.4fr)_110px_170px_auto] md:items-start">
                                    <SelectInput
                                        id={`purchase-item-${row.key}`}
                                        label="Barang"
                                        value={row.item_id}
                                        onChange={(value) => form.updateRow(row.key, { item_id: value })}
                                        options={itemOptions}
                                        placeholder="Pilih barang"
                                        error={errors[`rows.${row.key}.item_id`]}
                                        disabled={form.isSubmitting}
                                        required
                                        testId={`purchase-item-${index}`}
                                    />
                                    <TextInput
                                        id={`purchase-quantity-${row.key}`}
                                        label="Jumlah"
                                        value={row.quantity_ordered}
                                        onChange={(value) =>
                                            form.updateRow(row.key, { quantity_ordered: value })
                                        }
                                        type="number"
                                        min={1}
                                        step={1}
                                        inputMode="numeric"
                                        error={errors[`rows.${row.key}.quantity_ordered`]}
                                        disabled={form.isSubmitting}
                                        required
                                        testId={`purchase-quantity-${index}`}
                                    />
                                    <CurrencyInput
                                        id={`purchase-price-${row.key}`}
                                        label="Harga satuan"
                                        value={row.unit_price}
                                        onChange={(value) =>
                                            form.updateRow(row.key, { unit_price: value })
                                        }
                                        error={errors[`rows.${row.key}.unit_price`]}
                                        disabled={form.isSubmitting}
                                        testId={`purchase-price-${index}`}
                                    />
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        className="md:mt-6"
                                        onClick={() => form.removeRow(row.key)}
                                        disabled={form.isSubmitting || values.details.length <= 1}
                                        aria-label={`Hapus baris ${index + 1}`}
                                        data-testid={`purchase-remove-row-${index}`}
                                    >
                                        Hapus
                                    </Button>
                                </div>

                                <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
                                    <TextInput
                                        id={`purchase-row-notes-${row.key}`}
                                        label="Catatan baris"
                                        value={row.notes}
                                        onChange={(value) => form.updateRow(row.key, { notes: value })}
                                        placeholder="Keterangan barang (opsional)"
                                        error={errors[`rows.${row.key}.notes`]}
                                        disabled={form.isSubmitting}
                                        testId={`purchase-row-notes-${index}`}
                                    />
                                    <p className="pb-2 text-right text-[13px] leading-[19.5px] text-muted-foreground">
                                        Subtotal{' '}
                                        <span className="font-medium text-foreground tabular-nums">
                                            {formatCurrency(subtotal)}
                                        </span>
                                    </p>
                                </div>
                            </div>
                        )
                    })}

                    {errors.details ? (
                        <FormAlert testId="purchase-details-error">{errors.details}</FormAlert>
                    ) : null}
                </CardContent>
                <CardFooter className="justify-between">
                    <span className="text-[13px] leading-[19.5px] text-muted-foreground">
                        Total pembelian
                    </span>
                    <span
                        className="text-base leading-6 font-semibold tabular-nums"
                        data-testid="purchase-total"
                    >
                        {formatCurrency(form.total)}
                    </span>
                </CardFooter>
            </Card>

            {form.formError ? (
                <FormAlert testId="purchase-form-error">{form.formError}</FormAlert>
            ) : null}

            <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
                <Button type="button" variant="outline" asChild>
                    <Link to={form.purchaseId !== null ? `/purchases/${form.purchaseId}` : '/purchases'}>
                        Batal
                    </Link>
                </Button>
                <Button
                    type="submit"
                    disabled={form.isSubmitting}
                    data-testid="purchase-submit"
                >
                    {form.isSubmitting ? 'Menyimpan...' : 'Simpan pembelian'}
                </Button>
            </div>
        </form>
    )
}
