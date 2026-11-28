import { TextInput } from '@/components/form/text-input'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { emptyOrNull, type MasterEmployee } from '@/pages/master/master-types'
import { useMasterForm } from '@/pages/master/use-master-form'
import { FormAlert } from '@/pages/shared/form-alert'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export type EmployeeFormValues = {
    employee_number: string
    name: string
    department: string
    position: string
    email: string
    phone: string
    is_active: boolean
}

export const EMPTY_EMPLOYEE_FORM: EmployeeFormValues = {
    employee_number: '',
    name: '',
    department: '',
    position: '',
    email: '',
    phone: '',
    is_active: true,
}

export function toEmployeeFormValues(employee: MasterEmployee): EmployeeFormValues {
    return {
        employee_number: employee.employee_number,
        name: employee.name,
        department: employee.department ?? '',
        position: employee.position ?? '',
        email: employee.email ?? '',
        phone: employee.phone ?? '',
        is_active: Boolean(employee.is_active),
    }
}

function validateEmployee(values: EmployeeFormValues) {
    const errors: Record<string, string> = {}

    if (!values.employee_number.trim()) errors.employee_number = 'Nomor karyawan wajib diisi.'
    else if (values.employee_number.trim().length > 32) {
        errors.employee_number = 'Nomor karyawan maksimal 32 karakter.'
    }

    if (!values.name.trim()) errors.name = 'Nama karyawan wajib diisi.'
    else if (values.name.trim().length > 128) errors.name = 'Nama karyawan maksimal 128 karakter.'

    if (values.department.trim().length > 128) {
        errors.department = 'Departemen maksimal 128 karakter.'
    }
    if (values.position.trim().length > 128) errors.position = 'Jabatan maksimal 128 karakter.'

    const email = values.email.trim()
    if (email !== '' && !EMAIL_PATTERN.test(email)) errors.email = 'Format email tidak valid.'

    if (values.phone.trim().length > 32) errors.phone = 'Nomor telepon maksimal 32 karakter.'

    return errors
}

export function toEmployeePayload(values: EmployeeFormValues) {
    return {
        employee_number: values.employee_number.trim(),
        name: values.name.trim(),
        department: emptyOrNull(values.department),
        position: emptyOrNull(values.position),
        email: emptyOrNull(values.email),
        phone: emptyOrNull(values.phone),
        is_active: values.is_active,
    }
}

type EmployeeFormProps = {
    initialValues: EmployeeFormValues
    submitLabel: string
    onSubmit: (values: EmployeeFormValues) => Promise<void>
    onCancel: () => void
}

export function EmployeeForm({
    initialValues,
    submitLabel,
    onSubmit,
    onCancel,
}: EmployeeFormProps) {
    const { values, setValues, errors, formError, isSubmitting, clearFieldError, handleSubmit } =
        useMasterForm<EmployeeFormValues>(initialValues, validateEmployee, onSubmit)

    return (
        <form noValidate
            className="space-y-6"
            data-testid="employee-form"
            onSubmit={(event) => {
                event.preventDefault()
                void handleSubmit()
            }}
        >
            <div className="grid gap-4 md:grid-cols-2">
                <TextInput
                    id="employee-number"
                    label="Nomor karyawan"
                    value={values.employee_number}
                    onChange={(value) => {
                        setValues((previous) => ({ ...previous, employee_number: value }))
                        clearFieldError('employee_number')
                    }}
                    placeholder="EMP-001"
                    error={errors.employee_number}
                    disabled={isSubmitting}
                    maxLength={32}
                    required
                    testId="employee-number-input"
                />
                <TextInput
                    id="employee-name"
                    label="Nama karyawan"
                    value={values.name}
                    onChange={(value) => {
                        setValues((previous) => ({ ...previous, name: value }))
                        clearFieldError('name')
                    }}
                    placeholder="Ahmad Farhan"
                    error={errors.name}
                    disabled={isSubmitting}
                    maxLength={128}
                    required
                    testId="employee-name-input"
                />
                <TextInput
                    id="employee-department"
                    label="Departemen"
                    value={values.department}
                    onChange={(value) => {
                        setValues((previous) => ({ ...previous, department: value }))
                        clearFieldError('department')
                    }}
                    placeholder="IT"
                    error={errors.department}
                    disabled={isSubmitting}
                    maxLength={128}
                    testId="employee-department-input"
                />
                <TextInput
                    id="employee-position"
                    label="Jabatan"
                    value={values.position}
                    onChange={(value) => {
                        setValues((previous) => ({ ...previous, position: value }))
                        clearFieldError('position')
                    }}
                    placeholder="Developer"
                    error={errors.position}
                    disabled={isSubmitting}
                    maxLength={128}
                    testId="employee-position-input"
                />
                <TextInput
                    id="employee-email"
                    label="Email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    value={values.email}
                    onChange={(value) => {
                        setValues((previous) => ({ ...previous, email: value }))
                        clearFieldError('email')
                    }}
                    placeholder="nama@kantor.id"
                    error={errors.email}
                    disabled={isSubmitting}
                    testId="employee-email-input"
                />
                <TextInput
                    id="employee-phone"
                    label="Telepon"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    value={values.phone}
                    onChange={(value) => {
                        setValues((previous) => ({ ...previous, phone: value }))
                        clearFieldError('phone')
                    }}
                    placeholder="0811000001"
                    error={errors.phone}
                    disabled={isSubmitting}
                    maxLength={32}
                    testId="employee-phone-input"
                />

                <label className="flex items-center gap-2 text-sm md:col-span-2">
                    <Checkbox
                        checked={values.is_active}
                        onCheckedChange={(checked) =>
                            setValues((previous) => ({ ...previous, is_active: checked === true }))
                        }
                        disabled={isSubmitting}
                        aria-label="Karyawan aktif"
                        data-testid="employee-active-input"
                    />
                    Karyawan aktif dan bisa dipilih sebagai pemegang aset
                </label>
            </div>

            {formError ? <FormAlert testId="employee-form-error">{formError}</FormAlert> : null}

            <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
                <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
                    Batal
                </Button>
                <Button type="submit" disabled={isSubmitting} data-testid="employee-submit">
                    {isSubmitting ? 'Menyimpan...' : submitLabel}
                </Button>
            </div>
        </form>
    )
}
