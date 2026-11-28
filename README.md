# INVENTRA — Modern Office Asset & Inventory Management Monorepo

Inventra adalah sistem manajemen inventaris dan aset kantor modern berbasis monorepo PHP, React, dan MySQL. Antarmuka SPA React memakai API JSON `/api/v1` dengan Bearer token. Sistem menangani pengadaan, penempatan ruangan, serah terima/peminjaman (checkout), pengembalian (checkin), perbaikan, hingga log mutasi aset terpusat.

---

## 1. Tech Stack & Versi Terbaru

- **Backend / Core**: PHP 8.3–8.5 (strict types, readonly DTO, PHP Enum, PSR-4)
- **API**: JSON `/api/v1`, envelope `{data}` / `{error}`, autentikasi Bearer token
- **Frontend**: React 19 + Vite + Tailwind v4 + Radix, SPA di `apps/web`
- **Database**: MySQL 8 (InnoDB, utf8mb4, foreign key)
- **Dev Tooling**: Composer (autoload + test backend), bun workspace (frontend + typecheck)

---

## 2. Struktur Monorepo

```
inventra/
├── apps/
│   ├── api/                           # Seluruh backend: routing, controller, domain, database
│   │   ├── public/
│   │   │   └── index.php              # Entrypoint router API (/api/v1/...)
│   │   ├── src/
│   │   │   ├── Core/                  # Domain murni, tanpa HTTP
│   │   │   │   ├── Actions/Asset/     # Create/Update/Delete/CheckOut/CheckInAssetAction
│   │   │   │   ├── Actions/{Purchase,Stock}/
│   │   │   │   │                      # Pembelian, penerimaan, pembatalan, dan pencatatan stok
│   │   │   │   ├── Actions/{Assignment,Loan}/
│   │   │   │   │                      # Penempatan, pengembalian, peminjaman, dan pengembaliannya
│   │   │   │   ├── Actions/{Category,Unit,Item,Location,Employee,Supplier}/
│   │   │   │   │                      # Create/Update/DeleteAction per entitas master data
│   │   │   │   ├── Actions/User/      # Create/Update/Delete/ToggleUserActive + GuardLastActiveAdmin
│   │   │   │   ├── Auth/              # Penampung user request (Auth) untuk Bearer token
│   │   │   │   ├── Database/          # Connection.php (PDO MySQL, w/ fallback)
│   │   │   │   ├── DTO/               # AssetDTO, ItemDTO (readonly), UserDTO (bentuk siap tampil)
│   │   │   │   ├── Enums/             # AssetStatus, AssetCondition, MovementType, ItemType, UserRole
│   │   │   │   ├── Exceptions/        # DomainException, ValidationException, NotFound, Forbidden
│   │   │   │   ├── Repositories/      # Akses PDO prepared statement per entitas (termasuk SessionRepository)
│   │   │   │   ├── Services/          # Service per modul — orkestrasi use case + activity log (termasuk AuthService)
│   │   │   │   ├── Support/           # ActivityLogger, FieldChangeNarrator, BooleanInput
│   │   │   │   └── Validation/        # UserInput — normalisasi + validasi payload
│   │   │   └── Http/                  # Transport API
│   │   │       ├── Controllers/       # Controller tipis per modul (aset, pengguna, master data, auth)
│   │   │       ├── Middleware/        # AuthGuard (validasi Bearer token)
│   │   │       └── Router/Request/Response/ExceptionHandler.php
│   │   ├── routes/                    # api.php — registrasi rute /api/v1/*
│   │   ├── database/
│   │   │   ├── migrations/            # 001 core … 008 sessions
│   │   │   ├── seeders/               # 001 demo aset, 002 admin default, 003 master data
│   │   │   └── migrate.php            # Runner migrasi + seeder
│   │   └── tests/                     # run_tests.php, user_domain_check.php, master_*_check.php,
│   │                                  # contract_snapshot.php
│   └── web/                           # SPA React (Vite)
│       ├── index.html
│       ├── package.json
│       ├── vite.config.ts             # Proxy /api ke http://localhost:8091
│       └── src/
│           ├── main.tsx / app.tsx     # Entry SPA + router
│           ├── pages/                 # Halaman per modul (kebab-case)
│           ├── components/            # ui/, datatable/, form/, shell, badge, auth guard
│           ├── hooks/                 # use-mobile, use-theme
│           ├── layouts/               # app-layout (sidebar, breadcrumb, header)
│           ├── lib/                   # api client, auth, navigation, format, date
│           └── types/                 # Tipe respons API
├── .env.example
├── composer.json                      # PSR-4 backend + skrip test
├── package.json                       # Workspace bun: dev, build, typecheck, api:test
└── README.md
```

---

## 3. Fitur Utama

1. **Dashboard Metrik Real-time**:
   - Total aset terdaftar, valuasi total aset (Rp), aset sedang dipakai, dan persediaan gudang.
2. **Katalog Aset Lengkap**:
   - Pencarian instan (nama, kode barcode, serial number, penanggung jawab).
   - Filter cepat berdasarkan kategori dan status aset.
3. **Registrasi Aset Individual**:
   - Setiap unit aset berdiri sendiri dengan kode unik; kode duplikat ditolak `422`, dan kode dapat dibangkitkan otomatis berurutan dari kode jenis barang (`ITM-IT-001-2026-0001`).
   - Registrasi satuan maupun massal (`quantity` 1–50) dalam satu transaksi database — setiap unit tetap mendapat kode sendiri.
   - Aset menautkan jenis barang (merek, model, spesifikasi), sumber perolehan, referensi pembelian, masa garansi, serta tautan foto/dokumen.
   - Halaman detail menampilkan identitas, data perolehan, dan riwayat mutasi aset; halaman label QR siap cetak untuk ditempel di barang.
   - Registrasi selalu dimulai sebagai aset tersedia tanpa pemegang — penempatan dan peminjaman adalah transaksi terpisah, dan penyuntingan data tidak melepas pemegang yang sedang aktif.
4. **Siklus Hidup Aset (Lifecycle Management)**:
   - **Serah Terima / Pinjam (Check-out)**: Menetapkan pegawai penanggung jawab dan lokasi penempatan baru.
   - **Pengembalian (Check-in)**: Mengembalikan aset ke gudang logistik.
   - **Pencatatan Kondisi**: Sangat Baik (Baru), Baik (Normal), Cukup (Aus), Rusak.
5. **Audit Trail & Activity Log**:
   - Riwayat mutasi lokasi dan serah terima terekam otomatis di tabel `asset_movements`.
6. **Pengadaan & Penerimaan**:
   - Transaksi pembelian mencatat supplier, nomor pembelian (otomatis berurutan bila dikosongkan), tanggal, referensi dokumen, dan baris detail barang beserta jumlah dipesan dan harga satuan.
   - Penerimaan mendukung parsial dan membedakan jumlah dipesan, diterima, dan ditolak. Barang habis pakai menambah saldo stok; barang tetap menghasilkan unit aset baru lengkap dengan kode sendiri. Barang yang sudah diterima tidak dapat diterima dua kali.
   - Pembelian yang sudah diposting tidak dihapus: status hanya dapat dibatalkan atau disunting selama masih `draft`.
7. **Stok Barang Habis Pakai**:
   - Saldo per barang dengan penanda stok rendah terhadap stok minimum, plus riwayat pergerakan yang dapat difilter per barang dan jenis pergerakan.
   - Saldo tidak dapat disunting langsung: setiap perubahan harus lewat transaksi stok masuk, keluar (per departemen atau karyawan), atau koreksi beralasan.
   - Saldo selalu dapat direkonsiliasi dari histori pergerakan — jumlah pergerakan selalu menghasilkan saldo yang sama dengan yang tersimpan.
8. **Penempatan & Peminjaman Aset**:
   - Penempatan mencatat serah terima tetap kepada karyawan dan lokasi, beserta kondisi saat keluar dan saat kembali — riwayat pemegang tersimpan, tidak pernah ditimpa.
   - Peminjaman sementara mencatat tujuan, jatuh tempo, dan kondisi keluar/kembali; pinjaman yang lewat jatuh tempo ditandai terlambat.
   - Satu aset hanya boleh punya satu pemegang aktif dan satu peminjaman aktif; aset dalam perbaikan atau sudah dihapus ditolak pada transaksi baru. Aksi serah terima cepat di dashboard ikut menulis riwayat penempatan, sehingga histori pemegang selalu lengkap.
9. **Master Data Terpusat**:
   - Enam master dengan CRUD penuh, pencarian server-side, dan kontrol akses: kategori (termasuk kategori induk), satuan, barang (jenis barang dengan merek/model/spesifikasi, jenis `asset`/`consumable`, stok minimum), lokasi (gedung, lantai, ruangan), karyawan (nomor pegawai, departemen, jabatan, status aktif), dan supplier.
   - Penjaga integritas: kode/nomor unik ditolak bila duplikat, dan master yang masih dipakai transaksi lain tidak dapat dihapus (mis. kategori yang masih dipakai aset atau barang).
   - Halaman daftar memakai modal untuk form ringkas (maksimal 5 field) dan halaman form terpisah untuk entitas berfield banyak — mengikuti aturan form proyek.
10. **Laporan, Ekspor, dan Audit Trail**:
   - Ringkasan inventaris: aset per status dan per kategori, total valuasi, stok habis pakai yang menipis, peminjaman aktif dan yang terlambat, biaya pemeliharaan serta penghapusan tahun berjalan, dan aktivitas tujuh hari terakhir.
   - Ekspor CSV (terbuka di Excel) untuk daftar aset, saldo stok, dan jejak aktivitas; laporan cetak siap PDF lewat halaman cetak peramban.
   - Audit trail menampilkan jejak setiap perubahan data — pelaku, aksi, subjek, narasi, waktu, dan alamat IP — dengan filter pencarian, jenis aksi, dan rentang tanggal. Hanya untuk administrator.
11. **REST API Siap Pakai**:
   - Endpoint JSON `/api/v1/assets`, `/api/v1/stats`, dan CRUD `/api/v1/{categories,units,items,locations,employees,suppliers}` dengan envelope `{data}` / `{error}`. Detail kontrak ada di `docs/api.md`.
12. **Autentikasi & Peran Pengguna**:
   - Login menukar email dan kata sandi dengan Bearer token berumur terbatas (`SESSION_TTL_HOURS`, default 24 jam); tidak ada cookie sesi maupun CSRF.
   - Pembatasan percobaan login gagal tetap berlaku: 5 percobaan gagal mengunci akun selama 15 menit.
   - Dua peran: **Administrator** (akses penuh termasuk kelola pengguna dan hapus aset) dan **Staf** (operasional aset sehari-hari).
   - Halaman Kelola Pengguna untuk administrator: daftar, tambah, ubah, reset kata sandi, aktif/nonaktifkan, dan hapus.
   - Aktivitas penting (login, kelola pengguna, mutasi aset) tercatat sebagai log naratif di tabel `activity_logs`.

---

## 4. Halaman Aplikasi

SPA React mengambil seluruh data lewat API `/api/v1/*`. Rute halaman memakai React Router; halaman dalam layout selalu menampilkan breadcrumb.

| Halaman | Rute | Akses |
|---|---|---|
| Masuk | `/login` | Publik |
| Dashboard & daftar inventaris | `/` | Semua pengguna |
| Registrasi aset | `/assets/new` | Semua pengguna |
| Detail aset + riwayat mutasi | `/assets/:id` | Semua pengguna |
| Ubah aset | `/assets/:id/edit` | Semua pengguna |
| Label QR siap cetak | `/assets/:id/label` | Semua pengguna |
| Pengadaan & penerimaan | `/purchases`, `/purchases/new`, `/purchases/:id/edit`, `/purchases/:id` | Semua pengguna (tulis: administrator) |
| Stok barang habis pakai | `/stock` | Semua pengguna |
| Penempatan aset | `/assignments` | Semua pengguna (tulis: administrator) |
| Peminjaman aset | `/loans` | Semua pengguna |
| Mutasi, pemeliharaan, penghapusan | `/transfers`, `/maintenances`, `/disposals` (+ `/new` untuk pemeliharaan dan penghapusan) | Semua pengguna (tulis: administrator) |
| Laporan inventaris & cetak | `/reports`, `/reports/print` | Semua pengguna |
| Audit trail | `/activity-logs` | Administrator |
| Master data | `/master/{categories,units,items,locations,employees,suppliers}` (+ `/new`, `/:id/edit` untuk barang, karyawan, supplier) | Administrator |
| Kelola pengguna | `/users`, `/users/new`, `/users/:id/edit` | Administrator |

Alur login SPA: `POST /api/v1/auth/login` → simpan token di klien → setiap request mengirim `Authorization: Bearer <token>` → `GET /api/v1/auth/me` memulihkan sesi saat halaman dimuat → token kedaluwarsa/401 mengarahkan kembali ke `/login`.

---

## 5. Cara Menjalankan

Backend memakai Composer; frontend SPA memakai bun workspace dan Vite.

```bash
# 1. Install dependency backend + buat .env + migrasi + seed demo data
composer setup

# 2. Install dependency frontend
bun install

# 3. Jalankan API dan SPA (dua terminal)
composer serve          # API di http://localhost:8091
bun run dev             # Vite di http://localhost:5181, proxy /api ke 8091
```

MySQL lokal bisa dinyalakan lewat Docker Compose yang disediakan:

```bash
docker compose up -d --wait   # MySQL 8 di port 3312, database inventra_db
composer migrate -- --seed    # jalankan setelah container sehat
```

Port API pengembangan adalah `8091`. Vite mem-proxy `/api` ke `http://localhost:8091`, jadi SPA tetap memanggil path relatif `/api/v1/*`.

### Akun Admin Default

Seeder membuat satu akun administrator:

| Email | Kata sandi awal |
|---|---|
| `admin@kantor.id` | `Inventra#2026` |

Ganti kata sandi ini segera setelah login pertama lewat menu **Kelola Pengguna**, karena kredensial di atas tertulis di repositori. Seeder dibuat idempoten: menjalankan `composer migrate -- --seed` berulang kali tidak akan mengembalikan kata sandi yang sudah diganti.

Perintah lain:

```bash
composer migrate                 # migrasi saja
composer migrate -- --seed       # migrasi + seed demo data
composer test                    # seluruh test backend (unit, domain, kontrak API)
composer test:record-contract    # rekam ulang golden kontrak API (hanya untuk perubahan yang disengaja)
bun run typecheck                # cek tipe TypeScript frontend
bun run api:test                 # self-check core backend (subset dari composer test)
```

`composer test` menjalankan seluruh skrip di `apps/api/tests/`, termasuk
`contract_snapshot.php` yang membandingkan respons API dengan golden di
`apps/api/tests/fixtures/contract-golden.json`. Perbedaan diperlakukan sebagai
regresi sampai terbukti sebaliknya — jangan rekam ulang golden tanpa alasan yang jelas.
Test backend memakai SQLite in-memory, jadi tidak butuh server MySQL yang berjalan.

### Test E2E (Cypress)

Spec ada di `tests/e2e/**` dan memerlukan API + Vite + database seed yang aktif.

```bash
# Terminal 1
composer serve

# Terminal 2
bun run dev

# Terminal 3
E2E_EMAIL=admin@kantor.id \
E2E_PASSWORD='Inventra#2026' \
E2E_BASE_URL=http://localhost:5181 \
bun run e2e
```

Kredensial hanya dibaca dari environment. Kegagalan pertama menghentikan spec dan menulis blok
`[E2E-FAILURE]` berisi judul test, URL, error, stack trace, dan `console.error` browser, plus
screenshot di `cypress/screenshots/`. Artefak itu tidak masuk source control.

Syarat menjalankan aplikasi: MySQL lokal aktif (service `mysql` bawaan Yerd / MySQL server biasa),
kredensial DB di `.env` sudah sesuai, dan `SESSION_TTL_HOURS` boleh dibiarkan default 24.

---

## 6. API

Base URL: `/api/v1`. Semua endpoint selain `POST /api/v1/auth/login` memerlukan header
`Authorization: Bearer <token>`. Respons sukses memakai envelope `{data}` (daftar menambahkan
`meta.count`), error memakai `{error:{code,message,fields?}}`, dan operasi hapus menjawab `204`
tanpa body. Token diterbitkan oleh `POST /api/v1/auth/login` dan dihapus oleh
`POST /api/v1/auth/logout`.

Kontrak lengkap — daftar endpoint per modul, payload utama, field respons, kode error, dan
contoh login — ada di [`docs/api.md`](docs/api.md).
