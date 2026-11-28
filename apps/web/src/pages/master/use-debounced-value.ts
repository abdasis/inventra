import { useEffect, useState } from 'react'

/** Menunda nilai sampai pengguna berhenti mengetik selama `delay` milidetik. */
export function useDebouncedValue<TValue>(value: TValue, delay: number): TValue {
    const [debounced, setDebounced] = useState(value)

    useEffect(() => {
        const timer = window.setTimeout(() => setDebounced(value), delay)
        return () => window.clearTimeout(timer)
    }, [value, delay])

    return debounced
}
