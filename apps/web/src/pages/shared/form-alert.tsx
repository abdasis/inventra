import type { ReactNode } from 'react'

export function FormAlert({ children, testId }: { children: ReactNode; testId?: string }) {
    return (
        <p
            role="alert"
            data-testid={testId}
            className="rounded-md border border-destructive/25 bg-destructive/10 px-3 py-2 text-xs leading-4 text-destructive"
        >
            {children}
        </p>
    )
}

export function SuccessAlert({ children, testId }: { children: ReactNode; testId?: string }) {
    return (
        <p
            role="status"
            data-testid={testId}
            className="rounded-md border border-success/25 bg-success/10 px-3 py-2 text-xs leading-4 text-success"
        >
            {children}
        </p>
    )
}
