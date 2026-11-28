import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'

import { TextInput } from '@/components/form/text-input'
import { Button } from '@/components/ui/button'
import { ApiError } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { AuthShell } from '@/pages/auth/auth-shell'

type LoginLocationState = {
    from?: string
    message?: string
}

export default function LoginPage() {
    const { user, login } = useAuth()
    const navigate = useNavigate()
    const location = useLocation()
    const state = (location.state as LoginLocationState | null) ?? null
    const from = state?.from ?? '/'

    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({})
    const [formError, setFormError] = useState<string | null>(null)
    const [isSubmitting, setIsSubmitting] = useState(false)

    if (user) return <Navigate to={from} replace />

    const handleSubmit = async () => {
        const errors: { email?: string; password?: string } = {}
        const normalizedEmail = email.trim()

        if (!normalizedEmail) errors.email = 'Email wajib diisi.'
        else if (!normalizedEmail.includes('@')) errors.email = 'Format email belum benar.'
        if (!password) errors.password = 'Kata sandi wajib diisi.'

        setFieldErrors(errors)
        setFormError(null)
        if (Object.keys(errors).length > 0) return

        setIsSubmitting(true)

        try {
            await login(normalizedEmail, password)
            navigate(from, { replace: true })
        } catch (error) {
            setFormError(
                error instanceof ApiError
                    ? error.message
                    : 'Gagal masuk. Periksa koneksi lalu coba lagi.'
            )
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <AuthShell
            title="Masuk ke Inventra"
            description="Gunakan email dan kata sandi akun kantor untuk mengelola inventaris."
        >
            <form noValidate
                className="mt-6 space-y-4"
                onSubmit={(event) => {
                    event.preventDefault()
                    void handleSubmit()
                }}
            >
                {state?.message ? (
                    <p
                        role="status"
                        className="rounded-md border border-success/25 bg-success/10 px-3 py-2 text-xs leading-4 text-success-foreground"
                    >
                        {state.message}
                    </p>
                ) : null}

                <TextInput
                    label="Email"
                    type="email"
                    value={email}
                    onChange={setEmail}
                    placeholder="nama@perusahaan.com"
                    autoComplete="email"
                    error={fieldErrors.email}
                    disabled={isSubmitting}
                    required
                    testId="login-email"
                />

                <TextInput
                    label="Kata sandi"
                    type="password"
                    value={password}
                    onChange={setPassword}
                    placeholder="Masukkan kata sandi"
                    autoComplete="current-password"
                    error={fieldErrors.password}
                    disabled={isSubmitting}
                    required
                    testId="login-password"
                />

                {formError ? (
                    <p
                        role="alert"
                        data-testid="login-error"
                        className="rounded-md border border-destructive/25 bg-destructive/10 px-3 py-2 text-xs leading-4 text-destructive"
                    >
                        {formError}
                    </p>
                ) : null}

                <Button
                    type="submit"
                    className="w-full"
                    disabled={isSubmitting}
                    data-testid="login-submit"
                >
                    {isSubmitting ? 'Memproses...' : 'Masuk'}
                </Button>
            </form>

            <p className="mt-4 text-center text-xs leading-4 text-muted-foreground">
                Hubungi administrator bila belum memiliki akun.
            </p>
        </AuthShell>
    )
}
