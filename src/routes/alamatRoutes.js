const express = require('express');
const router = express.Router();
const alamat = require('../controllers/alamatController');
const { verifyToken, authorizeRoles } = require('../middleware/auth');

// Semua endpoint alamat khusus pelanggan yang sedang login
router.use(verifyToken, authorizeRoles('pelanggan'));

router.get('/', alamat.getAll);
router.get('/:id', alamat.getById);
router.post('/', alamat.create);
router.put('/:id', alamat.update);
router.delete('/:id', alamat.remove);

module.exports = router;
