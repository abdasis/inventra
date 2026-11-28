import { HugeiconsIcon } from '@hugeicons/react'
import {
    Delete02Icon,
    PauseCircleIcon,
    PencilEdit01Icon,
    PlayCircleIcon,
    PlusSignIcon,
} from '@hugeicons/core-free-icons'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

import { DataTable } from '@/components/datatable/data-table'
import type { DataTableColumn } from '@/components/datatable/types'
import { EmptyState } from '@/components/empty-state'
import { PageHeader } from '@/components/page-header'
import { RoleBadge } from '@/components/status-badge'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { api, ApiError } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { SuccessAlert } from '@/pages/shared/form-alert'
import { DeleteUserDialog } from '@/pages/users/delete-dialog'
import { ToggleActiveDialog } from '@/pages/users/toggle-active-dialog'
import type { ApiEnvelope, User } from '@/types/api'

type DialogKind = 'toggle' | 'delete' | null

type UsersLocationState = {
    message?: string
}

export default function UsersPage() {
    const { user: currentUser } = useAuth()
    const location = useLocation()
    const navigate = useNavigate()

    const [users, setUsers] = useState<User[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [version, setVersion] = useState(0)
    const [search, setSearch] = useState('')
    const [dialog, setDialog] = useState<DialogKind>(null)
    const [selectedUser, setSelectedUser] = useState<User | null>(null)
    const [isPending, setIsPending] = useState(false)
    const [actionError, setActionError] = useState<string | null>(null)
    const [message, setMessage] = useState<string | null>(
        () => (location.state as UsersLocationState | null)?.message ?? null
    )

    const reload = useCallback(() => setVersion((current) => current + 1), [])

    useEffect(() => {
        const controller = new AbortController()
        setIsLoading(true)
        setError(null)

        api.get<ApiEnvelope<User[]>>('/users', controller.signal)
            .then((response) => {
                if (controller.signal.aborted) return
                setUsers(response.data)
                setIsLoading(false)
            })
            .catch((caught: unknown) => {
                if (controller.signal.aborted) return
                setError(
                    caught instanceof ApiError
                        ? caught.message
                        : 'Gagal memuat data pengguna. Coba lagi ya.'
                )
                setIsLoading(false)
            })

        return () => controller.abort()
    }, [version])

    useEffect(() => {
        if (location.state) navigate(location.pathname, { replace: true, state: null })
    }, [location.pathname, location.state, navigate])

    const filteredUsers = useMemo(() => {
        const needle = search.trim().toLowerCase()
        if (!needle) return users

        return users.filter((user) =>
            [user.name, user.email, user.role_label, user.status_label].some((value) =>
                (value ?? '').toLowerCase().includes(needle)
            )
        )
    }, [search, users])

    const openDialog = (kind: Exclude<DialogKind, null>, user: User) => {
        setSelectedUser(user)
        setDialog(kind)
        setActionError(null)
    }

    const closeDialog = (open: boolean) => {
        if (open) return
        setDialog(null)
        setSelectedUser(null)
        setActionError(null)
    }

    const runAction = async (request: () => Promise<unknown>, successMessage: string) => {
        setIsPending(true)
        setActionError(null)

        try {
            await request()
            setDialog(null)
            setSelectedUser(null)
            setMessage(successMessage)
            reload()
        } catch (caught) {
            setActionError(
                caught instanceof ApiError
                    ? caught.message
                    : 'Operasi gagal dilakukan. Coba lagi ya.'
            )
        } finally {
            setIsPending(false)
        }
    }

    const confirmToggle = () => {
        if (!selectedUser) return
        const user = selectedUser

        void runAction(
            () => api.post<ApiEnvelope<User>>(`/users/${user.id}/toggle-active`),
            user.is_active
                ? 'Pengguna berhasil dinonaktifkan.'
                : 'Pengguna berhasil diaktifkan kembali.'
        )
    }

    const confirmDelete = () => {
        if (!selectedUser) return
        const user = selectedUser

        void runAction(
            () => api.del<void>(`/users/${user.id}`),
            'Pengguna berhasil dihapus.'
        )
    }

    const columns: DataTableColumn<User>[] = [
        {
            id: 'identity',
            header: 'Nama & email',
            sortLabel: 'nama pengguna',
            sortValue: (user) => user.name,
            cell: (user) => (
                <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                        <span className="truncate text-sm font-medium">{user.name}</span>
                        {user.id === currentUser?.id ? (
                            <Badge variant="neutral" data-testid={`user-self-badge-${user.id}`}>
                                Anda
                            </Badge>
                        ) : null}
                    </div>
                    <span className="block truncate text-[12px] leading-4 text-muted-foreground">
                        {user.email}
                    </span>
                </div>
            ),
        },
        {
            id: 'role',
            header: 'Peran',
            sortValue: (user) => user.role,
            cell: (user) => <RoleBadge role={user.role} label={user.role_label} />,
        },
        {
            id: 'status',
            header: 'Status',
            sortValue: (user) => (user.is_active ? 1 : 0),
            cell: (user) => (
                <Badge
                    variant={user.is_active ? 'success' : 'neutral'}
                    data-testid={`user-status-${user.is_active ? 'active' : 'inactive'}`}
                >
                    {user.status_label}
                </Badge>
            ),
        },
        {
            id: 'last-login',
            header: 'Login terakhir',
            sortValue: (user) => user.last_login_at ?? '',
            cell: (user) => (
                <span className="text-[13px] text-muted-foreground tabular-nums">
                    {user.last_login_formatted || 'Belum pernah masuk'}
                </span>
            ),
        },
        {
            id: 'actions',
            header: 'Aksi',
            align: 'right',
            cell: (user) => {
                const isSelf = user.id === currentUser?.id
                const disabled = isSelf || isPending

                return (
                    <div className="flex flex-wrap items-center justify-end gap-1">
                        <Button variant="ghost" size="xs" asChild>
                            <Link to={`/users/${user.id}/edit`} data-testid={`user-edit-${user.id}`}>
                                <HugeiconsIcon icon={PencilEdit01Icon} aria-hidden />
                                Ubah
                            </Link>
                        </Button>
                        <Button
                            variant="ghost"
                            size="xs"
                            onClick={() => openDialog('toggle', user)}
                            disabled={disabled}
                            title={
                                isSelf
                                    ? 'Tidak dapat mengubah status akun sendiri'
                                    : 'Ubah status aktif pengguna'
                            }
                            data-testid={`user-toggle-${user.id}`}
                        >
                            <HugeiconsIcon
                                icon={user.is_active ? PauseCircleIcon : PlayCircleIcon}
                                aria-hidden
                            />
                            {user.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                        </Button>
                        <Button
                            variant="ghost"
                            size="xs"
                            className="text-destructive"
                            onClick={() => openDialog('delete', user)}
                            disabled={disabled}
                            title={
                                isSelf ? 'Tidak dapat menghapus akun sendiri' : 'Hapus pengguna'
                            }
                            data-testid={`user-delete-${user.id}`}
                        >
                            <HugeiconsIcon icon={Delete02Icon} aria-hidden />
                            Hapus
                        </Button>
                    </div>
                )
            },
        },
    ]

    return (
        <div className="space-y-4">
            <PageHeader
                title="Kelola Pengguna"
                description="Atur akun administrator dan staf yang dapat mengakses sistem."
                actions={
                    <Button asChild>
                        <Link to="/users/new" data-testid="user-add">
                            <HugeiconsIcon icon={PlusSignIcon} aria-hidden />
                            Tambah Pengguna
                        </Link>
                    </Button>
                }
            />

            {message ? <SuccessAlert testId="users-success">{message}</SuccessAlert> : null}

            <DataTable
                columns={columns}
                data={filteredUsers}
                rowKey={(user) => user.id}
                rowTestId={(user) => `user-row-${user.id}`}
                isLoading={isLoading}
                error={error}
                onRetry={reload}
                search={{
                    value: search,
                    onChange: setSearch,
                    placeholder: 'Cari nama, email, atau peran...',
                    label: 'Cari pengguna',
                }}
                emptyState={
                    search ? (
                        <EmptyState
                            title="Tidak ada hasil"
                            description="Coba ubah kata kunci pencarian."
                            action={
                                <Button variant="outline" size="sm" onClick={() => setSearch('')}>
                                    Hapus pencarian
                                </Button>
                            }
                        />
                    ) : (
                        <EmptyState
                            title="Belum ada pengguna"
                            description="Tambahkan akun pengguna untuk membantu pengelolaan inventaris."
                            action={
                                <Button size="sm" asChild>
                                    <Link to="/users/new">Tambah pengguna</Link>
                                </Button>
                            }
                        />
                    )
                }
            />

            <ToggleActiveDialog
                user={selectedUser}
                open={dialog === 'toggle'}
                isPending={isPending}
                error={dialog === 'toggle' ? actionError : null}
                onOpenChange={closeDialog}
                onConfirm={confirmToggle}
            />

            <DeleteUserDialog
                user={selectedUser}
                open={dialog === 'delete'}
                isPending={isPending}
                error={dialog === 'delete' ? actionError : null}
                onOpenChange={closeDialog}
                onConfirm={confirmDelete}
            />
        </div>
    )
}
