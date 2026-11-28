import { useCallback, useEffect, useState } from 'react'

import { api, ApiError } from '@/lib/api'
import type { ApiEnvelope, ApiFieldErrors, User } from '@/types/api'
import type { UserFieldErrors, UserFormValues } from '@/pages/users/types'

const INITIAL_VALUES: UserFormValues = {
    name: '',
    email: '',
    role: 'staff',
    isActive: true,
    password: '',
    passwordConfirmation: '',
}

const FIELD_KEYS = ['name', 'email', 'role', 'password'] as const

function pickFieldErrors(fields: ApiFieldErrors): UserFieldErrors {
    const errors: UserFieldErrors = {}

    for (const key of FIELD_KEYS) {
        if (fields[key]) errors[key] = fields[key]
    }

    return errors
}

/** State form tambah/ubah pengguna. Edit memuat daftar karena tidak ada endpoint detail. */
export function useUserForm(mode: 'create' | 'edit', userId?: number) {
    const [values, setValues] = useState<UserFormValues>(INITIAL_VALUES)
    const [fieldErrors, setFieldErrors] = useState<UserFieldErrors>({})
    const [formError, setFormError] = useState<string | null>(null)
    const [successMessage, setSuccessMessage] = useState<string | null>(null)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [isLoading, setIsLoading] = useState(mode === 'edit')
    const [loadError, setLoadError] = useState<string | null>(null)
    const [loadVersion, setLoadVersion] = useState(0)

    const setField = useCallback(
        <K extends keyof UserFormValues>(field: K, value: UserFormValues[K]) => {
            setValues((current) => ({ ...current, [field]: value }))
            setSuccessMessage(null)

            const errorKey =
                field === 'isActive'
                    ? 'is_active'
                    : field === 'passwordConfirmation'
                      ? 'password'
                      : field

            setFieldErrors((current) => {
                if (!(errorKey in current)) return current
                const next = { ...current }
                delete next[errorKey as keyof UserFieldErrors]
                return next
            })
        },
        []
    )

    const reload = useCallback(() => setLoadVersion((current) => current + 1), [])

    useEffect(() => {
        if (mode !== 'edit' || !userId) return

        const controller = new AbortController()
        setIsLoading(true)
        setLoadError(null)

        api.get<ApiEnvelope<User[]>>('/users', controller.signal)
            .then((response) => {
                if (controller.signal.aborted) return

                const user = response.data.find((entry) => entry.id === userId)
                if (!user) {
                    setLoadError('Pengguna tidak ditemukan.')
                    setIsLoading(false)
                    return
                }

                setValues({
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    isActive: user.is_active,
                    password: '',
                    passwordConfirmation: '',
                })
                setIsLoading(false)
            })
            .catch((caught: unknown) => {
                if (controller.signal.aborted) return
                setLoadError(
                    caught instanceof ApiError
                        ? caught.message
                        : 'Gagal memuat data pengguna. Coba lagi ya.'
                )
                setIsLoading(false)
            })

        return () => controller.abort()
    }, [mode, userId, loadVersion])

    const submit = useCallback(async (): Promise<boolean> => {
        setFieldErrors({})
        setFormError(null)
        setSuccessMessage(null)

        const name = values.name.trim()
        const email = values.email.trim()
        const errors: UserFieldErrors = {}

        if (!name) errors.name = 'Nama pengguna wajib diisi.'
        if (!email) errors.email = 'Email wajib diisi.'
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            errors.email = 'Format email tidak valid.'
        }
        if (mode === 'create' && !values.password) {
            errors.password = 'Kata sandi wajib diisi.'
        } else if (values.password && values.password.length < 8) {
            errors.password = 'Kata sandi minimal 8 karakter.'
        } else if (values.password !== values.passwordConfirmation) {
            errors.password = 'Konfirmasi kata sandi tidak cocok.'
        }

        if (Object.keys(errors).length > 0) {
            setFieldErrors(errors)
            return false
        }

        setIsSubmitting(true)

        const payload = {
            name,
            email,
            role: values.role,
            is_active: values.isActive,
            password: values.password,
            password_confirmation: values.passwordConfirmation,
        }

        try {
            if (mode === 'create') {
                await api.post<ApiEnvelope<User>>('/users', payload)
            } else if (userId) {
                await api.put<ApiEnvelope<User>>(`/users/${userId}`, payload)
            } else {
                throw new Error('ID pengguna tidak valid.')
            }

            setSuccessMessage(
                mode === 'create'
                    ? 'Pengguna baru berhasil ditambahkan.'
                    : 'Data pengguna berhasil diperbarui.'
            )
            return true
        } catch (caught) {
            if (caught instanceof ApiError) {
                if (caught.status === 422 && caught.fields) {
                    setFieldErrors(pickFieldErrors(caught.fields))
                }
                setFormError(caught.message)
            } else {
                setFormError('Gagal menyimpan data pengguna. Coba lagi ya.')
            }
            return false
        } finally {
            setIsSubmitting(false)
        }
    }, [mode, userId, values])

    return {
        values,
        fieldErrors,
        formError,
        successMessage,
        isSubmitting,
        isLoading,
        loadError,
        setField,
        submit,
        reload,
    }
}
