# Laundry Kilat API
REST API untuk aplikasi Laundry Kilat (Express.js + MySQL + JWT).

**Nama:** Wildhan Valerian
**NIM:** (20240140180)
**Repository Mobile:** 0180_LaundryKilat

## Cara Menjalankan
1. Jalankan XAMPP (MySQL), lalu import `database/schema.sql` lewat phpMyAdmin
2. Salin `.env.example` menjadi `.env`, isi `JWT_ACCESS_SECRET` dan `JWT_REFRESH_SECRET`
3. `npm install` lalu `npm run dev`
4. Server berjalan di `http://localhost:3000`

Semua endpoint selain register/login/refresh/logout memakai header `Authorization: Bearer <accessToken>`.
Format respons: `{ "message": "...", "data": ... }`

## Endpoint
### Auth
| Method | Endpoint | Akses | Keterangan |
|---|---|---|---|
| POST | /api/auth/register | Publik | Registrasi pelanggan |
| POST | /api/auth/login | Publik | Login (access + refresh token) |
| POST | /api/auth/refresh | Publik | Access token baru |
| POST | /api/auth/logout | Publik | Hapus refresh token |
| GET | /api/auth/me | Login | Profil user |
| PUT | /api/auth/me | Login | Ubah profil sendiri (nama, no HP, password) |

### Layanan Express
| Method | Endpoint | Akses | Keterangan |
|---|---|---|---|
| GET | /api/layanan?search= | Login | Daftar & cari layanan |
| GET | /api/layanan/:id | Login | Detail layanan |
| POST | /api/layanan | Admin | Tambah layanan |
| PUT | /api/layanan/:id | Admin | Ubah layanan |
| DELETE | /api/layanan/:id | Admin | Hapus (ditolak jika dipakai pesanan aktif) |

### Alamat
| Method | Endpoint | Akses | Keterangan |
|---|---|---|---|
| GET | /api/alamat?search= | Pelanggan | Daftar alamat milik sendiri |
| GET | /api/alamat/:id | Pelanggan | Detail alamat |
| POST | /api/alamat | Pelanggan | Tambah alamat |
| PUT | /api/alamat/:id | Pelanggan | Ubah alamat |
| DELETE | /api/alamat/:id | Pelanggan | Hapus (ditolak jika dipakai pesanan aktif) |

### Pesanan
| Method | Endpoint | Akses | Keterangan |
|---|---|---|---|
| GET | /api/pesanan?search=&status= | Login | Cari berdasarkan nomor pesanan & filter status. Admin: semua, pelanggan: miliknya, kurir: yang ditugaskan |
| GET | /api/pesanan/:id | Login | Detail + riwayat status + jadwal |
| GET | /api/pesanan/:id/log | Login | Riwayat status (log_status) |
| POST | /api/pesanan | Pelanggan | Buat pesanan |
| PUT | /api/pesanan/:id | Pelanggan, Admin | Pelanggan: ubah sebelum dijemput. Admin: isi berat → total & estimasi otomatis |
| PATCH | /api/pesanan/:id/status | Admin | Ubah status sesuai alur |
| PATCH | /api/pesanan/:id/batal | Pelanggan | Batalkan sebelum dijemput |
| DELETE | /api/pesanan/:id | Admin | Hapus pesanan yang dibatalkan |

Alur status: `menunggu_jemput → dijemput → dicuci → siap_antar → diantar → selesai` (atau `dibatalkan` sebelum dijemput).

### Jadwal Antar-Jemput
| Method | Endpoint | Akses | Keterangan |
|---|---|---|---|
| GET | /api/jadwal?search=&status=&jenis=&tanggal= | Admin, Kurir | Admin: semua, kurir: tugasnya |
| GET | /api/jadwal/:id | Admin, Kurir | Detail jadwal |
| POST | /api/jadwal | Admin | Tugaskan kurir (jemput/antar) |
| PUT | /api/jadwal/:id | Admin | Ganti kurir/waktu selama belum berjalan |
| PATCH | /api/jadwal/:id/status | Kurir | `berjalan` / `selesai` (+ `foto_bukti`), status pesanan ikut berubah |
| DELETE | /api/jadwal/:id | Admin | Hapus jadwal yang belum berjalan |

### Pengguna (Admin)
| Method | Endpoint | Akses | Keterangan |
|---|---|---|---|
| GET | /api/pengguna?search=&role= | Admin | Daftar pengguna |
| GET | /api/pengguna/:id | Admin | Detail pengguna |
| POST | /api/pengguna | Admin | Tambah akun (kurir/admin/pelanggan) |
| PUT | /api/pengguna/:id | Admin | Ubah akun (password opsional) |
| DELETE | /api/pengguna/:id | Admin | Hapus (ditolak jika punya riwayat) |

## Progress Mingguan (Weekly Progress)
### Minggu 1 (21 – 27 Desember 2026)
**21 Desember 2026**
- **Setup project & database** (`f9f3084`, `83e93aa`, `6accaac`): inisialisasi Express dan dependency, README awal, rancangan skema MySQL 7 tabel.
- **Autentikasi JWT** (`9bdc588`, `6091bab`, `47cc2ca`, `385815d`, `dabc4f8`): connection pool database, access & refresh token, middleware `verifyToken` dan `authorizeRoles`, endpoint register/login/refresh/logout/me, server Express.
- **Perbaikan koneksi database** (`c810f8b`): host database memakai `127.0.0.1`.
- **CRUDS Layanan Express** (`6f09cd6`, `14d879a`): tambah, lihat, cari, ubah, hapus layanan; perubahan data khusus admin.
- **CRUDS Alamat** (`966c7a1`, `75f785c`, `4f13a68`): alamat milik pelanggan yang login, hapus ditolak jika dipakai pesanan aktif.

**22 Desember 2026**
- **Perbaikan format angka** (`f4b1504`): kolom DECIMAL dikirim sebagai angka.
- **Alur status & log status** (`18ad9a2`, `f16fbd5`): helper error HTTP, aturan alur status pesanan, pencatatan otomatis ke tabel `log_status`.
- **CRUDS Pesanan** (`3c57c7e`, `c28accc`): buat, lihat, cari, filter, ubah, batal, hapus; total harga dihitung otomatis; hak akses per role.
- **CRUDS Jadwal Antar-Jemput** (`b9b78b9`, `fe946c3`): admin menugaskan kurir; status jadwal kurir menggerakkan status pesanan.
- **CRUDS Pengguna & Kurir** (`fb16fb0`, `243458d`, `9563363`): admin mengelola akun, pendaftaran route pesanan, jadwal, dan pengguna.
- **Dokumentasi** (`2c87176`, `f6caab0`): perbaikan nama repository, isi README, dan NIM.

**23 Desember 2026**
- **Validasi alamat** (`882479f`): uji coba pembatasan jumlah alamat pelanggan.

**24 Desember 2026**
- **Penyesuaian dengan SRS** (`5c6c1da`, `454d0c3`, `52185cc`): pelanggan dapat menyimpan lebih dari satu alamat (F-04), estimasi selesai dihitung saat cucian dijemput (FR-PSN-07), pencarian berdasarkan nomor pesanan (FR-PSN-05), admin hanya menghapus pesanan yang dibatalkan (FR-PSN-04).
- **Filter jadwal per tanggal** (`92dfb66`): parameter `tanggal` pada daftar jadwal (FR-JDW-05).
- **Ubah profil** (`3be0a7e`): endpoint `PUT /api/auth/me` untuk mengubah nama, no HP, dan password.
