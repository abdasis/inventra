import { useState, type Dispatch, type SetStateAction } from 'react'

import { ApiError } from '@/lib/api'

export type FormErrors = Record<string, string>

function focusFirstInvalidField() {
    window.requestAnimationFrame(() => {
        document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
    })
}

/** State form bersama: validasi klien, pemetaan 422 per field, dan fokus field pertama. */
export function useMasterForm<TValues>(
    initialValues: TValues,
    validate: (values: TValues) => FormErrors,
    submit: (values: TValues) => Promise<void>
) {
    const [values, setValues] = useState<TValues>(initialValues)
    const [errors, setErrors] = useState<FormErrors>({})
    const [formError, setFormError] = useState<string | null>(null)
    const [isSubmitting, setIsSubmitting] = useState(false)

    const clearFieldError = (field: string) => {
        setErrors((current) => {
            if (!(field in current)) return current
            const next = { ...current }
            delete next[field]
            return next
        })
    }

    const handleSubmit = async () => {
        const nextErrors = validate(values)
        setErrors(nextErrors)
        setFormError(null)

        if (Object.keys(nextErrors).length > 0) {
            focusFirstInvalidField()
            return
        }

        setIsSubmitting(true)
        try {
            await submit(values)
        } catch (requestError: unknown) {
            if (requestError instanceof ApiError) {
                if (requestError.fields) setErrors(requestError.fields)
                setFormError(requestError.message)
                focusFirstInvalidField()
            } else {
                setFormError('Gagal menyimpan. Periksa koneksi lalu coba lagi ya.')
            }
        } finally {
            setIsSubmitting(false)
        }
    }

    return {
        values,
        setValues: setValues as Dispatch<SetStateAction<TValues>>,
        errors,
        formError,
        isSubmitting,
        clearFieldError,
        handleSubmit,
    }
}
