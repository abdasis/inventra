import { Badge } from '@/components/ui/badge'
import {
    ASSET_CONDITION_LABELS,
    ASSET_STATUS_LABELS,
    USER_ROLE_LABELS,
} from '@/lib/format'
import { cn } from '@/lib/utils'
import type {
    AssetCondition,
    AssetStatus,
    CustodyStatus,
    MaintenanceStatus,
    PurchaseStatus,
    TransferStatus,
} from '@/types/domain'
import type { Role } from '@/types/api'

type BadgeVariant = 'neutral' | 'blue' | 'warning' | 'success' | 'destructive' | 'orange'

const ASSET_VARIANTS: Record<AssetStatus, BadgeVariant> = {
    available: 'success',
    in_use: 'blue',
    maintenance: 'warning',
    disposed: 'neutral',
    on_loan: 'orange',
}

const CONDITION_VARIANTS: Record<AssetCondition, BadgeVariant> = {
    new: 'blue',
    good: 'success',
    fair: 'warning',
    damaged: 'destructive',
}

const CUSTODY_VARIANTS: Record<CustodyStatus, BadgeVariant> = {
    active: 'blue',
    returned: 'neutral',
}

const PURCHASE_VARIANTS: Record<PurchaseStatus, BadgeVariant> = {
    draft: 'neutral',
    partial: 'warning',
    received: 'success',
    cancelled: 'destructive',
}

const TRANSFER_VARIANTS: Record<TransferStatus, BadgeVariant> = {
    pending: 'warning',
    completed: 'success',
    cancelled: 'destructive',
}

const MAINTENANCE_VARIANTS: Record<MaintenanceStatus, BadgeVariant> = {
    ongoing: 'blue',
    completed: 'success',
    cancelled: 'destructive',
}

export function AssetStatusBadge({
    status,
    label,
}: {
    status: AssetStatus
    label?: string | null
}) {
    return (
        <Badge variant={ASSET_VARIANTS[status]} data-testid={`asset-status-${status}`}>
            {label ?? ASSET_STATUS_LABELS[status] ?? status}
        </Badge>
    )
}

export function AssetConditionBadge({
    condition,
    label,
}: {
    condition: AssetCondition
    label?: string | null
}) {
    return (
        <Badge variant={CONDITION_VARIANTS[condition]} data-testid={`asset-condition-${condition}`}>
            {label ?? ASSET_CONDITION_LABELS[condition] ?? condition}
        </Badge>
    )
}

export function CustodyStatusBadge({ status, label }: { status: CustodyStatus; label?: string | null }) {
    return (
        <Badge variant={CUSTODY_VARIANTS[status]} data-testid={`custody-status-${status}`}>
            {label ?? (status === 'active' ? 'Aktif' : 'Dikembalikan')}
        </Badge>
    )
}

export function PurchaseStatusBadge({
    status,
    label,
}: {
    status: PurchaseStatus
    label?: string | null
}) {
    return (
        <Badge variant={PURCHASE_VARIANTS[status]} data-testid={`purchase-status-${status}`}>
            {label ?? status}
        </Badge>
    )
}

export function TransferStatusBadge({
    status,
    label,
}: {
    status: TransferStatus
    label?: string | null
}) {
    return (
        <Badge variant={TRANSFER_VARIANTS[status]} data-testid={`transfer-status-${status}`}>
            {label ?? status}
        </Badge>
    )
}

export function MaintenanceStatusBadge({
    status,
    label,
}: {
    status: MaintenanceStatus
    label?: string | null
}) {
    return (
        <Badge variant={MAINTENANCE_VARIANTS[status]} data-testid={`maintenance-status-${status}`}>
            {label ?? status}
        </Badge>
    )
}

export function RoleBadge({ role, label, className }: { role: Role; label?: string | null; className?: string }) {
    return (
        <Badge
            variant={role === 'admin' ? 'blue' : 'neutral'}
            data-testid={`user-role-${role}`}
            className={cn(className)}
        >
            {label ?? USER_ROLE_LABELS[role] ?? role}
        </Badge>
    )
}
