// Membuat error yang membawa kode status HTTP, contoh: throw httpError(404, 'Pesanan tidak ditemukan')
const httpError = (status, message) => {
  const err = new Error(message);
  err.status = status;
  return err;
};

// Kirim error ke client dengan format { message, data: null }
const kirimError = (res, err) =>
  res.status(err.status || 500).json({ message: err.message, data: null });

module.exports = { httpError, kirimError };
