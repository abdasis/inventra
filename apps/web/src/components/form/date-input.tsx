import { useId } from 'react'

import { Field, fieldDescriptionId } from '@/components/form/field'
import { Input } from '@/components/ui/input'

type DateInputProps = {
    id?: string
    label: string
    value: string
    onChange: (value: string) => void
    hint?: string
    error?: string
    disabled?: boolean
    required?: boolean
    className?: string
    testId?: string
}

export function DateInput({
    id,
    label,
    value,
    onChange,
    hint,
    error,
    disabled,
    required,
    className,
    testId,
}: DateInputProps) {
    const generatedId = useId()
    const inputId = id ?? generatedId
    const describedBy = error || hint ? fieldDescriptionId(inputId) : undefined

    return (
        <Field id={inputId} label={label} hint={hint} error={error} className={className}>
            <Input
                id={inputId}
                data-testid={testId}
                type="date"
                value={value}
                onChange={(event) => onChange(event.target.value)}
                aria-invalid={error ? true : undefined}
                aria-describedby={describedBy}
                disabled={disabled}
                required={required}
            />
        </Field>
    )
}
