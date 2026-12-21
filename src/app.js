const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const layananRoutes = require('./routes/layananRoutes');
const alamatRoutes = require('./routes/alamatRoutes');
const pesananRoutes = require('./routes/pesananRoutes');
const jadwalRoutes = require('./routes/jadwalRoutes');
const penggunaRoutes = require('./routes/penggunaRoutes');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => res.json({ message: 'Laundry Kilat API berjalan' }));

app.use('/api/auth', authRoutes);
app.use('/api/layanan', layananRoutes);
app.use('/api/alamat', alamatRoutes);
app.use('/api/pesanan', pesananRoutes);
app.use('/api/jadwal', jadwalRoutes);
app.use('/api/pengguna', penggunaRoutes);

module.exports = app;
