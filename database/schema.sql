CREATE DATABASE IF NOT EXISTS laundry_kilat;
USE laundry_kilat;

CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nama VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    no_hp VARCHAR(20),
    role ENUM('admin','kurir','pelanggan') NOT NULL DEFAULT 'pelanggan',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE refresh_tokens (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    token VARCHAR(500) NOT NULL,
    expires_at DATETIME NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE layanan_express (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nama_layanan VARCHAR(100) NOT NULL,
    durasi_jam INT NOT NULL,
    harga_per_kg DECIMAL(10,2) NOT NULL,
    deskripsi TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE alamat (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    label VARCHAR(50) NOT NULL,
    alamat_lengkap TEXT NOT NULL,
    catatan VARCHAR(255),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE pesanan (
    id INT AUTO_INCREMENT PRIMARY KEY,
    pelanggan_id INT NOT NULL,
    layanan_id INT NOT NULL,
    alamat_id INT NOT NULL,
    berat_kg DECIMAL(5,2),
    total_harga DECIMAL(10,2),
    status ENUM('menunggu_jemput','dijemput','dicuci','siap_antar','diantar','selesai','dibatalkan')
        NOT NULL DEFAULT 'menunggu_jemput',
    estimasi_selesai DATETIME,
    catatan VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (pelanggan_id) REFERENCES users(id),
    FOREIGN KEY (layanan_id) REFERENCES layanan_express(id),
    FOREIGN KEY (alamat_id) REFERENCES alamat(id)
);

CREATE TABLE jadwal_antar_jemput (
    id INT AUTO_INCREMENT PRIMARY KEY,
    pesanan_id INT NOT NULL,
    kurir_id INT NOT NULL,
    jenis ENUM('jemput','antar') NOT NULL,
    waktu_jadwal DATETIME NOT NULL,
    status ENUM('dijadwalkan','berjalan','selesai') NOT NULL DEFAULT 'dijadwalkan',
    foto_bukti VARCHAR(255),
    FOREIGN KEY (pesanan_id) REFERENCES pesanan(id) ON DELETE CASCADE,
    FOREIGN KEY (kurir_id) REFERENCES users(id)
);

CREATE TABLE log_status (
    id INT AUTO_INCREMENT PRIMARY KEY,
    pesanan_id INT NOT NULL,
    status VARCHAR(30) NOT NULL,
    keterangan VARCHAR(255),
    diubah_oleh INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (pesanan_id) REFERENCES pesanan(id) ON DELETE CASCADE,
    FOREIGN KEY (diubah_oleh) REFERENCES users(id)
);
