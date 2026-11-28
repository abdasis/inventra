import { Link } from 'react-router-dom'

import { Button } from '@/components/ui/button'

export default function NotFoundPage() {
    return (
        <div className="grid min-h-[60svh] place-items-center px-4 text-center">
            <div className="space-y-3">
                <p className="text-[13px] font-medium text-muted-foreground tabular-nums">404</p>
                <h1 className="text-2xl leading-[30px] font-semibold tracking-[-0.16px]">
                    Halaman tidak ditemukan
                </h1>
                <p className="max-w-sm text-sm leading-[21px] text-muted-foreground">
                    Alamat yang dibuka tidak tersedia atau sudah dipindahkan.
                </p>
                <Button size="sm" asChild>
                    <Link to="/">Kembali ke dasbor</Link>
                </Button>
            </div>
        </div>
    )
}
