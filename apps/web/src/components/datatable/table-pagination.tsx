import { useId } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
    ArrowLeft01Icon,
    ArrowLeftDoubleIcon,
    ArrowRight01Icon,
    ArrowRightDoubleIcon,
} from '@hugeicons/core-free-icons'

import { Button } from '@/components/ui/button'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'

const PAGE_SIZES = [10, 25, 50, 100]

type TablePaginationProps = {
    page: number
    perPage: number
    total: number
    disabled: boolean
    onPageChange: (page: number) => void
    onPerPageChange: (perPage: number) => void
}

export function TablePagination({
    page,
    perPage,
    total,
    disabled,
    onPageChange,
    onPerPageChange,
}: TablePaginationProps) {
    const sizeId = useId()
    const lastPage = Math.max(Math.ceil(total / perPage), 1)
    const start = total === 0 ? 0 : (page - 1) * perPage + 1
    const end = Math.min(page * perPage, total)

    return (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[13px] leading-[19.5px] text-muted-foreground">
                Menampilkan <span className="tabular-nums">{start}</span>–
                <span className="tabular-nums">{end}</span> dari{' '}
                <span className="tabular-nums">{total}</span> baris
            </p>

            <div className="flex flex-wrap items-center gap-2">
                <label
                    htmlFor={sizeId}
                    className="text-[13px] leading-[19.5px] text-muted-foreground"
                >
                    Baris
                </label>
                <Select value={String(perPage)} onValueChange={(value) => onPerPageChange(Number(value))}>
                    <SelectTrigger
                        id={sizeId}
                        aria-label="Jumlah baris per halaman"
                        className="h-8 w-20 text-[13px]"
                        disabled={disabled}
                    >
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {PAGE_SIZES.map((size) => (
                            <SelectItem key={size} value={String(size)}>
                                {size}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>

                <div className="flex items-center gap-1">
                    <Button
                        variant="outline"
                        size="icon-sm"
                        aria-label="Halaman pertama"
                        disabled={disabled || page <= 1}
                        onClick={() => onPageChange(1)}
                    >
                        <HugeiconsIcon icon={ArrowLeftDoubleIcon} size={16} />
                    </Button>
                    <Button
                        variant="outline"
                        size="icon-sm"
                        aria-label="Halaman sebelumnya"
                        disabled={disabled || page <= 1}
                        onClick={() => onPageChange(page - 1)}
                    >
                        <HugeiconsIcon icon={ArrowLeft01Icon} size={16} />
                    </Button>

                    <p
                        className="px-1 text-[13px] leading-[19.5px] text-muted-foreground tabular-nums"
                        aria-live="polite"
                    >
                        {page} / {lastPage}
                    </p>

                    <Button
                        variant="outline"
                        size="icon-sm"
                        aria-label="Halaman berikutnya"
                        disabled={disabled || page >= lastPage}
                        onClick={() => onPageChange(page + 1)}
                    >
                        <HugeiconsIcon icon={ArrowRight01Icon} size={16} />
                    </Button>
                    <Button
                        variant="outline"
                        size="icon-sm"
                        aria-label="Halaman terakhir"
                        disabled={disabled || page >= lastPage}
                        onClick={() => onPageChange(lastPage)}
                    >
                        <HugeiconsIcon icon={ArrowRightDoubleIcon} size={16} />
                    </Button>
                </div>
            </div>
        </div>
    )
}
