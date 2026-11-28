import {
    ArchiveIcon,
    ArrowLeftRightIcon,
    BoxesIcon,
    ChartLineData01Icon,
    Clock01Icon,
    DashboardSquare01Icon,
    Delete02Icon,
    HandCoinsIcon,
    Location01Icon,
    PackageIcon,
    RulerIcon,
    ShoppingCart01Icon,
    Tag01Icon,
    TruckDeliveryIcon,
    UserGroupIcon,
    UserSettings01Icon,
    Wrench01Icon,
} from '@hugeicons/core-free-icons'

export type NavItem = {
    label: string
    path: string
    icon: typeof DashboardSquare01Icon
}

export type NavGroup = {
    label: string
    adminOnly?: boolean
    items: NavItem[]
}

export type BreadcrumbItem = {
    label: string
    to?: string
}

export const navGroups: NavGroup[] = [
    {
        label: 'Utama',
        items: [
            { label: 'Dasbor', path: '/', icon: DashboardSquare01Icon },
            { label: 'Pengadaan', path: '/purchases', icon: ShoppingCart01Icon },
            { label: 'Stok Habis Pakai', path: '/stock', icon: ArchiveIcon },
            { label: 'Laporan Inventaris', path: '/reports', icon: ChartLineData01Icon },
        ],
    },
    {
        label: 'Operasional',
        items: [
            { label: 'Penempatan Aset', path: '/assignments', icon: UserGroupIcon },
            { label: 'Peminjaman Aset', path: '/loans', icon: HandCoinsIcon },
            { label: 'Mutasi Aset', path: '/transfers', icon: ArrowLeftRightIcon },
            { label: 'Pemeliharaan Aset', path: '/maintenances', icon: Wrench01Icon },
            { label: 'Penghapusan Aset', path: '/disposals', icon: Delete02Icon },
        ],
    },
    {
        label: 'Master Data',
        adminOnly: true,
        items: [
            { label: 'Kategori', path: '/master/categories', icon: Tag01Icon },
            { label: 'Satuan', path: '/master/units', icon: RulerIcon },
            { label: 'Barang', path: '/master/items', icon: PackageIcon },
            { label: 'Lokasi', path: '/master/locations', icon: Location01Icon },
            { label: 'Karyawan', path: '/master/employees', icon: UserGroupIcon },
            { label: 'Supplier', path: '/master/suppliers', icon: TruckDeliveryIcon },
        ],
    },
    {
        label: 'Administrasi',
        adminOnly: true,
        items: [
            { label: 'Kelola Pengguna', path: '/users', icon: UserSettings01Icon },
            { label: 'Audit Trail', path: '/activity-logs', icon: Clock01Icon },
        ],
    },
]

export const navGroupOrder = navGroups.map((group) => group.label)

export function visibleNavGroups(isAdmin: boolean): NavGroup[] {
    return navGroups.filter((group) => !group.adminOnly || isAdmin)
}

export function isNavItemActive(pathname: string, path: string): boolean {
    return path === '/' ? pathname === '/' : pathname === path || pathname.startsWith(`${path}/`)
}

const dashboardCrumb: BreadcrumbItem = { label: 'Dasbor', to: '/' }

function listCrumbs(label: string, path: string): BreadcrumbItem[] {
    return [dashboardCrumb, { label, to: path }]
}

const staticBreadcrumbs: Record<string, BreadcrumbItem[]> = {
    '/assets/new': [...listCrumbs('Daftar Aset', '/'), { label: 'Tambah Aset' }],
    '/purchases': [dashboardCrumb, { label: 'Pengadaan & Penerimaan' }],
    '/purchases/new': [...listCrumbs('Pengadaan & Penerimaan', '/purchases'), { label: 'Tambah Pembelian' }],
    '/stock': [dashboardCrumb, { label: 'Stok Habis Pakai' }],
    '/assignments': [dashboardCrumb, { label: 'Penempatan Aset' }],
    '/loans': [dashboardCrumb, { label: 'Peminjaman Aset' }],
    '/transfers': [dashboardCrumb, { label: 'Mutasi Aset' }],
    '/maintenances': [dashboardCrumb, { label: 'Pemeliharaan Aset' }],
    '/maintenances/new': [...listCrumbs('Pemeliharaan Aset', '/maintenances'), { label: 'Catat Pemeliharaan' }],
    '/disposals': [dashboardCrumb, { label: 'Penghapusan Aset' }],
    '/disposals/new': [...listCrumbs('Penghapusan Aset', '/disposals'), { label: 'Catat Penghapusan' }],
    '/reports': [dashboardCrumb, { label: 'Laporan Inventaris' }],
    '/reports/print': [...listCrumbs('Laporan Inventaris', '/reports'), { label: 'Cetak Laporan' }],
    '/activity-logs': [dashboardCrumb, { label: 'Audit Trail' }],
    '/users': [dashboardCrumb, { label: 'Kelola Pengguna' }],
    '/users/new': [...listCrumbs('Kelola Pengguna', '/users'), { label: 'Tambah Pengguna' }],
    '/master/categories': [dashboardCrumb, { label: 'Master Data' }, { label: 'Kategori' }],
    '/master/units': [dashboardCrumb, { label: 'Master Data' }, { label: 'Satuan' }],
    '/master/locations': [dashboardCrumb, { label: 'Master Data' }, { label: 'Lokasi' }],
    '/master/items': [dashboardCrumb, { label: 'Master Data' }, { label: 'Barang' }],
    '/master/items/new': [
        dashboardCrumb,
        { label: 'Master Data' },
        { label: 'Barang', to: '/master/items' },
        { label: 'Tambah Barang' },
    ],
    '/master/employees': [dashboardCrumb, { label: 'Master Data' }, { label: 'Karyawan' }],
    '/master/employees/new': [
        dashboardCrumb,
        { label: 'Master Data' },
        { label: 'Karyawan', to: '/master/employees' },
        { label: 'Tambah Karyawan' },
    ],
    '/master/suppliers': [dashboardCrumb, { label: 'Master Data' }, { label: 'Supplier' }],
    '/master/suppliers/new': [
        dashboardCrumb,
        { label: 'Master Data' },
        { label: 'Supplier', to: '/master/suppliers' },
        { label: 'Tambah Supplier' },
    ],
}

/** Breadcrumb untuk rute dinamis; dicek setelah rute statis. */
const dynamicBreadcrumbs: { pattern: RegExp; crumbs: BreadcrumbItem[] }[] = [
    {
        pattern: /^\/assets\/[^/]+$/,
        crumbs: [...listCrumbs('Daftar Aset', '/'), { label: 'Detail Aset' }],
    },
    {
        pattern: /^\/assets\/[^/]+\/edit$/,
        crumbs: [...listCrumbs('Daftar Aset', '/'), { label: 'Ubah Aset' }],
    },
    {
        pattern: /^\/assets\/[^/]+\/label$/,
        crumbs: [...listCrumbs('Daftar Aset', '/'), { label: 'Label QR' }],
    },
    {
        pattern: /^\/purchases\/[^/]+$/,
        crumbs: [...listCrumbs('Pengadaan & Penerimaan', '/purchases'), { label: 'Detail Pembelian' }],
    },
    {
        pattern: /^\/purchases\/[^/]+\/edit$/,
        crumbs: [...listCrumbs('Pengadaan & Penerimaan', '/purchases'), { label: 'Ubah Pembelian' }],
    },
    {
        pattern: /^\/users\/[^/]+\/edit$/,
        crumbs: [...listCrumbs('Kelola Pengguna', '/users'), { label: 'Ubah Pengguna' }],
    },
    {
        pattern: /^\/master\/items\/[^/]+\/edit$/,
        crumbs: [
            dashboardCrumb,
            { label: 'Master Data' },
            { label: 'Barang', to: '/master/items' },
            { label: 'Ubah Barang' },
        ],
    },
    {
        pattern: /^\/master\/employees\/[^/]+\/edit$/,
        crumbs: [
            dashboardCrumb,
            { label: 'Master Data' },
            { label: 'Karyawan', to: '/master/employees' },
            { label: 'Ubah Karyawan' },
        ],
    },
    {
        pattern: /^\/master\/suppliers\/[^/]+\/edit$/,
        crumbs: [
            dashboardCrumb,
            { label: 'Master Data' },
            { label: 'Supplier', to: '/master/suppliers' },
            { label: 'Ubah Supplier' },
        ],
    },
]

export function breadcrumbFor(pathname: string): BreadcrumbItem[] {
    if (pathname === '/') return [{ label: 'Dasbor' }]

    const dynamic = dynamicBreadcrumbs.find((entry) => entry.pattern.test(pathname))
    return (
        staticBreadcrumbs[pathname] ??
        dynamic?.crumbs ?? [dashboardCrumb, { label: 'Halaman tidak ditemukan' }]
    )
}
