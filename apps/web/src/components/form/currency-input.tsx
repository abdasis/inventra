import { useId, useLayoutEffect, useRef } from 'react'

import { Field, fieldDescriptionId } from '@/components/form/field'
import { Input } from '@/components/ui/input'

const MAX_DIGITS = 15
const currencyFormatter = new Intl.NumberFormat('id-ID')

/** Ambil digit saja dari "Rp 1.500.000", "1500000", atau "1.500.000". */
export function parseCurrencyInput(raw: string): number | null {
    const digits = raw.replace(/\D/g, '').slice(0, MAX_DIGITS)
    if (digits === '') return null

    return Number(digits)
}

export function formatCurrencyInput(value: number | null): string {
    if (value === null || !Number.isFinite(value)) return ''

    return currencyFormatter.format(Math.trunc(Math.abs(value)))
}

function caretAfterDigits(formatted: string, digitCount: number): number {
    if (digitCount <= 0) return 0

    let seen = 0
    for (let index = 0; index < formatted.length; index += 1) {
        if (/\d/.test(formatted[index])) {
            seen += 1
            if (seen === digitCount) return index + 1
        }
    }

    return formatted.length
}

type CurrencyInputProps = {
    id?: string
    label: string
    value: number | null
    onChange: (value: number | null) => void
    hint?: string
    error?: string
    disabled?: boolean
    required?: boolean
    placeholder?: string
    className?: string
    testId?: string
}

/**
 * Input rupiah terkontrol: nilai internal angka bulat, tampilan ber-pemisah ribuan.
 * Caret dikembalikan ke posisi setelah digit yang sama, bukan selalu ke akhir.
 */
export function CurrencyInput({
    id,
    label,
    value,
    onChange,
    hint,
    error,
    disabled,
    required,
    placeholder = '0',
    className,
    testId,
}: CurrencyInputProps) {
    const generatedId = useId()
    const inputId = id ?? generatedId
    const describedBy = error || hint ? fieldDescriptionId(inputId) : undefined
    const inputRef = useRef<HTMLInputElement>(null)
    const pendingCaret = useRef<number | null>(null)

    const display = formatCurrencyInput(value)

    useLayoutEffect(() => {
        if (pendingCaret.current === null) return

        const input = inputRef.current
        if (!input) return

        const position = caretAfterDigits(display, pendingCaret.current)
        input.setSelectionRange(position, position)
        pendingCaret.current = null
    }, [display])

    return (
        <Field id={inputId} label={label} hint={hint} error={error} className={className}>
            <div className="relative">
                <span
                    aria-hidden
                    className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm leading-[21px] text-muted-foreground"
                >
                    Rp
                </span>
                <Input
                    ref={inputRef}
                    id={inputId}
                    data-testid={testId}
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    value={formatCurrencyInput(value)}
                    placeholder={placeholder}
                    onChange={(event) => {
                        const raw = event.target.value
                        const caret = event.target.selectionStart ?? raw.length
                        const digitsBefore = raw.slice(0, caret).replace(/\D/g, '').length
                        const next = parseCurrencyInput(raw)

                        pendingCaret.current = Math.min(digitsBefore, MAX_DIGITS)
                        onChange(next)
                    }}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={describedBy}
                    disabled={disabled}
                    required={required}
                    className="pl-9"
                />
            </div>
        </Field>
    )
}
