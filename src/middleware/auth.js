const jwt = require('jsonwebtoken');

// Cek access token di header Authorization: Bearer <token>
const verifyToken = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Token tidak ditemukan', data: null });
  }
  try {
    req.user = jwt.verify(header.split(' ')[1], process.env.JWT_ACCESS_SECRET);
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Token tidak valid atau kedaluwarsa', data: null });
  }
};

// Batasi akses berdasarkan role, contoh: authorizeRoles('admin')
const authorizeRoles = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ message: 'Akses ditolak untuk role ini', data: null });
  }
  next();
};

module.exports = { verifyToken, authorizeRoles };
