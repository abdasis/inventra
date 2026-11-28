export type ApiMeta = {
    count?: number
}

export type ApiEnvelope<TData> = {
    data: TData
    meta?: ApiMeta
}

export type ApiFieldErrors = Record<string, string>

export type ApiErrorBody = {
    error: {
        code: string
        message: string
        fields?: ApiFieldErrors
    }
}

export type Role = 'admin' | 'staff'

export type User = {
    id: number
    name: string
    email: string
    role: Role
    is_active: boolean
    last_login_at: string | null
    created_at: string | null
    updated_at: string | null
    role_label: string | null
    status_label: string
    last_login_formatted: string | null
}

export type LoginResponse = {
    data: {
        token: string
        user: User
    }
}

export type MeResponse = {
    data: {
        user: User
    }
}
