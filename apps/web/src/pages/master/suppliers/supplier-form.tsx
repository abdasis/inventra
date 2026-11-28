import { TextInput } from '@/components/form/text-input'
import { TextareaInput } from '@/components/form/textarea-input'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { emptyOrNull, type MasterSupplier } from '@/pages/master/master-types'
import { useMasterForm } from '@/pages/master/use-master-form'
import { FormAlert } from '@/pages/shared/form-alert'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export type SupplierFormValues = {
    code: string
    name: string
    contact_person: string
    phone: string
    email: string
    address: string
    is_active: boolean
}

export const EMPTY_SUPPLIER_FORM: SupplierFormValues = {
    code: '',
    name: '',
    contact_person: '',
    phone: '',
    email: '',
    address: '',
    is_active: true,
}

export function toSupplierFormValues(supplier: MasterSupplier): SupplierFormValues {
    return {
        code: supplier.code,
        name: supplier.name,
        contact_person: supplier.contact_person ?? '',
        phone: supplier.phone ?? '',
        email: supplier.email ?? '',
        address: supplier.address ?? '',
        is_active: Boolean(supplier.is_active),
    }
}

function validateSupplier(values: SupplierFormValues) {
    const errors: Record<string, string> = {}

    if (!values.code.trim()) errors.code = 'Kode supplier wajib diisi.'
    else if (values.code.trim().length > 32) errors.code = 'Kode supplier maksimal 32 karakter.'

    if (!values.name.trim()) errors.name = 'Nama supplier wajib diisi.'
    else if (values.name.trim().length > 128) errors.name = 'Nama supplier maksimal 128 karakter.'

    if (values.contact_person.trim().length > 128) {
        errors.contact_person = 'Nama kontak maksimal 128 karakter.'
    }
    if (values.phone.trim().length > 32) errors.phone = 'Nomor telepon maksimal 32 karakter.'

    const email = values.email.trim()
    if (email !== '' && !EMAIL_PATTERN.test(email)) errors.email = 'Format email tidak valid.'

    return errors
}

export function toSupplierPayload(values: SupplierFormValues) {
    return {
        code: values.code.trim(),
        name: values.name.trim(),
        contact_person: emptyOrNull(values.contact_person),
        phone: emptyOrNull(values.phone),
        email: emptyOrNull(values.email),
        address: emptyOrNull(values.address),
        is_active: values.is_active,
    }
}

type SupplierFormProps = {
    initialValues: SupplierFormValues
    submitLabel: string
    onSubmit: (values: SupplierFormValues) => Promise<void>
    onCancel: () => void
}

export function SupplierForm({
    initialValues,
    submitLabel,
    onSubmit,
    onCancel,
}: SupplierFormProps) {
    const { values, setValues, errors, formError, isSubmitting, clearFieldError, handleSubmit } =
        useMasterForm<SupplierFormValues>(initialValues, validateSupplier, onSubmit)

    return (
        <form noValidate
            className="space-y-6"
            data-testid="supplier-form"
            onSubmit={(event) => {
                event.preventDefault()
                void handleSubmit()
            }}
        >
            <div className="grid gap-4 md:grid-cols-2">
                <TextInput
                    id="supplier-code"
                    label="Kode supplier"
                    value={values.code}
                    onChange={(value) => {
                        setValues((previous) => ({ ...previous, code: value }))
                        clearFieldError('code')
                    }}
                    placeholder="SUP-001"
                    error={errors.code}
                    disabled={isSubmitting}
                    maxLength={32}
                    required
                    testId="supplier-code-input"
                />
                <TextInput
                    id="supplier-name"
                    label="Nama supplier"
                    value={values.name}
                    onChange={(value) => {
                        setValues((previous) => ({ ...previous, name: value }))
                        clearFieldError('name')
                    }}
                    placeholder="PT Sumber Komputer"
                    error={errors.name}
                    disabled={isSubmitting}
                    maxLength={128}
                    required
                    testId="supplier-name-input"
                />
                <TextInput
                    id="supplier-contact"
                    label="Nama kontak"
                    value={values.contact_person}
                    onChange={(value) => {
                        setValues((previous) => ({ ...previous, contact_person: value }))
                        clearFieldError('contact_person')
                    }}
                    placeholder="Rina"
                    error={errors.contact_person}
                    disabled={isSubmitting}
                    maxLength={128}
                    testId="supplier-contact-input"
                />
                <TextInput
                    id="supplier-phone"
                    label="Telepon"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    value={values.phone}
                    onChange={(value) => {
                        setValues((previous) => ({ ...previous, phone: value }))
                        clearFieldError('phone')
                    }}
                    placeholder="021-5550001"
                    error={errors.phone}
                    disabled={isSubmitting}
                    maxLength={32}
                    testId="supplier-phone-input"
                />
                <TextInput
                    id="supplier-email"
                    label="Email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    value={values.email}
                    onChange={(value) => {
                        setValues((previous) => ({ ...previous, email: value }))
                        clearFieldError('email')
                    }}
                    placeholder="penjualan@supplier.id"
                    error={errors.email}
                    disabled={isSubmitting}
                    className="md:col-span-2"
                    testId="supplier-email-input"
                />
                <TextareaInput
                    id="supplier-address"
                    label="Alamat"
                    value={values.address}
                    onChange={(value) =>
                        setValues((previous) => ({ ...previous, address: value }))
                    }
                    placeholder="Jl. Merdeka 1, Jakarta"
                    rows={2}
                    disabled={isSubmitting}
                    className="md:col-span-2"
                    testId="supplier-address-input"
                />

                <label className="flex items-center gap-2 text-sm md:col-span-2">
                    <Checkbox
                        checked={values.is_active}
                        onCheckedChange={(checked) =>
                            setValues((previous) => ({ ...previous, is_active: checked === true }))
                        }
                        disabled={isSubmitting}
                        aria-label="Supplier aktif"
                        data-testid="supplier-active-input"
                    />
                    Supplier aktif dan bisa dipilih saat membuat pembelian
                </label>
            </div>

            {formError ? <FormAlert testId="supplier-form-error">{formError}</FormAlert> : null}

            <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
                <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
                    Batal
                </Button>
                <Button type="submit" disabled={isSubmitting} data-testid="supplier-submit">
                    {isSubmitting ? 'Menyimpan...' : submitLabel}
                </Button>
            </div>
        </form>
    )
}
