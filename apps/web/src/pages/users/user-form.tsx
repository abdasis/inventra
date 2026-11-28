import { useEffect, useRef, type FormEvent } from 'react'

import { SelectInput } from '@/components/form/select-input'
import { TextInput } from '@/components/form/text-input'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { FormAlert, SuccessAlert } from '@/pages/shared/form-alert'
import type { UserFieldErrors, UserFormValues } from '@/pages/users/types'

const ROLE_OPTIONS = [
    { value: 'admin', label: 'Administrator' },
    { value: 'staff', label: 'Staf' },
]

type UserFormProps = {
    mode: 'create' | 'edit'
    values: UserFormValues
    fieldErrors: UserFieldErrors
    formError: string | null
    successMessage: string | null
    isSubmitting: boolean
    onFieldChange: <K extends keyof UserFormValues>(field: K, value: UserFormValues[K]) => void
    onSubmit: () => void
    onCancel: () => void
}

export function UserForm({
    mode,
    values,
    fieldErrors,
    formError,
    successMessage,
    isSubmitting,
    onFieldChange,
    onSubmit,
    onCancel,
}: UserFormProps) {
    const formRef = useRef<HTMLFormElement>(null)

    useEffect(() => {
        if (Object.keys(fieldErrors).length === 0) return
        formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
    }, [fieldErrors])

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        onSubmit()
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>{mode === 'create' ? 'Informasi akun' : 'Perbarui data pengguna'}</CardTitle>
                <CardDescription>
                    {mode === 'create'
                        ? 'Buat akun baru untuk administrator atau staf.'
                        : 'Ubah identitas, peran, status, atau kata sandi pengguna.'}
                </CardDescription>
            </CardHeader>

            <CardContent>
                <form noValidate
                    ref={formRef}
                    className="space-y-5"
                    onSubmit={handleSubmit}
                    data-testid="user-form"
                >
                    {formError ? <FormAlert testId="user-form-error">{formError}</FormAlert> : null}
                    {successMessage ? (
                        <SuccessAlert testId="user-form-success">{successMessage}</SuccessAlert>
                    ) : null}

                    <div className="grid gap-4 md:grid-cols-2">
                        <TextInput
                            id="user-name"
                            label="Nama lengkap"
                            value={values.name}
                            onChange={(value) => onFieldChange('name', value)}
                            placeholder="Nama yang tampil di riwayat aktivitas"
                            autoComplete="name"
                            error={fieldErrors.name}
                            disabled={isSubmitting}
                            required
                            testId="user-name"
                        />

                        <TextInput
                            id="user-email"
                            label="Email"
                            type="email"
                            value={values.email}
                            onChange={(value) => onFieldChange('email', value)}
                            placeholder="nama@kantor.id"
                            autoComplete="email"
                            error={fieldErrors.email}
                            disabled={isSubmitting}
                            required
                            testId="user-email"
                        />

                        <SelectInput
                            id="user-role"
                            label="Peran"
                            value={values.role}
                            onChange={(value) => onFieldChange('role', value === 'admin' ? 'admin' : 'staff')}
                            options={ROLE_OPTIONS}
                            hint="Administrator dapat mengelola pengguna, staf mengelola aset."
                            error={fieldErrors.role}
                            disabled={isSubmitting}
                            required
                            testId="user-role"
                        />

                        <div className="space-y-1.5">
                            <p className="text-[13px] font-medium">Status akun</p>
                            <div className="flex items-center gap-2 pt-1.5">
                                <Checkbox
                                    id="user-is-active"
                                    data-testid="user-is-active"
                                    checked={values.isActive}
                                    onCheckedChange={(checked) =>
                                        onFieldChange('isActive', checked === true)
                                    }
                                    disabled={isSubmitting}
                                />
                                <Label
                                    htmlFor="user-is-active"
                                    className="text-sm leading-[21px] font-normal text-muted-foreground"
                                >
                                    Akun aktif dan dapat digunakan untuk masuk
                                </Label>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4 border-t border-border pt-5">
                        <div className="space-y-1">
                            <h2 className="text-sm leading-5 font-semibold">
                                {mode === 'edit' ? 'Reset kata sandi' : 'Kata sandi'}
                            </h2>
                            <p className="text-[13px] leading-[19.5px] text-muted-foreground text-pretty">
                                {mode === 'edit'
                                    ? 'Biarkan kosong bila kata sandi tidak ingin diubah.'
                                    : 'Minimal 8 karakter. Serahkan kata sandi ini kepada pengguna terkait.'}
                            </p>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                            <TextInput
                                id="user-password"
                                label={mode === 'edit' ? 'Kata sandi baru' : 'Kata sandi'}
                                type="password"
                                value={values.password}
                                onChange={(value) => onFieldChange('password', value)}
                                hint={mode === 'edit' ? 'Opsional.' : 'Minimal 8 karakter.'}
                                autoComplete="new-password"
                                error={fieldErrors.password}
                                disabled={isSubmitting}
                                required={mode === 'create'}
                                testId="user-password"
                            />

                            <TextInput
                                id="user-password-confirmation"
                                label="Konfirmasi kata sandi"
                                type="password"
                                value={values.passwordConfirmation}
                                onChange={(value) => onFieldChange('passwordConfirmation', value)}
                                hint="Ulangi kata sandi di atas."
                                autoComplete="new-password"
                                disabled={isSubmitting}
                                required={mode === 'create'}
                                testId="user-password-confirmation"
                            />
                        </div>
                    </div>

                    <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-4">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onCancel}
                            disabled={isSubmitting}
                            data-testid="user-form-cancel"
                        >
                            Batal
                        </Button>
                        <Button type="submit" disabled={isSubmitting} data-testid="user-form-submit">
                            {isSubmitting
                                ? 'Menyimpan...'
                                : mode === 'create'
                                  ? 'Simpan pengguna'
                                  : 'Simpan perubahan'}
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    )
}
