import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { CurrencyInput } from '@/components/form/currency-input'
import { DateInput } from '@/components/form/date-input'
import { SelectInput } from '@/components/form/select-input'
import { TextInput } from '@/components/form/text-input'
import { TextareaInput } from '@/components/form/textarea-input'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { api } from '@/lib/api'
import { todayIsoDate } from '@/lib/date'
import { FormAlert } from '@/pages/shared/form-alert'
import { useFocusFirstError, useOperationForm } from '@/pages/operations/use-operation-form'
import {
    assetOptions,
    DISPOSAL_METHOD_OPTIONS,
    useOperationOptions,
} from '@/pages/operations/use-operation-options'

export default function DisposalCreatePage() {
    const navigate = useNavigate()
    const options = useOperationOptions()
    const form = useOperationForm()

    const [assetId, setAssetId] = useState('')
    const [disposalDate, setDisposalDate] = useState(todayIsoDate())
    const [method, setMethod] = useState('written_off')
    const [bookValue, setBookValue] = useState<number | null>(null)
    const [reason, setReason] = useState('')
    const [documentReference, setDocumentReference] = useState('')
    const [approvedByName, setApprovedByName] = useState('')
    const [notes, setNotes] = useState('')

    const selectableAssets = useMemo(
        () => assetOptions(options.assets, 'not-disposed'),
        [options.assets]
    )

    useFocusFirstError(form.fieldErrors, [
        { field: 'asset_id', id: 'disposal-asset' },
        { field: 'disposal_date', id: 'disposal-date' },
        { field: 'method', id: 'disposal-method' },
        { field: 'book_value', id: 'disposal-book-value' },
        { field: 'reason', id: 'disposal-reason' },
    ])

    const handleSubmit = async () => {
        const success = await form.submit(async () => {
            await api.post('/disposals', {
                asset_id: Number(assetId),
                disposal_date: disposalDate,
                method,
                book_value: bookValue,
                reason: reason.trim(),
                document_reference: documentReference.trim() || null,
                approved_by_name: approvedByName.trim() || null,
                notes: notes.trim() || null,
            })
        })

        if (success) {
            navigate('/disposals', {
                state: { message: 'Penghapusan aset berhasil dicatat.' },
            })
        }
    }

    return (
        <form noValidate
            id="disposal-create-page-form"
            data-testid="disposal-create-form"
            className="space-y-6"
            onSubmit={(event) => {
                event.preventDefault()
                void handleSubmit()
            }}
        >
            <PageHeader
                title="Catat Penghapusan"
                description="Aset yang dihapus tidak dapat dikembalikan ke daftar aktif."
                actions={
                    <>
                        <Button asChild variant="outline" size="sm" disabled={form.isSubmitting}>
                            <Link to="/disposals">Batal</Link>
                        </Button>
                        <Button
                            type="submit"
                            size="sm"
                            disabled={form.isSubmitting}
                            data-testid="disposal-create-submit"
                        >
                            {form.isSubmitting ? 'Menyimpan...' : 'Simpan penghapusan'}
                        </Button>
                    </>
                }
            />

            {form.formError ? (
                <FormAlert testId="disposal-create-error">{form.formError}</FormAlert>
            ) : null}

            <p
                role="note"
                className="rounded-lg border border-warning/30 bg-warning/10 px-4 py-3 text-sm leading-[21px] text-warning"
            >
                Penghapusan bersifat final. Pastikan aset sudah ditarik dari pemegang dan tidak
                sedang dipinjam atau dipelihara.
            </p>

            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
                <Card>
                    <CardHeader>
                        <CardTitle>Aset & metode</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <SelectInput
                            id="disposal-asset"
                            label="Aset"
                            value={assetId}
                            onChange={setAssetId}
                            options={selectableAssets}
                            placeholder={
                                options.isLoading ? 'Memuat aset...' : 'Pilih aset'
                            }
                            hint="Aset yang sudah dihapus tidak muncul di daftar ini."
                            error={form.fieldErrors.asset_id}
                            disabled={form.isSubmitting || options.isLoading}
                            required
                            testId="disposal-asset"
                        />

                        <DateInput
                            id="disposal-date"
                            label="Tanggal penghapusan"
                            value={disposalDate}
                            onChange={setDisposalDate}
                            error={form.fieldErrors.disposal_date}
                            disabled={form.isSubmitting}
                            testId="disposal-date"
                        />

                        <SelectInput
                            id="disposal-method"
                            label="Metode penghapusan"
                            value={method}
                            onChange={setMethod}
                            options={DISPOSAL_METHOD_OPTIONS}
                            error={form.fieldErrors.method}
                            disabled={form.isSubmitting}
                            required
                            testId="disposal-method"
                        />

                        <CurrencyInput
                            id="disposal-book-value"
                            label="Nilai buku"
                            value={bookValue}
                            onChange={setBookValue}
                            hint="Opsional, nilai buku terakhir aset."
                            error={form.fieldErrors.book_value}
                            disabled={form.isSubmitting}
                            testId="disposal-book-value"
                        />

                        <TextareaInput
                            id="disposal-reason"
                            label="Alasan penghapusan"
                            value={reason}
                            onChange={setReason}
                            placeholder="Contoh: rusak berat dan tidak ekonomis diperbaiki."
                            rows={3}
                            error={form.fieldErrors.reason}
                            disabled={form.isSubmitting}
                            required
                            testId="disposal-reason"
                        />
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Dokumen & persetujuan</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <TextInput
                            id="disposal-document"
                            label="Referensi dokumen"
                            value={documentReference}
                            onChange={setDocumentReference}
                            placeholder="Contoh: BA-2026-005"
                            error={form.fieldErrors.document_reference}
                            disabled={form.isSubmitting}
                            testId="disposal-document"
                        />

                        <TextInput
                            id="disposal-approved-by"
                            label="Disetujui oleh"
                            value={approvedByName}
                            onChange={setApprovedByName}
                            placeholder="Nama penyetuju"
                            error={form.fieldErrors.approved_by_name}
                            disabled={form.isSubmitting}
                            testId="disposal-approved-by"
                        />

                        <TextareaInput
                            id="disposal-notes"
                            label="Catatan"
                            value={notes}
                            onChange={setNotes}
                            rows={4}
                            error={form.fieldErrors.notes}
                            disabled={form.isSubmitting}
                            testId="disposal-notes"
                        />
                    </CardContent>
                </Card>
            </div>
        </form>
    )
}
