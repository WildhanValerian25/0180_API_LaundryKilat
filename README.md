# Laundry Kilat API
REST API untuk aplikasi Laundry Kilat (Express.js + MySQL + JWT).

**Nama:** Wildhan Valerian
**NIM:** (isi NIM)
**Repository Mobile:** XXXX_LaundryKilat

## Cara Menjalankan
1. Jalankan XAMPP (MySQL), lalu import `database/schema.sql` lewat phpMyAdmin
2. Salin `.env.example` menjadi `.env`, isi `JWT_ACCESS_SECRET` dan `JWT_REFRESH_SECRET`
3. `npm install` lalu `npm run dev`
4. Server berjalan di `http://localhost:3000`

## Endpoint
| Method | Endpoint | Akses | Keterangan |
|---|---|---|---|
| POST | /api/auth/register | Publik | Registrasi pelanggan |
| POST | /api/auth/login | Publik | Login (access + refresh token) |
| POST | /api/auth/refresh | Publik | Access token baru |
| POST | /api/auth/logout | Publik | Hapus refresh token |
| GET | /api/auth/me | Login | Profil user |

Format respons: `{ "message": "...", "data": ... }`

## Progress Mingguan (Weekly Progress)
### Minggu 1 (21 – 23 Desember 2026)
- (diisi beserta hash commit)
