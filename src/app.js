const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const layananRoutes = require('./routes/layananRoutes');
const alamatRoutes = require('./routes/alamatRoutes');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => res.json({ message: 'Laundry Kilat API berjalan' }));
app.use('/api/auth', authRoutes);
app.use('/api/layanan', layananRoutes);
app.use('/api/alamat', alamatRoutes);

module.exports = app;
