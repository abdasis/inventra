import type { Role } from '@/types/api'

export type UserFormValues = {
    name: string
    email: string
    role: Role
    isActive: boolean
    password: string
    passwordConfirmation: string
}

export type UserFieldErrors = Partial<Record<'name' | 'email' | 'role' | 'password', string>>
