const pool = require('../config/db');

// GET /api/alamat?search= (milik pelanggan yang login)
exports.getAll = async (req, res) => {
  try {
    const search = `%${req.query.search || ''}%`;
    const [rows] = await pool.query(
      'SELECT * FROM alamat WHERE user_id = ? AND (label LIKE ? OR alamat_lengkap LIKE ?) ORDER BY id DESC',
      [req.user.id, search, search]
    );
    return res.json({ message: 'Daftar alamat', data: rows });
  } catch (err) {
    return res.status(500).json({ message: err.message, data: null });
  }
};

// GET /api/alamat/:id
exports.getById = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM alamat WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Alamat tidak ditemukan', data: null });
    return res.json({ message: 'Detail alamat', data: rows[0] });
  } catch (err) {
    return res.status(500).json({ message: err.message, data: null });
  }
};

// POST /api/alamat
exports.create = async (req, res) => {
  try {
    const { label, alamat_lengkap, catatan } = req.body;
    if (!label || !alamat_lengkap) {
      return res.status(400).json({ message: 'Label dan alamat lengkap wajib diisi', data: null });
    }
    // Setiap pelanggan hanya boleh punya 1 alamat
    const [ada] = await pool.query('SELECT COUNT(*) AS jumlah FROM alamat WHERE user_id = ?', [req.user.id]);
    if (ada[0].jumlah > 0) {
      return res.status(409).json({
        message: 'Kamu sudah memiliki alamat. Silakan ubah alamat yang ada.',
        data: null,
      });
    }
    const [hasil] = await pool.query(
      'INSERT INTO alamat (user_id, label, alamat_lengkap, catatan) VALUES (?, ?, ?, ?)',
      [req.user.id, label, alamat_lengkap, catatan || null]
    );
    return res.status(201).json({
      message: 'Alamat berhasil ditambahkan',
      data: { id: hasil.insertId, user_id: req.user.id, label, alamat_lengkap, catatan: catatan || null },
    });
  } catch (err) {
    return res.status(500).json({ message: err.message, data: null });
  }
};

// PUT /api/alamat/:id
exports.update = async (req, res) => {
  try {
    const { label, alamat_lengkap, catatan } = req.body;
    if (!label || !alamat_lengkap) {
      return res.status(400).json({ message: 'Label dan alamat lengkap wajib diisi', data: null });
    }
    const [hasil] = await pool.query(
      'UPDATE alamat SET label = ?, alamat_lengkap = ?, catatan = ? WHERE id = ? AND user_id = ?',
      [label, alamat_lengkap, catatan || null, req.params.id, req.user.id]
    );
    if (hasil.affectedRows === 0) return res.status(404).json({ message: 'Alamat tidak ditemukan', data: null });
    return res.json({ message: 'Alamat berhasil diubah', data: { id: Number(req.params.id), label, alamat_lengkap, catatan } });
  } catch (err) {
    return res.status(500).json({ message: err.message, data: null });
  }
};

// DELETE /api/alamat/:id
exports.remove = async (req, res) => {
  try {
    const [aktif] = await pool.query(
      "SELECT COUNT(*) AS jumlah FROM pesanan WHERE alamat_id = ? AND status NOT IN ('selesai','dibatalkan')",
      [req.params.id]
    );
    if (aktif[0].jumlah > 0) {
      return res.status(409).json({ message: 'Alamat sedang dipakai pesanan aktif', data: null });
    }
    const [hasil] = await pool.query('DELETE FROM alamat WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    if (hasil.affectedRows === 0) return res.status(404).json({ message: 'Alamat tidak ditemukan', data: null });
    return res.json({ message: 'Alamat berhasil dihapus', data: null });
  } catch (err) {
    return res.status(500).json({ message: err.message, data: null });
  }
};
