import { BrowserRouter, Outlet, Route, Routes } from 'react-router-dom'

import { RequireAuth } from '@/components/require-auth'
import { RequireAdmin } from '@/components/require-role'
import { AppLayout } from '@/layouts/app-layout'
import { AuthProvider } from '@/lib/auth'
import ActivityLogsPage from '@/pages/activity-logs'
import AssetDetailPage from '@/pages/assets/detail'
import AssetEditPage from '@/pages/assets/edit'
import AssetLabelPage from '@/pages/assets/label'
import AssetCreatePage from '@/pages/assets/new'
import AssignmentsPage from '@/pages/assignments'
import LoginPage from '@/pages/auth/login'
import DashboardPage from '@/pages/dashboard'
import DisposalsPage from '@/pages/disposals'
import DisposalCreatePage from '@/pages/disposals/new'
import LoansPage from '@/pages/loans'
import MaintenancesPage from '@/pages/maintenances'
import MaintenanceCreatePage from '@/pages/maintenances/new'
import CategoriesPage from '@/pages/master/categories'
import EmployeeCreatePage from '@/pages/master/employees/new'
import EmployeeEditPage from '@/pages/master/employees/edit'
import EmployeesPage from '@/pages/master/employees'
import ItemCreatePage from '@/pages/master/items/new'
import ItemEditPage from '@/pages/master/items/edit'
import ItemsPage from '@/pages/master/items'
import LocationsPage from '@/pages/master/locations'
import SupplierCreatePage from '@/pages/master/suppliers/new'
import SupplierEditPage from '@/pages/master/suppliers/edit'
import SuppliersPage from '@/pages/master/suppliers'
import UnitsPage from '@/pages/master/units'
import NotFoundPage from '@/pages/not-found'
import PurchaseDetailPage from '@/pages/purchases/detail'
import PurchaseEditPage from '@/pages/purchases/edit'
import PurchasesPage from '@/pages/purchases'
import PurchaseCreatePage from '@/pages/purchases/new'
import ReportsPage from '@/pages/reports'
import ReportPrintPage from '@/pages/reports/print'
import StockPage from '@/pages/stock'
import TransfersPage from '@/pages/transfers'
import UserEditPage from '@/pages/users/edit'
import UsersPage from '@/pages/users'
import UserCreatePage from '@/pages/users/new'

function ProtectedShell() {
    return (
        <RequireAuth>
            <AppLayout>
                <Outlet />
            </AppLayout>
        </RequireAuth>
    )
}

export default function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Routes>
                    <Route path="/login" element={<LoginPage />} />

                    <Route element={<ProtectedShell />}>
                        <Route index element={<DashboardPage />} />

                        <Route path="assets/new" element={<AssetCreatePage />} />
                        <Route path="assets/:id" element={<AssetDetailPage />} />
                        <Route path="assets/:id/edit" element={<AssetEditPage />} />

                        <Route path="purchases" element={<PurchasesPage />} />
                        <Route
                            path="purchases/new"
                            element={
                                <RequireAdmin>
                                    <PurchaseCreatePage />
                                </RequireAdmin>
                            }
                        />
                        <Route
                            path="purchases/:id/edit"
                            element={
                                <RequireAdmin>
                                    <PurchaseEditPage />
                                </RequireAdmin>
                            }
                        />
                        <Route path="purchases/:id" element={<PurchaseDetailPage />} />

                        <Route path="stock" element={<StockPage />} />

                        <Route path="assignments" element={<AssignmentsPage />} />
                        <Route path="loans" element={<LoansPage />} />
                        <Route path="transfers" element={<TransfersPage />} />

                        <Route path="maintenances" element={<MaintenancesPage />} />
                        <Route
                            path="maintenances/new"
                            element={
                                <RequireAdmin>
                                    <MaintenanceCreatePage />
                                </RequireAdmin>
                            }
                        />

                        <Route path="disposals" element={<DisposalsPage />} />
                        <Route
                            path="disposals/new"
                            element={
                                <RequireAdmin>
                                    <DisposalCreatePage />
                                </RequireAdmin>
                            }
                        />

                        <Route path="reports" element={<ReportsPage />} />

                        <Route
                            path="activity-logs"
                            element={
                                <RequireAdmin>
                                    <ActivityLogsPage />
                                </RequireAdmin>
                            }
                        />

                        <Route
                            path="users"
                            element={
                                <RequireAdmin>
                                    <UsersPage />
                                </RequireAdmin>
                            }
                        />
                        <Route
                            path="users/new"
                            element={
                                <RequireAdmin>
                                    <UserCreatePage />
                                </RequireAdmin>
                            }
                        />
                        <Route
                            path="users/:id/edit"
                            element={
                                <RequireAdmin>
                                    <UserEditPage />
                                </RequireAdmin>
                            }
                        />

                        <Route
                            path="master/categories"
                            element={
                                <RequireAdmin>
                                    <CategoriesPage />
                                </RequireAdmin>
                            }
                        />
                        <Route
                            path="master/units"
                            element={
                                <RequireAdmin>
                                    <UnitsPage />
                                </RequireAdmin>
                            }
                        />
                        <Route
                            path="master/locations"
                            element={
                                <RequireAdmin>
                                    <LocationsPage />
                                </RequireAdmin>
                            }
                        />

                        <Route
                            path="master/items"
                            element={
                                <RequireAdmin>
                                    <ItemsPage />
                                </RequireAdmin>
                            }
                        />
                        <Route
                            path="master/items/new"
                            element={
                                <RequireAdmin>
                                    <ItemCreatePage />
                                </RequireAdmin>
                            }
                        />
                        <Route
                            path="master/items/:id/edit"
                            element={
                                <RequireAdmin>
                                    <ItemEditPage />
                                </RequireAdmin>
                            }
                        />

                        <Route
                            path="master/employees"
                            element={
                                <RequireAdmin>
                                    <EmployeesPage />
                                </RequireAdmin>
                            }
                        />
                        <Route
                            path="master/employees/new"
                            element={
                                <RequireAdmin>
                                    <EmployeeCreatePage />
                                </RequireAdmin>
                            }
                        />
                        <Route
                            path="master/employees/:id/edit"
                            element={
                                <RequireAdmin>
                                    <EmployeeEditPage />
                                </RequireAdmin>
                            }
                        />

                        <Route
                            path="master/suppliers"
                            element={
                                <RequireAdmin>
                                    <SuppliersPage />
                                </RequireAdmin>
                            }
                        />
                        <Route
                            path="master/suppliers/new"
                            element={
                                <RequireAdmin>
                                    <SupplierCreatePage />
                                </RequireAdmin>
                            }
                        />
                        <Route
                            path="master/suppliers/:id/edit"
                            element={
                                <RequireAdmin>
                                    <SupplierEditPage />
                                </RequireAdmin>
                            }
                        />

                        <Route path="*" element={<NotFoundPage />} />
                    </Route>

                    {/* Halaman cetak memakai layout sendiri, tetap butuh sesi. */}
                    <Route
                        path="assets/:id/label"
                        element={
                            <RequireAuth>
                                <AssetLabelPage />
                            </RequireAuth>
                        }
                    />
                    <Route
                        path="reports/print"
                        element={
                            <RequireAuth>
                                <ReportPrintPage />
                            </RequireAuth>
                        }
                    />
                </Routes>
            </AuthProvider>
        </BrowserRouter>
    )
}
