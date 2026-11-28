/**
 * Tipe lintas modul yang mencerminkan kontrak API `/api/v1`.
 * Tipe spesifik satu halaman boleh tinggal di folder halaman masing-masing.
 */

export type PaginationMeta = {
    page: number
    per_page: number
    total: number
    total_pages: number
}

export type AssetStatus = 'available' | 'in_use' | 'maintenance' | 'disposed' | 'on_loan'

export type AssetCondition = 'new' | 'good' | 'fair' | 'damaged'

export type AcquisitionSource = 'purchase' | 'grant' | 'transfer' | 'other'

export type Asset = {
    id: number
    asset_code: string
    name: string
    category_id: number
    category_name: string | null
    location_id: number
    location_name: string | null
    serial_number: string | null
    purchase_date: string | null
    purchase_cost: number
    purchase_cost_formatted: string
    status: AssetStatus
    status_label: string
    condition_level: AssetCondition
    condition_label: string
    assigned_to: string | null
    notes: string | null
    item_id: number | null
    item_name: string | null
    acquisition_source: AcquisitionSource
    acquisition_source_label: string
    purchase_reference: string | null
    warranty_expiry: string | null
    photo_path: string | null
    document_path: string | null
}

export type AssetMovement = {
    id: number
    asset_id: number
    asset_code: string
    asset_name: string
    movement_type: string
    movement_type_label?: string
    from_location_id: number | null
    from_location_name: string | null
    to_location_id: number | null
    to_location_name: string | null
    actor_name: string | null
    recipient_name: string | null
    notes: string | null
    created_at: string
}

export type DashboardStats = {
    total_assets: number
    total_valuation: number
    total_valuation_formatted: string
    count_available: number
    count_in_use: number
    count_maintenance: number
    count_disposed: number
}

export type StatsResponse = {
    data: {
        stats: DashboardStats
        recent_movements: AssetMovement[]
    }
}

export type Category = {
    id: number
    code: string
    name: string
    description: string | null
    parent_id: number | null
    created_at: string
}

export type Unit = {
    id: number
    code: string
    name: string
    description: string | null
    created_at: string
}

export type Location = {
    id: number
    code: string
    name: string
    building: string | null
    floor: string | null
    created_at: string
}

export type ItemType = 'asset' | 'consumable'

export type Item = {
    id: number
    code: string
    name: string
    brand: string | null
    model: string | null
    specification: string | null
    category_id: number
    category_name: string | null
    unit_id: number
    unit_name: string | null
    item_type: ItemType
    item_type_label: string
    minimum_stock: number
    description: string | null
}

export type Employee = {
    id: number
    employee_number: string
    name: string
    department: string | null
    position: string | null
    email: string | null
    phone: string | null
    is_active: boolean
    created_at: string
    updated_at: string
}

export type Supplier = {
    id: number
    code: string
    name: string
    contact_person: string | null
    phone: string | null
    email: string | null
    address: string | null
    is_active: boolean
    created_at: string
    updated_at: string
}

export type PurchaseStatus = 'draft' | 'partial' | 'received' | 'cancelled'

export type Purchase = {
    id: number
    purchase_number: string
    supplier_id: number
    supplier_name: string | null
    purchase_date: string
    status: PurchaseStatus
    status_label: string
    reference: string | null
    notes: string | null
    total_amount: number
    total_amount_formatted: string
    item_count: number
    quantity_ordered: number
    quantity_received: number
    created_by_name: string | null
    received_at: string | null
    cancelled_at: string | null
    cancel_reason: string | null
    created_at: string
}

export type PurchaseItem = {
    id: number
    purchase_id: number
    item_id: number
    item_code: string
    item_name: string
    item_type: ItemType
    unit_name: string | null
    quantity_ordered: number
    quantity_received: number
    quantity_rejected: number
    quantity_outstanding: number
    unit_price: number
    unit_price_formatted: string
    subtotal: number
    subtotal_formatted: string
    notes: string | null
}

export type PurchaseDetail = Purchase & {
    items: PurchaseItem[]
}

export type StockBalance = {
    item_id: number
    item_code: string
    item_name: string
    category_name: string | null
    unit_name: string | null
    quantity: number
    minimum_stock: number
    is_low: boolean
    updated_at: string | null
}

export type StockMovementType = 'in' | 'out' | 'adjustment'

export type StockMovement = {
    id: number
    item_id: number
    item_code: string
    item_name: string
    movement_type: StockMovementType
    movement_type_label: string
    quantity: number
    balance_after: number
    reference_type: string | null
    reference_id: string | null
    department: string | null
    employee_id: number | null
    employee_name: string | null
    reason: string | null
    notes: string | null
    actor_name: string | null
    created_at: string
}

export type CustodyStatus = 'active' | 'returned'

export type Assignment = {
    id: number
    asset_id: number
    asset_code: string
    asset_name: string
    employee_id: number
    employee_name: string
    location_id: number
    location_name: string
    assigned_at: string
    returned_at: string | null
    condition_out: AssetCondition
    condition_out_label: string
    condition_in: AssetCondition | null
    condition_in_label: string | null
    handed_by_name: string | null
    received_by_name: string | null
    status: CustodyStatus
    status_label: string
    notes: string | null
}

export type Loan = {
    id: number
    asset_id: number
    asset_code: string
    asset_name: string
    employee_id: number
    employee_name: string
    location_id: number
    location_name: string
    loaned_at: string
    due_at: string | null
    returned_at: string | null
    is_overdue: boolean
    condition_out: AssetCondition
    condition_out_label: string
    condition_in: AssetCondition | null
    condition_in_label: string | null
    handed_by_name: string | null
    received_by_name: string | null
    purpose: string | null
    status: CustodyStatus
    status_label: string
    notes: string | null
}

export type TransferStatus = 'pending' | 'completed' | 'cancelled'

export type Transfer = {
    id: number
    asset_id: number
    asset_code: string
    asset_name: string
    from_location_id: number
    from_location_name: string
    to_location_id: number
    to_location_name: string
    from_holder_name: string | null
    to_holder_name: string | null
    transfer_date: string
    reason: string | null
    status: TransferStatus
    status_label: string
    executed_by_name: string | null
    completed_at: string | null
    cancelled_at: string | null
    cancel_reason: string | null
    notes: string | null
}

export type MaintenanceType = 'preventive' | 'corrective' | 'inspection'

export type MaintenanceStatus = 'ongoing' | 'completed' | 'cancelled'

export type Maintenance = {
    id: number
    asset_id: number
    asset_code: string
    asset_name: string
    maintenance_type: MaintenanceType
    maintenance_type_label: string
    maintenance_date: string
    vendor: string | null
    cost: number
    cost_formatted: string
    damage_description: string | null
    work_result: string | null
    next_schedule: string | null
    status: MaintenanceStatus
    status_label: string
    performed_by_name: string | null
    completed_at: string | null
    notes: string | null
}

export type DisposalMethod = 'sold' | 'donated' | 'destroyed' | 'written_off'

export type Disposal = {
    id: number
    asset_id: number
    asset_code: string
    asset_name: string
    category_name: string | null
    disposal_date: string
    reason: string
    method: DisposalMethod
    method_label: string
    book_value: number
    book_value_formatted: string
    document_reference: string | null
    approved_by_name: string | null
    executed_by_name: string | null
    notes: string | null
}

export type ActivityLog = {
    id: number
    user_id: number | null
    user_name: string | null
    action: string
    action_label: string
    subject_type: string | null
    subject_id: number | null
    description: string
    ip_address: string | null
    created_at: string
    created_at_formatted: string
}

export type ReportSummary = {
    assets_total: number
    assets_by_status: {
        status: AssetStatus
        status_label: string
        count: number
        percentage: number
    }[]
    total_valuation: number
    total_valuation_formatted: string
    top_categories: {
        category_name: string
        count: number
        percentage: number
    }[]
    low_stock_items: number
    active_loans: number
    overdue_loans: number
    maintenance_cost_this_year: number
    maintenance_cost_this_year_formatted: string
    disposals_this_year: number
    active_users: number
    activity_last_7_days: number
}
