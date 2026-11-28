import type { PropsWithChildren } from 'react'
import { Link } from 'react-router-dom'

import { EmptyState } from '@/components/empty-state'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useAuth } from '@/lib/auth'

/** Gerbang halaman administratif. Staff tetap melihat shell, bukan halaman kosong. */
export function RequireAdmin({ children }: PropsWithChildren) {
    const { isAdmin } = useAuth()

    if (!isAdmin) {
        return (
            <Card>
                <EmptyState
                    title="Akses terbatas"
                    description="Halaman ini hanya dapat dibuka oleh administrator."
                    action={
                        <Button variant="outline" size="sm" asChild>
                            <Link to="/">Kembali ke dasbor</Link>
                        </Button>
                    }
                />
            </Card>
        )
    }

    return <>{children}</>
}
