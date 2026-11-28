import { useId } from 'react'

import { Field, fieldDescriptionId } from '@/components/form/field'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'

type Option = {
    value: string
    label: string
}

type SelectInputProps = {
    id?: string
    label: string
    value: string
    onChange: (value: string) => void
    options: Option[]
    placeholder?: string
    hint?: string
    error?: string
    disabled?: boolean
    required?: boolean
    className?: string
    testId?: string
}

export function SelectInput({
    id,
    label,
    value,
    onChange,
    options,
    placeholder,
    hint,
    error,
    disabled,
    required,
    className,
    testId,
}: SelectInputProps) {
    const generatedId = useId()
    const inputId = id ?? generatedId
    const describedBy = error || hint ? fieldDescriptionId(inputId) : undefined

    return (
        <Field id={inputId} label={label} hint={hint} error={error} className={className}>
            <Select value={value} onValueChange={onChange} required={required}>
                <SelectTrigger
                    id={inputId}
                    data-testid={testId}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={describedBy}
                    disabled={disabled}
                >
                    <SelectValue placeholder={placeholder} />
                </SelectTrigger>
                <SelectContent>
                    {placeholder ? <SelectItem value="">{placeholder}</SelectItem> : null}
                    {options.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                            {option.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </Field>
    )
}
