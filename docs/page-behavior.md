# Perilaku Halaman Legacy (acuan implementasi React)

Sumber: `main:apps/web/views/**`, `main:apps/web/public/assets/js/**`, controller API, dan golden kontrak.
Semua data diambil lewat AJAX ke `/api/v1`; view PHP hanya shell.

## Lintas halaman

- Toast sukses/gagal dan dialog konfirmasi destruktif wajib ada di React.
- Pencarian dikirim ke server dengan debounce 250 ms.
- Tabel memuat semua baris sekaligus; pagination client-side.
- Filter yang tidak didukung API (mis. kategori stok) boleh difilter di klien.
- Nilai teks kosong dikirim `null`; relasi dikirim angka/null.
- Escape otomatis oleh React; jangan render HTML mentah.
- Navigasi dan breadcrumb mengikuti `docs/refactor-plan.md`.

## Assets

- Dashboard: 4 kartu (total aset, dipakai + persen, tersedia, valuasi) dari `GET /stats`; filter `search`, `category_id`, `status`; tabel aset + tabel riwayat mutasi terbaru.
- Form create/edit: `item_id` (opsional; memilih item menyalin `category_id` dan mengisi `name` bila kosong), `name*`, `category_id*`, `location_id*`, `serial_number`, `purchase_date`, `purchase_cost` (min 0, step 1000), `acquisition_source` (purchase/grant/transfer/other, default purchase), `purchase_reference`, `warranty_expiry` (>= purchase_date), `condition_level` (new/good/fair/damaged, default good), `photo_path`, `document_path`, `notes`. Create-only `quantity` 1..50 (default 1). Edit-only `status` (available/in_use/maintenance/disposed).
- Detail: identitas, data perolehan, riwayat mutasi. Tombol serah terima hanya `available`, kembali hanya `in_use`, ubah + cetak label selalu, hapus hanya admin.
- Modal checkout: `recipient_name*`, `target_location_id*`, `notes` → `POST /assets/{id}/checkout`.
- Modal checkin: `return_location_id*`, `notes` → `POST /assets/{id}/checkin`.
- Label: standalone, QR dari `asset_code`, tombol cetak, kembali.
- Tautan foto/dokumen hanya dirender bila `http(s)` atau path `/`.

## Purchases

- Index: filter `search` + `status`; kolom nomor/tanggal, supplier + jumlah jenis, jumlah barang (dipesan/diterima/ref), total, status, aksi detail. Tombol tambah hanya admin.
- Form: `purchase_number` (kosong = auto), `supplier_id`, `purchase_date*`, `reference`, `notes`; baris dinamis `item_id*`, `quantity_ordered>=1`, `unit_price>=0`, `notes`; subtotal/total dihitung klien; minimal satu baris; default tanggal hari ini.
- Detail: identitas + tabel barang 9 kolom + footer total.
- Penerimaan hanya admin dan status draft/partial; baris dengan sisa > 0; qty diterima/ditolak tidak boleh melebihi sisa; `POST /purchases/{id}/receive` `{details:[{id,quantity_received,quantity_rejected}],notes}`.
- Batal hanya admin + draft; alasan wajib; `POST /purchases/{id}/cancel` `{reason}`.
- Ubah/batal hanya tampil saat draft. `DELETE /purchases/{id}` tidak dipakai UI.

## Stock

- Saldo: 7 kolom (kode & nama, kategori, satuan, saldo + badge stok rendah, stok minimum, diperbarui, aksi). Filter `search` dan `low_only=1` ke `GET /stock`; filter kategori client-side.
- Riwayat: 8 kolom; filter `movement_type` + `item_id` ke `GET /stock/movements`; reset menyembunyikan filter item.
- Modal pergerakan: `item_id*` (hanya consumable), `movement_type*` (in/out/adjustment), `quantity*>0`, `recipient` (`emp:{id}` atau `dept:{nama}` dari `/employees` aktif), `notes`.
- Adjustment: label "Alasan Koreksi", `notes` wajib dikirim sebagai `reason`, penerima nonaktif. Konfirmasi untuk out/adjustment.
- Server menolak saldo negatif dan barang non-consumable.

## Assignments

- Filter `search` + `status` (active/returned); 7 kolom.
- Catat (admin): `asset_id*` (hanya available), `holder*` (`emp:{id}` atau `free`), `received_by_name` wajib bila free, `location_id*`, `condition_out`, `notes` → `POST /assignments`.
- Kembalikan (admin): `return_location_id*`, `condition_in`, `notes` → `POST /assignments/{id}/return`.
- Error 422 karyawan/penerima dipetakan ke kontrol pemegang.

## Loans

- Filter `search`, `status`, `overdue=1`; 8 kolom; badge Terlambat.
- Catat (semua pengguna): `asset_id*` (available), `holder*`, `borrower_name` wajib bila free, `due_at` (>= tanggal pinjam), `condition_out`, `purpose` → `POST /loans`.
- Kembalikan: `return_location_id*`, `condition_in`, `notes` → `POST /loans/{id}/return`.

## Transfers

- Filter `search` + `status` (pending/completed/cancelled); 7 kolom.
- Catat (admin): `asset_id*` (bukan disposed), `to_location_id*`, `transfer_date` (default hari ini), `reason`, `notes` → `POST /transfers`.
- Selesaikan (admin, pending): konfirmasi → `POST /transfers/{id}/complete`.
- Batalkan (admin, pending): alasan wajib → `POST /transfers/{id}/cancel` `{reason}`.

## Maintenances

- Filter `search` + `status` (ongoing/completed); 8 kolom.
- Create (admin): `asset_id*`, `maintenance_type` (preventive/corrective/inspection), `maintenance_date*` (default hari ini), `vendor`, `cost>=0`, `damage_description`, `next_schedule`, `notes` → `POST /maintenances`.
- Selesaikan (admin, ongoing): `work_result*`, `cost`, `next_schedule`, `notes` (prefill dari baris) → `POST /maintenances/{id}/complete`.
- Tidak ada endpoint update.

## Disposals

- Filter `search`; 8 kolom.
- Create (admin): `asset_id*` (bukan disposed), `disposal_date` (default hari ini), `method` (sold/donated/destroyed/written_off), `book_value>=0`, `reason*`, `document_reference`, `approved_by_name`, `notes` → `POST /disposals`.
- Peringatan final di form. Tidak ada endpoint update/delete.

## Reports

- Index: 12 kartu dari `GET /reports/summary` + tabel `top_categories`.
- Ekspor: filter status/kategori/lokasi hanya memengaruhi `GET /reports/assets.csv`; stok `GET /reports/stock.csv?low_only`; audit `GET /reports/activity.csv`.
- Unduh CSV wajib membawa header Bearer (fetch blob), bukan tautan biasa.
- Print: 12 metrik, rekap status + total 100%, kategori teratas, stok rendah (angka), tanda tangan, tombol cetak, tanggal cetak.

## Activity logs

- Admin saja. Filter `search`, `action` (`GET /activity-logs/actions`), `date_from`, `date_to`; `limit` 200.
- Bila rentang terbalik, tukar tanggal dan perbarui input.
- 6 kolom: waktu, pelaku, aksi, subjek, deskripsi, IP.

## Users

- Admin saja. Index 5 kolom; baris sendiri badge "Anda"; toggle/hapus dinonaktifkan untuk diri sendiri.
- `POST /users/{id}/toggle-active`, `DELETE /users/{id}` dengan konfirmasi.
- Form: `name*`, `email*`, `role` (admin/staff, default staff), `is_active`, `password` + `password_confirmation`. Create wajib password min 8; edit kosong = tidak diubah.
- Edit memuat `GET /users` lalu filter id (tidak ada endpoint detail).
- Server: email unik, tidak boleh menonaktifkan diri sendiri, admin aktif terakhir dilindungi.

## Master data

- Kategori/satuan/lokasi: modal CRUD di halaman daftar. Barang/karyawan/supplier: halaman create/edit terpisah.
- Daftar: pencarian server `GET /{entity}?search=` debounce 250 ms; aksi ubah + hapus (konfirmasi destruktif).
- Field:
  - Kategori: `code*`, `name*`, `parent_id` (kecuali diri sendiri), `description`.
  - Satuan: `code*`, `name*`, `description`.
  - Lokasi: `code*`, `name*`, `building`, `floor`.
  - Barang: `code*`, `name*`, `brand`, `model`, `category_id*`, `unit_id*`, `item_type` (asset/consumable), `minimum_stock>=0`, `specification`, `description`.
  - Karyawan: `employee_number*`, `name*`, `department`, `position`, `email`, `phone`, `is_active`.
  - Supplier: `code*`, `name*`, `contact_person`, `phone`, `email`, `address`, `is_active`.
- Hapus entitas yang masih dipakai ditolak 422 dengan jumlah pemakai.
- Semua route master dan operasi tulis hanya admin; staf boleh baca API.

## Catatan kontrak

- Auth memakai `POST /auth/login`, `GET /auth/me`, `POST /auth/logout` (Bearer token) dari refactor API.
- `GET /users/{id}` tidak ada; pakai daftar.
- Tidak ada endpoint update maintenance/disposal; jangan buat mode edit.
- `GET /stock` belum menerima `category_id`; filter kategori di klien.
- `GET /reports/summary.low_stock_items` hanya jumlah, bukan daftar barang.
