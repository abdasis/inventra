import { useCallback, useEffect, useState } from 'react'

import { ApiError } from '@/lib/api'
import type { ApiFieldErrors } from '@/types/api'

/**
 * Status submit + pemetaan error 422 dari API. FormAlert dipakai hanya untuk
 * pesan umum; error per field diserahkan ke kontrol masing-masing.
 */
export function useOperationForm() {
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [formError, setFormError] = useState<string | null>(null)
    const [fieldErrors, setFieldErrors] = useState<ApiFieldErrors>({})

    const reset = useCallback(() => {
        setFormError(null)
        setFieldErrors({})
    }, [])

    const submit = useCallback(async (request: () => Promise<void>) => {
        setFormError(null)
        setFieldErrors({})
        setIsSubmitting(true)

        try {
            await request()
            return true
        } catch (cause: unknown) {
            if (cause instanceof ApiError) {
                const fields = cause.fields ?? {}
                setFieldErrors(fields)
                setFormError(Object.keys(fields).length > 0 ? null : cause.message)
            } else {
                setFormError('Gagal menyimpan. Coba lagi ya.')
            }
            return false
        } finally {
            setIsSubmitting(false)
        }
    }, [])

    return { isSubmitting, formError, fieldErrors, setFieldErrors, submit, reset }
}

/** Fokuskan kontrol pertama yang punya error setelah submit gagal. */
export function useFocusFirstError(
    errors: ApiFieldErrors,
    order: readonly { field: string; id: string }[]
) {
    const errorKey = Object.keys(errors).join('|')

    useEffect(() => {
        if (!errorKey) return

        for (const entry of order) {
            const element = errors[entry.field] ? document.getElementById(entry.id) : null
            if (element) {
                element.focus()
                break
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [errorKey])
}
