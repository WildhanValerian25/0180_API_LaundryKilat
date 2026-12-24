const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const { generateAccessToken, generateRefreshToken } = require('../utils/token');

const REFRESH_DAYS = 7;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

exports.register = async (req, res) => {
  try {
    const { nama, email, password, no_hp } = req.body;
    if (!nama || !email || !password) {
      return res.status(400).json({ message: 'Nama, email, dan password wajib diisi', data: null });
    }
    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({ message: 'Format email tidak valid', data: null });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password minimal 6 karakter', data: null });
    }
    const [cek] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (cek.length > 0) {
      return res.status(409).json({ message: 'Email sudah terdaftar', data: null });
    }
    const hash = await bcrypt.hash(password, 10);
    const [hasil] = await pool.query(
      'INSERT INTO users (nama, email, password, no_hp, role) VALUES (?, ?, ?, ?, ?)',
      [nama, email, hash, no_hp || null, 'pelanggan']
    );
    return res.status(201).json({
      message: 'Registrasi berhasil',
      data: { id: hasil.insertId, nama, email, role: 'pelanggan' },
    });
  } catch (err) {
    return res.status(500).json({ message: err.message, data: null });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email dan password wajib diisi', data: null });
    }
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    if (rows.length === 0 || !(await bcrypt.compare(password, rows[0].password))) {
      return res.status(401).json({ message: 'Email atau password salah', data: null });
    }
    const user = rows[0];
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);
    const expiresAt = new Date(Date.now() + REFRESH_DAYS * 24 * 60 * 60 * 1000);
    await pool.query(
      'INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES (?, ?, ?)',
      [user.id, refreshToken, expiresAt]
    );
    return res.json({
      message: 'Login berhasil',
      data: {
        accessToken,
        refreshToken,
        user: { id: user.id, nama: user.nama, email: user.email, role: user.role },
      },
    });
  } catch (err) {
    return res.status(500).json({ message: err.message, data: null });
  }
};

exports.refresh = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json({ message: 'Refresh token wajib dikirim', data: null });
    }
    const [rows] = await pool.query(
      'SELECT * FROM refresh_tokens WHERE token = ? AND expires_at > NOW()', [refreshToken]
    );
    if (rows.length === 0) {
      return res.status(401).json({ message: 'Refresh token tidak valid', data: null });
    }
    let payload;
    try {
      payload = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    } catch (e) {
      return res.status(401).json({ message: 'Refresh token kedaluwarsa', data: null });
    }
    const [users] = await pool.query('SELECT id, role FROM users WHERE id = ?', [payload.id]);
    return res.json({ message: 'Token diperbarui', data: { accessToken: generateAccessToken(users[0]) } });
  } catch (err) {
    return res.status(500).json({ message: err.message, data: null });
  }
};

exports.logout = async (req, res) => {
  try {
    await pool.query('DELETE FROM refresh_tokens WHERE token = ?', [req.body.refreshToken]);
    return res.json({ message: 'Logout berhasil', data: null });
  } catch (err) {
    return res.status(500).json({ message: err.message, data: null });
  }
};

exports.me = async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, nama, email, no_hp, role FROM users WHERE id = ?', [req.user.id]
    );
    return res.json({ message: 'Data user', data: rows[0] });
  } catch (err) {
    return res.status(500).json({ message: err.message, data: null });
  }
};

// PUT /api/auth/me  (ubah profil sendiri: nama, no HP, password opsional)
exports.updateMe = async (req, res) => {
  try {
    const { nama, no_hp, password_lama, password_baru } = req.body;
    if (!nama || !String(nama).trim()) {
      return res.status(400).json({ message: 'Nama wajib diisi', data: null });
    }
    const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [req.user.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'User tidak ditemukan', data: null });

    let hash = rows[0].password;
    if (password_baru) {
      if (password_baru.length < 6) {
        return res.status(400).json({ message: 'Password baru minimal 6 karakter', data: null });
      }
      if (!password_lama || !(await bcrypt.compare(password_lama, rows[0].password))) {
        return res.status(400).json({ message: 'Password lama salah', data: null });
      }
      hash = await bcrypt.hash(password_baru, 10);
    }

    await pool.query('UPDATE users SET nama = ?, no_hp = ?, password = ? WHERE id = ?', [
      String(nama).trim(), no_hp || null, hash, req.user.id,
    ]);
    return res.json({
      message: 'Profil berhasil diperbarui',
      data: { id: rows[0].id, nama: String(nama).trim(), email: rows[0].email, no_hp: no_hp || null, role: rows[0].role },
    });
  } catch (err) {
    return res.status(500).json({ message: err.message, data: null });
  }
};
