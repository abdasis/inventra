import type { ApiErrorBody, ApiFieldErrors } from '@/types/api'

const API_BASE = '/api/v1'
const TOKEN_STORAGE_KEY = 'inventra_token'

let unauthorizedHandler: (() => void) | null = null

export function getStoredToken(): string | null {
    try {
        return localStorage.getItem(TOKEN_STORAGE_KEY)
    } catch {
        return null
    }
}

export function setStoredToken(token: string | null) {
    try {
        if (token) localStorage.setItem(TOKEN_STORAGE_KEY, token)
        else localStorage.removeItem(TOKEN_STORAGE_KEY)
    } catch {
        // Penyimpanan token bersifat opsional; sesi tetap berjalan selama halaman terbuka.
    }
}

export function setUnauthorizedHandler(handler: (() => void) | null) {
    unauthorizedHandler = handler
}

export class ApiError extends Error {
    readonly code: string
    readonly fields?: ApiFieldErrors
    readonly status: number

    constructor(status: number, code: string, message: string, fields?: ApiFieldErrors) {
        super(message)
        this.name = 'ApiError'
        this.status = status
        this.code = code
        this.fields = fields
    }
}

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

type RequestOptions = {
    method?: HttpMethod
    body?: unknown
    signal?: AbortSignal
    headers?: Record<string, string>
    skipUnauthorizedHandler?: boolean
}

async function readJson(response: Response): Promise<unknown> {
    const contentType = response.headers.get('content-type') ?? ''
    if (!contentType.includes('application/json')) return null
    return response.json() as Promise<unknown>
}

function toApiError(status: number, payload: unknown): ApiError {
    const detail = (payload as ApiErrorBody | null)?.error
    return new ApiError(
        status,
        detail?.code ?? 'internal_error',
        detail?.message ?? 'Terjadi kesalahan. Coba lagi ya.',
        detail?.fields
    )
}

export async function apiRequest<TData>(path: string, options: RequestOptions = {}): Promise<TData> {
    const method = options.method ?? 'GET'
    const headers: Record<string, string> = { Accept: 'application/json', ...options.headers }
    const token = getStoredToken()

    if (options.body !== undefined) headers['Content-Type'] = 'application/json'
    if (token) headers.Authorization = `Bearer ${token}`

    const response = await fetch(`${API_BASE}${path}`, {
        method,
        headers,
        body: options.body === undefined ? undefined : JSON.stringify(options.body),
        signal: options.signal,
    })

    if (
        response.status === 401 &&
        !options.skipUnauthorizedHandler &&
        !path.startsWith('/auth/login')
    ) {
        unauthorizedHandler?.()
    }

    const payload = await readJson(response)

    if (!response.ok) throw toApiError(response.status, payload)
    if (response.status === 204) return undefined as TData

    return payload as TData
}

export const api = {
    get: <TData>(path: string, signal?: AbortSignal) => apiRequest<TData>(path, { signal }),
    post: <TData>(
        path: string,
        body?: unknown,
        options?: Pick<RequestOptions, 'skipUnauthorizedHandler'>
    ) => apiRequest<TData>(path, { method: 'POST', body, ...options }),
    put: <TData>(path: string, body?: unknown) =>
        apiRequest<TData>(path, { method: 'PUT', body }),
    patch: <TData>(path: string, body?: unknown) =>
        apiRequest<TData>(path, { method: 'PATCH', body }),
    del: <TData>(path: string) => apiRequest<TData>(path, { method: 'DELETE' }),
}

export function buildQuery(params: Record<string, string | number | null | undefined>): string {
    const search = new URLSearchParams()

    for (const [key, value] of Object.entries(params)) {
        if (value === null || value === undefined || value === '') continue
        search.set(key, String(value))
    }

    const query = search.toString()
    return query ? `?${query}` : ''
}

function filenameFromDisposition(disposition: string | null, fallback: string): string {
    if (!disposition) return fallback

    const match = /filename\*?=(?:UTF-8'')?"?([^";]+)"?/i.exec(disposition)
    return match?.[1] ? decodeURIComponent(match[1]) : fallback
}

/** Unduh CSV/berkas dari API dengan header Authorization, lalu simpan lewat anchor sementara. */
export async function downloadFile(path: string, fallbackName: string): Promise<void> {
    const token = getStoredToken()
    const response = await fetch(`${API_BASE}${path}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    })

    if (!response.ok) {
        if (response.status === 401) unauthorizedHandler?.()
        throw toApiError(response.status, await readJson(response))
    }

    const blob = await response.blob()
    const objectUrl = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = objectUrl
    anchor.download = filenameFromDisposition(
        response.headers.get('content-disposition'),
        fallbackName
    )
    document.body.append(anchor)
    anchor.click()
    anchor.remove()
    URL.revokeObjectURL(objectUrl)
}
