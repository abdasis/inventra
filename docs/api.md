# Inventra API

Base URL: `/api/v1` (pengembangan: `http://localhost:8091/api/v1`).
Seluruh request dan respons JSON. Autentikasi memakai Bearer token; tidak ada cookie sesi maupun CSRF.

## Envelope

Sukses, objek tunggal:

```json
{ "data": { "id": 1 } }
```

Sukses, daftar (`meta.count` = jumlah baris):

```json
{ "data": [ { "id": 1 } ], "meta": { "count": 1 } }
```

Create menjawab `201` dengan bentuk yang sama. Delete dan logout menjawab `204` tanpa body.

Error:

```json
{ "error": { "code": "validation_error", "message": "Nama wajib diisi.", "fields": { "name": "Nama wajib diisi." } } }
```

| Kode | HTTP | Arti |
| --- | --- | --- |
| `invalid_credentials` | 401 | Email atau kata sandi salah |
| `unauthenticated` | 401 | Token tidak ada, kedaluwarsa, atau sesi tidak valid |
| `forbidden` | 403 | Peran tidak mencukupi |
| `inactive_account` | 403 | Akun dinonaktifkan |
| `not_found` | 404 | Data atau endpoint tidak ditemukan |
| `method_not_allowed` | 405 | Method tidak didukung endpoint |
| `validation_error` | 422 | Payload tidak valid; `fields` memuat pesan per field |
| `account_locked` | 423 | Akun terkunci sementara (5 percobaan gagal / 15 menit) |
| `internal_error` | 500 | Kesalahan server |

## Autentikasi

Header: `Authorization: Bearer <token>`.
Token hex 64 karakter, masa berlaku `SESSION_TTL_HOURS` jam (default 24). Hanya `POST /auth/login` yang publik.

| Method | Path | Body | Respons |
| --- | --- | --- | --- |
| POST | `/auth/login` | `{email,password}` | `{data:{token,user}}` |
| GET | `/auth/me` | - | `{data:{user}}` |
| POST | `/auth/logout` | - | 204 |

Objek `user`:

```json
{
  "id": 1, "name": "Admin GA", "email": "admin@kantor.id", "role": "admin",
  "is_active": true, "last_login_at": "2026-05-01 08:00:00",
  "created_at": "2026-01-01 00:00:00", "updated_at": "2026-05-01 08:00:00",
  "role_label": "Administrator", "status_label": "Aktif",
  "last_login_formatted": "01 Mei 2026 08:00"
}
```

Login sukses memperbarui `last_login_at`, mencatat activity log `login`, dan mengembalikan token baru.
Login gagal mencatat `login_failed`; percobaan ke-5 mengunci akun selama 15 menit.

## Aset

| Method | Path | Payload utama |
| --- | --- | --- |
| GET | `/stats` | - |
| GET | `/assets` | query: `search`, `category_id`, `status`, `location_id`, `item_id` |
| POST | `/assets` | `name`, `category_id`/`item_id`, `location_id`, `asset_code`, `serial_number`, `purchase_date`, `purchase_cost`, `status`, `condition_level`, `acquisition_source`, `purchase_reference`, `warranty_expiry`, `photo_path`, `document_path`, `notes`, `quantity` (1–50) |
| GET | `/assets/{id}` | - (respons memuat `movements`) |
| PUT | `/assets/{id}` | field yang sama; pemegang aktif tidak dilepas |
| DELETE | `/assets/{id}` | 204, hanya administrator |
| POST | `/assets/{id}/checkout` | `recipient_name`, `target_location_id`, `notes` |
| POST | `/assets/{id}/checkin` | `return_location_id`, `notes` |

Field aset: `id, asset_code, name, category_id, category_name, location_id, location_name, serial_number, purchase_date, purchase_cost, purchase_cost_formatted, status, status_label, condition_level, condition_label, assigned_to, notes, item_id, item_name, acquisition_source, acquisition_source_label, purchase_reference, warranty_expiry, photo_path, document_path`.

## Pengadaan

| Method | Path | Payload utama |
| --- | --- | --- |
| GET | `/purchases` | query: `search`, `status` |
| POST | `/purchases` | `supplier_id`, `purchase_number`, `purchase_date`, `reference`, `notes`, `details[]` (`item_id`, `quantity_ordered`, `unit_price`, `notes`) |
| GET | `/purchases/{id}` | - (respons memuat `details`) |
| PUT | `/purchases/{id}` | sama dengan create; hanya status `draft` |
| POST | `/purchases/{id}/receive` | `details[]` (`id`, `quantity_received`, `quantity_rejected`, `notes`), `notes` |
| POST | `/purchases/{id}/cancel` | `reason` |
| DELETE | `/purchases/{id}` | 204, hanya `draft`, hanya administrator |

Field pembelian: `id, purchase_number, supplier_id, supplier_name, purchase_date, status, status_label, reference, notes, total_amount, total_amount_formatted, item_count, quantity_ordered, quantity_received, created_by_name, received_at, cancelled_at, cancel_reason, created_at`.
Baris detail: `id, purchase_id, item_id, item_code, item_name, item_type, unit_name, quantity_ordered, quantity_received, quantity_rejected, quantity_outstanding, unit_price, unit_price_formatted, subtotal, subtotal_formatted, notes`.

## Stok Habis Pakai

| Method | Path | Payload utama |
| --- | --- | --- |
| GET | `/stock` | query: `search`, `low_only` |
| GET | `/stock/movements` | query: `item_id`, `movement_type` |
| POST | `/stock/movements` | `item_id`, `movement_type` (`in`/`out`/`adjustment`), `quantity`, `department`, `employee_id`, `reason`, `notes` |

Field saldo: `item_id, item_code, item_name, category_name, unit_name, quantity, minimum_stock, is_low, updated_at`.
Field pergerakan: `id, item_id, item_code, item_name, movement_type, movement_type_label, quantity, balance_after, reference_type, reference_id, department, employee_id, employee_name, reason, notes, actor_name, created_at`.

## Penempatan dan Peminjaman

| Method | Path | Payload utama |
| --- | --- | --- |
| GET | `/assignments` | query: `search`, `status`, `employee_id` |
| POST | `/assignments` | `asset_id`, `employee_id`, `location_id`, `assigned_at`, `condition_out`, `received_by_name`, `notes` (administrator) |
| GET | `/assignments/{id}` | - |
| POST | `/assignments/{id}/return` | `return_location_id`, `condition_in`, `notes` |
| GET | `/loans` | query: `search`, `status`, `overdue` |
| POST | `/loans` | `asset_id`, `employee_id`, `location_id`, `loaned_at`, `due_at`, `condition_out`, `purpose`, `notes` |
| GET | `/loans/{id}` | - |
| POST | `/loans/{id}/return` | `return_location_id`, `condition_in`, `notes` |

Penempatan: `id, asset_id, asset_code, asset_name, employee_id, employee_name, location_id, location_name, assigned_at, returned_at, condition_out, condition_out_label, condition_in, condition_in_label, handed_by_name, received_by_name, status, status_label, notes`.
Peminjaman: `id, asset_id, asset_code, asset_name, employee_id, employee_name, location_id, location_name, loaned_at, due_at, returned_at, is_overdue, condition_out, condition_out_label, condition_in, condition_in_label, handed_by_name, received_by_name, purpose, status, status_label, notes`.

## Mutasi, Pemeliharaan, Penghapusan

| Method | Path | Payload utama |
| --- | --- | --- |
| GET | `/transfers` | query: `search`, `status`, `asset_id` |
| POST | `/transfers` | `asset_id`, `to_location_id`, `transfer_date`, `reason`, `to_holder_name`, `notes` |
| GET | `/transfers/{id}` | - |
| POST | `/transfers/{id}/complete` | - |
| POST | `/transfers/{id}/cancel` | `reason` |
| GET | `/maintenances` | query: `search`, `status`, `asset_id` |
| GET | `/maintenances/{id}` | - |
| POST | `/maintenances` | `asset_id`, `maintenance_type`, `maintenance_date`, `vendor`, `cost`, `damage_description`, `next_schedule`, `notes` |
| POST | `/maintenances/{id}/complete` | `work_result`, `cost`, `next_schedule` |
| GET | `/disposals` | - |
| GET | `/disposals/{id}` | - |
| POST | `/disposals` | `asset_id`, `disposal_date`, `reason`, `method`, `book_value`, `document_reference`, `approved_by_name`, `notes` |

Mutasi: `id, asset_id, asset_code, asset_name, from_location_id, from_location_name, to_location_id, to_location_name, from_holder_name, to_holder_name, transfer_date, reason, status, status_label, executed_by_name, completed_at, cancelled_at, cancel_reason, notes`.
Pemeliharaan: `id, asset_id, asset_code, asset_name, maintenance_type, maintenance_type_label, maintenance_date, vendor, cost, cost_formatted, damage_description, work_result, next_schedule, status, status_label, performed_by_name, completed_at, notes`.
Penghapusan: `id, asset_id, asset_code, asset_name, category_name, disposal_date, reason, method, method_label, book_value, book_value_formatted, document_reference, approved_by_name, executed_by_name, notes`.

## Master Data

Pola CRUD berlaku untuk `{entity}`: `categories`, `units`, `items`, `locations`, `employees`, `suppliers`.

| Method | Path | Payload utama |
| --- | --- | --- |
| GET | `/{entity}` | query: `search` |
| POST | `/{entity}` | lihat tabel field di bawah (administrator) |
| GET | `/{entity}/{id}` | - |
| PUT | `/{entity}/{id}` | lihat tabel field (administrator) |
| DELETE | `/{entity}/{id}` | 204; 422 bila masih dipakai (administrator) |

| Entity | Field |
| --- | --- |
| `categories` | `code`, `name`, `description`, `parent_id` |
| `units` | `code`, `name`, `description` |
| `items` | `code`, `name`, `brand`, `model`, `specification`, `category_id`, `unit_id`, `item_type` (`asset`/`consumable`), `minimum_stock`, `description` |
| `locations` | `code`, `name`, `building`, `floor` |
| `employees` | `employee_number`, `name`, `department`, `position`, `email`, `phone`, `is_active` |
| `suppliers` | `code`, `name`, `contact_person`, `phone`, `email`, `address`, `is_active` |

## Laporan dan Audit

| Method | Path | Keterangan |
| --- | --- | --- |
| GET | `/reports/summary` | Ringkasan agregat; field `assets_total, assets_by_status, total_valuation, total_valuation_formatted, top_categories, low_stock_items, active_loans, overdue_loans, maintenance_cost_this_year, maintenance_cost_this_year_formatted, disposals_this_year, active_users, activity_last_7_days` |
| GET | `/reports/assets.csv` | Unduhan CSV; query filter aset |
| GET | `/reports/stock.csv` | Unduhan CSV saldo stok |
| GET | `/reports/activity.csv` | Unduhan CSV audit trail |
| GET | `/activity-logs` | query: `search`, `action`, `subject_type`, `date_from`, `date_to` (administrator) |
| GET | `/activity-logs/actions` | Daftar aksi yang pernah tercatat (administrator) |

Audit trail: `id, user_id, user_name, action, action_label, subject_type, subject_id, description, ip_address, created_at, created_at_formatted`.

## Pengguna

| Method | Path | Payload utama |
| --- | --- | --- |
| GET | `/users` | - (administrator) |
| POST | `/users` | `name`, `email`, `password`, `password_confirmation`, `role`, `is_active` (administrator) |
| PUT | `/users/{id}` | sama; `password` boleh kosong (administrator) |
| POST | `/users/{id}/toggle-active` | - (administrator) |
| DELETE | `/users/{id}` | 204, hanya administrator |

Field pengguna sama dengan objek `user` pada bagian Autentikasi. Administrator aktif terakhir dan akun sendiri tidak dapat dinonaktifkan atau dihapus.
