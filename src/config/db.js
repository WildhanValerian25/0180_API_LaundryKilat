const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  // Kolom DECIMAL (harga, berat) dikirim sebagai angka, bukan string "15000.00"
  decimalNumbers: true,
});

module.exports = pool;
