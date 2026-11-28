import { useEffect, useMemo, useRef, useState } from 'react'

import { TextareaInput } from '@/components/form/textarea-input'
import { Button } from '@/components/ui/button'
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import { api, ApiError } from '@/lib/api'
import { formatNumber } from '@/lib/format'
import { FormAlert } from '@/pages/shared/form-alert'
import type { PurchaseDetail, ReceiveLine } from '@/pages/purchases/types'

type ReceivePanelProps = {
    detail: PurchaseDetail
    onReceived: (message: string) => void
}

export function ReceivePanel({ detail, onReceived }: ReceivePanelProps) {
    const outstanding = useMemo(
        () => detail.details.filter((row) => row.quantity_outstanding > 0),
        [detail.details]
    )

    const [lines, setLines] = useState<ReceiveLine[]>([])
    const [lineErrors, setLineErrors] = useState<Record<number, string>>({})
    const [notes, setNotes] = useState('')
    const [formError, setFormError] = useState<string | null>(null)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const submitLock = useRef(false)

    useEffect(() => {
        setLines(
            outstanding.map((row) => ({
                id: row.id,
                item_name: row.item_name,
                item_code: row.item_code,
                outstanding: row.quantity_outstanding,
                received: String(row.quantity_outstanding),
                rejected: '0',
            }))
        )
        setLineErrors({})
        setFormError(null)
    }, [outstanding])

    if (outstanding.length === 0) return null

    const updateLine = (id: number, field: 'received' | 'rejected', value: string) => {
        setLines((current) =>
            current.map((line) => (line.id === id ? { ...line, [field]: value } : line))
        )
        setLineErrors((current) => {
            if (!current[id]) return current
            const next = { ...current }
            delete next[id]
            return next
        })
    }

    const handleSubmit = async () => {
        if (submitLock.current) return

        const nextErrors: Record<number, string> = {}
        let hasChange = false

        for (const line of lines) {
            const received = Number(line.received === '' ? '0' : line.received)
            const rejected = Number(line.rejected === '' ? '0' : line.rejected)

            if (!Number.isInteger(received) || received < 0) {
                nextErrors[line.id] = 'Jumlah diterima harus bilangan bulat minimal 0.'
                continue
            }

            if (!Number.isInteger(rejected) || rejected < 0) {
                nextErrors[line.id] = 'Jumlah ditolak harus bilangan bulat minimal 0.'
                continue
            }

            if (received + rejected > line.outstanding) {
                nextErrors[line.id] =
                    `Jumlah diterima dan ditolak tidak boleh melebihi sisa ${formatNumber(line.outstanding)}.`
                continue
            }

            if (received > 0 || rejected > 0) hasChange = true
        }

        setLineErrors(nextErrors)
        setFormError(null)

        if (Object.keys(nextErrors).length > 0) return

        if (!hasChange) {
            setFormError('Isi jumlah diterima atau ditolak pada minimal satu baris.')
            return
        }

        submitLock.current = true
        setIsSubmitting(true)

        try {
            await api.post(`/purchases/${detail.id}/receive`, {
                details: lines.map((line) => ({
                    id: line.id,
                    quantity_received: Number(line.received === '' ? '0' : line.received),
                    quantity_rejected: Number(line.rejected === '' ? '0' : line.rejected),
                })),
                notes: notes.trim() || null,
            })
            setNotes('')
            onReceived('Penerimaan barang berhasil dicatat.')
        } catch (caught: unknown) {
            if (caught instanceof ApiError) {
                const mapped: Record<number, string> = {}

                for (const [key, message] of Object.entries(caught.fields ?? {})) {
                    const match = /^details\.(\d+)\./.exec(key)
                    const line = match ? lines[Number(match[1])] : undefined

                    if (line) mapped[line.id] = message
                }

                setLineErrors(mapped)
                setFormError(caught.message)
            } else {
                setFormError('Gagal menyimpan penerimaan. Coba lagi ya.')
            }
        } finally {
            submitLock.current = false
            setIsSubmitting(false)
        }
    }

    return (
        <Card className="gap-0 overflow-clip [--card-spacing:0px]" data-testid="receive-panel">
            <div className="border-b border-border px-6 py-4">
                <CardTitle>Penerimaan barang</CardTitle>
                <CardDescription>
                    Isi jumlah yang diterima atau ditolak. Sisa pesanan tidak boleh terlampaui.
                </CardDescription>
            </div>

            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead scope="col">Barang</TableHead>
                        <TableHead scope="col" className="text-right">
                            Sisa
                        </TableHead>
                        <TableHead scope="col" className="w-[150px] text-right">
                            Diterima
                        </TableHead>
                        <TableHead scope="col" className="w-[150px] text-right">
                            Ditolak
                        </TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {lines.map((line) => (
                        <TableRow key={line.id} data-testid={`receive-row-${line.id}`}>
                            <TableCell>
                                <span className="block text-sm font-medium">{line.item_name}</span>
                                <span className="block text-[12px] leading-4 text-muted-foreground tabular-nums">
                                    {line.item_code}
                                </span>
                            </TableCell>
                            <TableCell className="text-right tabular-nums">
                                {formatNumber(line.outstanding)}
                            </TableCell>
                            <TableCell>
                                <Input
                                    type="number"
                                    min={0}
                                    max={line.outstanding}
                                    step={1}
                                    inputMode="numeric"
                                    value={line.received}
                                    onChange={(event) =>
                                        updateLine(line.id, 'received', event.target.value)
                                    }
                                    aria-label={`Jumlah diterima ${line.item_name}`}
                                    aria-invalid={lineErrors[line.id] ? true : undefined}
                                    disabled={isSubmitting}
                                    className="ml-auto w-24 text-right tabular-nums"
                                    data-testid={`receive-received-${line.id}`}
                                />
                                {lineErrors[line.id] ? (
                                    <p role="alert" className="mt-1 text-right text-xs text-destructive">
                                        {lineErrors[line.id]}
                                    </p>
                                ) : null}
                            </TableCell>
                            <TableCell>
                                <Input
                                    type="number"
                                    min={0}
                                    max={line.outstanding}
                                    step={1}
                                    inputMode="numeric"
                                    value={line.rejected}
                                    onChange={(event) =>
                                        updateLine(line.id, 'rejected', event.target.value)
                                    }
                                    aria-label={`Jumlah ditolak ${line.item_name}`}
                                    disabled={isSubmitting}
                                    className="ml-auto w-24 text-right tabular-nums"
                                    data-testid={`receive-rejected-${line.id}`}
                                />
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>

            <CardContent className="space-y-4 pt-4">
                <TextareaInput
                    id="receive-notes"
                    label="Catatan penerimaan"
                    value={notes}
                    onChange={setNotes}
                    placeholder="Kondisi barang, nomor surat jalan, atau keterangan lain"
                    rows={2}
                    disabled={isSubmitting}
                    testId="receive-notes-input"
                />

                {formError ? <FormAlert testId="receive-form-error">{formError}</FormAlert> : null}

                <div className="flex justify-end">
                    <Button
                        type="button"
                        onClick={() => void handleSubmit()}
                        disabled={isSubmitting}
                        data-testid="receive-submit"
                    >
                        {isSubmitting ? 'Menyimpan...' : 'Simpan penerimaan'}
                    </Button>
                </div>
            </CardContent>
        </Card>
    )
}
