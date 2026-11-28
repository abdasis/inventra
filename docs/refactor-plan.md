# Refactor Plan — Inventra ke SPA React (arsitektur klinly)

Dokumen ini adalah kontrak kerja refactor. Semua agent wajib mengikuti keputusan di sini.
Referensi implementasi: `/home/abdasis/orca/klinly` (React 19 + Vite + Tailwind v4 + Radix + Hugeicons).
Bahasa visual wajib mengikuti skill `/cloudflare-dashboard-design` (Kumo): token Cloudflare,
header 58px, sidebar 260px, konten 1320px, hairline, radius 8px, biru untuk aksi, oranye hanya brand.

## Keputusan

1. Seluruh frontend PHP/Bootstrap/jQuery diganti SPA React di `apps/web`.
2. API diselaraskan penuh dengan klinly: Bearer token, envelope `{data}` / `{error}`, tanpa CSRF.
3. Backend tetap memakai struktur Inventra (`Core/Actions`, `Core/Repositories`, `Core/Services`, `Api/Http`). Tidak direstrukturisasi menjadi `Modules/`.
4. Label dan nilai terformat dari DTO dipertahankan. Yang dihapus hanya field kelas CSS Bootstrap: `status_badge`, `condition_badge`, `item_type_badge`, `role_badge_class` (dan padanannya).
5. Role tetap `admin` / `staff`. Frontend memakai `role` untuk gerbang halaman dan navigasi.

## Kontrak API

Base URL: `/api/v1`. Auth: `Authorization: Bearer <token>`.

Sukses:
- Objek tunggal: `{ "data": { ... } }`
- Daftar: `{ "data": [ ... ], "meta": { "count": 12 } }`
- Create: HTTP 201 dengan bentuk yang sama.
- Delete/logout: HTTP 204 tanpa body.

Error:
```json
{ "error": { "code": "validation_error", "message": "Nama wajib diisi.", "fields": { "name": "Nama wajib diisi." } } }
```

Kode error: `invalid_credentials` (401), `unauthenticated` (401), `forbidden` (403), `inactive_account` (403), `not_found` (404), `method_not_allowed` (405), `conflict` (409), `validation_error` (422), `account_locked` (423), `internal_error` (500).

Auth:
| Method | Path | Body | Response |
| --- | --- | --- | --- |
| POST | `/auth/login` | `{email,password}` | `{data:{token,user}}` |
| GET | `/auth/me` | - | `{data:{user}}` |
| POST | `/auth/logout` | - | 204 |

- Token: hex acak 32 byte (64 karakter). Disimpan di tabel `sessions` bersama `user_id`, `expires_at`, `created_at`.
- TTL sesi dibaca dari `SESSION_TTL_HOURS` (default 24).
- Login gagal berulang tetap memakai aturan lockout yang sudah ada.
- Semua endpoint selain `/auth/login` butuh Bearer token.
- CSRF dihapus dari jalur API.
- `user`: `{id,name,email,role,is_active,last_login_at,created_at,updated_at,role_label,status_label,last_login_formatted}`.

Endpoint lain tidak berubah path, method, query, maupun payload — hanya envelope dan field badge.

## Struktur target apps/web

```
apps/web/
  index.html
  package.json
  tsconfig.json
  vite.config.ts
  src/
    main.tsx
    app.tsx
    index.css                  # design token klinly
    vite-env.d.ts
    components/
      ui/                      # salinan komponen klinly (Radix/shadcn)
      datatable/               # data-table, header, body, pagination, toolbar
      form/                    # field, text/select/textarea/date input
      app-sidebar.tsx
      nav-main.tsx
      page-header.tsx
      empty-state.tsx
      error-state.tsx
      status-badge.tsx
      require-auth.tsx
      require-role.tsx
      global-search.tsx
    hooks/                     # use-mobile, use-theme, use-permissions
    layouts/app-layout.tsx
    lib/                       # api, auth, navigation, format, date, initials, utils
    pages/                     # per modul, kebab-case
    types/
```

Tooling root: `package.json` dengan bun workspace `apps/web`, skrip `dev`, `dev:web`, `dev:api`, `build`, `typecheck`, `api:test`. Vite proxy `/api` ke `http://localhost:8091`; Vite berjalan di port 5181. Composer tetap dipakai untuk autoload PHP dan test backend.

## Peta halaman

| Route | Sumber perilaku |
| --- | --- |
| `/login` | `apps/web/views/auth/login.php`, `AuthController` |
| `/` | `views/dashboard.php` + `/stats`, `/assets` |
| `/assets/new` | `views/assets/form.php`, `public/assets/js/assets-form.js` |
| `/assets/:id` | `views/assets/detail.php`, `assets-detail.js` |
| `/assets/:id/edit` | `views/assets/form.php`, `assets-form.js` |
| `/assets/:id/label` | `views/assets/label.php`, `assets-label.js` |
| `/purchases` | `views/purchases/index.php`, `purchases.js` |
| `/purchases/new` | `views/purchases/form.php`, `purchases.js` |
| `/purchases/:id/edit` | `views/purchases/form.php` |
| `/purchases/:id` | `views/purchases/detail.php`, `purchases-detail.js` |
| `/stock` | `views/stock/index.php`, `stock.js` |
| `/assignments` | `views/assignments/index.php`, `assignments.js` |
| `/loans` | `views/loans/index.php`, `loans.js` |
| `/transfers` | `views/transfers/index.php`, `transfers.js` |
| `/maintenances` | `views/maintenances/index.php`, `maintenances.js` |
| `/maintenances/new` | `views/maintenances/form.php`, `maintenance-form.js` |
| `/disposals` | `views/disposals/index.php`, `disposals.js` |
| `/disposals/new` | `views/disposals/form.php`, `disposal-form.js` |
| `/reports` | `views/reports/index.php`, `reports.js` |
| `/reports/print` | `views/reports/print.php`, `report-print.js` |
| `/activity-logs` | `views/activity-logs/index.php`, `activity-logs.js` |
| `/users` | `views/users/index.php`, `users.js` |
| `/users/new` | `views/users/form.php` |
| `/users/:id/edit` | `views/users/form.php` |
| `/master/categories` | `views/master/categories.php`, modal `master-data.js` |
| `/master/units` | `views/master/units.php` |
| `/master/locations` | `views/master/locations.php` |
| `/master/items` | `views/master/items.php` |
| `/master/items/new` | `views/master/item-form.php` |
| `/master/items/:id/edit` | `views/master/item-form.php` |
| `/master/employees` | `views/master/employees.php` |
| `/master/employees/new` | `views/master/employee-form.php` |
| `/master/employees/:id/edit` | `views/master/employee-form.php` |
| `/master/suppliers` | `views/master/suppliers.php` |
| `/master/suppliers/new` | `views/master/supplier-form.php` |
| `/master/suppliers/:id/edit` | `views/master/supplier-form.php` |

Navigasi (mengikuti `views/layout/header.php`): Dasbor, Pengadaan, Stok Habis Pakai, grup Operasional (Penempatan, Peminjaman, Mutasi, Pemeliharaan, Penghapusan), Laporan, grup Master Data (Kategori, Satuan, Barang, Lokasi, Karyawan, Supplier — admin), Pengguna (admin), Audit Trail (admin). Tautan "REST API" dihapus.

Gerbang role:
- Admin: users, activity-logs, master-data, dan aksi hapus/administratif sesuai controller.
- Staff: dashboard, aset, pengadaan, stok, operasional, laporan, sesuai izin di `apps/api/src/Http/Controllers`.

## Urutan kerja

1. Backend: auth token, envelope, error code, hapus CSRF, hapus field badge, migration `sessions`, test kontrak diperbarui, `docs/api.md`.
2. Fondasi frontend: tooling bun, design token, komponen UI, shell, auth, navigasi, breadcrumb, data table, form primitives, dashboard, stub route seluruh modul.
3. Modul frontend (paralel, folder terpisah): aset + master data; pengadaan + stok; operasional; laporan + audit + pengguna.
4. Verifikasi: `php -l`, seluruh test PHP, `npx tsc --noEmit --incremental`, lalu Cypress E2E di `tests/e2e/**` (baseUrl `http://localhost:5181`).
5. Hapus sisa frontend PHP setelah seluruh modul React selesai dan diverifikasi.

## Testing

- Test backend tetap memakai skrip PHP di `apps/api/tests`.
- E2E memakai Cypress 16, config di `cypress.config.ts`, spec per fitur di `tests/e2e/<fitur>/*.spec.ts`.
- Login test lewat `cy.session()` + `cy.request()` ke `/api/v1/auth/login`, bukan UI, kecuali menguji halaman login.
- Test independen, reset state di `beforeEach`, selector aksesibel atau `data-test`, dilarang `cy.wait(ms)`.
- Kegagalan pertama menghentikan run dengan log `[E2E-FAILURE]` (spec, judul, URL, error, stack, console browser) dan screenshot.
- Kredensial E2E dari environment, bukan source control.

## Aturan implementasi

- Bahasa UI Indonesia semi-formal. Nama file/folder Inggris kebab-case.
- Komponen maksimal 900 baris; ekstrak ke subfolder `components/` atau hook `use-*`.
- Form > 5 field memakai halaman terpisah; ≤ 5 field boleh modal.
- Breadcrumb wajib di setiap halaman dalam layout, item terakhir bukan tautan.
- Data table memakai komponen klinly; pagination boleh client-side untuk tahap ini.
- Semua input nominal uang memakai `CurrencyInput` bersama: nilai internal angka rupiah bulat, tampilan berformat `id-ID` dengan pemisah ribuan dan prefiks `Rp`, mendukung paste dan mempertahankan posisi caret. Field: `purchase_cost`, `unit_price`, `cost`, `book_value`. Tampilan baca-saja memakai `formatRupiah`.
- Jangan menambah dependensi di luar daftar klinly tanpa persetujuan.
- Jangan mengubah perilaku bisnis backend di luar transport auth/envelope.
