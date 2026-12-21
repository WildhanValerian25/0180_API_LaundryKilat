const { httpError } = require('./httpError');

// Alur status pesanan yang diizinkan (status lama -> status berikutnya)
const ALUR_STATUS = {
  menunggu_jemput: ['dijemput', 'dibatalkan'],
  dijemput: ['dicuci'],
  dicuci: ['siap_antar'],
  siap_antar: ['diantar'],
  diantar: ['selesai'],
  selesai: [],
  dibatalkan: [],
};

const STATUS_VALID = Object.keys(ALUR_STATUS);

const bolehUbah = (lama, baru) => (ALUR_STATUS[lama] || []).includes(baru);

// Simpan riwayat perubahan status ke tabel log_status
const catatLog = (conn, pesananId, status, userId, keterangan) =>
  conn.query(
    'INSERT INTO log_status (pesanan_id, status, keterangan, diubah_oleh) VALUES (?, ?, ?, ?)',
    [pesananId, status, keterangan || null, userId]
  );

// Ubah status pesanan sesuai alur, lalu catat ke log (dipakai di dalam transaksi)
const ubahStatus = async (conn, pesanan, statusBaru, userId, keterangan) => {
  if (!bolehUbah(pesanan.status, statusBaru)) {
    throw httpError(400, `Status tidak bisa diubah dari ${pesanan.status} ke ${statusBaru}`);
  }
  await conn.query('UPDATE pesanan SET status = ? WHERE id = ?', [statusBaru, pesanan.id]);
  await catatLog(conn, pesanan.id, statusBaru, userId, keterangan);
};

module.exports = { ALUR_STATUS, STATUS_VALID, bolehUbah, catatLog, ubahStatus };
