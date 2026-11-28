import { SelectInput } from '@/components/form/select-input'
import { TextInput } from '@/components/form/text-input'
import type { ApiFieldErrors } from '@/types/api'
import type { Employee } from '@/types/domain'

type HolderSelectProps = {
    idPrefix: string
    employeeLabel: string
    nameLabel: string
    nameFieldKey: 'received_by_name' | 'borrower_name'
    holder: string
    onHolderChange: (value: string) => void
    holderName: string
    onHolderNameChange: (value: string) => void
    employees: Employee[]
    errors: ApiFieldErrors
    disabled?: boolean
}

/** Pemegang dari daftar karyawan aktif, atau nama bebas saat bukan karyawan. */
export function HolderSelect({
    idPrefix,
    employeeLabel,
    nameLabel,
    nameFieldKey,
    holder,
    onHolderChange,
    holderName,
    onHolderNameChange,
    employees,
    errors,
    disabled,
}: HolderSelectProps) {
    const options = [
        ...employees.map((employee) => ({
            value: `emp:${employee.id}`,
            label: employee.department ? `${employee.name} — ${employee.department}` : employee.name,
        })),
        { value: 'free', label: 'Bukan karyawan (isi nama manual)' },
    ]

    return (
        <>
            <SelectInput
                id={`${idPrefix}-holder`}
                label={employeeLabel}
                value={holder}
                onChange={onHolderChange}
                options={options}
                placeholder={`Pilih ${employeeLabel.toLowerCase()}`}
                error={
                    errors.employee_id ??
                    errors.holder ??
                    (holder === 'free' ? undefined : errors[nameFieldKey])
                }
                disabled={disabled}
                required
                testId={`${idPrefix}-holder`}
            />

            {holder === 'free' ? (
                <TextInput
                    id={`${idPrefix}-holder-name`}
                    label={nameLabel}
                    value={holderName}
                    onChange={onHolderNameChange}
                    placeholder="Nama lengkap"
                    error={errors[nameFieldKey]}
                    disabled={disabled}
                    required
                    testId={`${idPrefix}-holder-name`}
                />
            ) : null}
        </>
    )
}
