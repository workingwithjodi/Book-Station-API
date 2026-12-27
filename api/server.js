const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const mysql = require('mysql2/promise');
const multer = require('multer');

const IS_VERCEL = Boolean(process.env.VERCEL);
const DB_NAME = process.env.DB_NAME || 'koleksi_buku';
const useSsl = process.env.DB_SSL === 'true' || config.port === 4000;

// Setting database (default Laragon/XAMPP: user root, password kosong)
const config = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
};
//const db = mysql.createPool({ ...config, database: 'koleksi_buku' });
const db = mysql.createPool({
  ...config,
  database: DB_NAME,
  ...(useSsl ? { ssl: { minVersion: 'TLSv1.2', rejectUnauthorized: true } } : {}),
  waitForConnections: true,
  connectionLimit: IS_VERCEL ? 2 : 10,
});

const STATUS = ['mau', 'sedang', 'selesai'];
// const UPLOAD_DIR = path.join(__dirname, 'uploads');
// const FILES_DIR = path.join(__dirname, 'files'); // file PDF
// fs.mkdirSync(UPLOAD_DIR, { recursive: true });
// fs.mkdirSync(FILES_DIR, { recursive: true });
const BASE_DIR = IS_VERCEL ? '/tmp' : __dirname;
const UPLOAD_DIR = path.join(BASE_DIR, 'uploads');
const FILES_DIR = path.join(BASE_DIR, 'files');

for (const dir of [UPLOAD_DIR, FILES_DIR]) {
  try {
    fs.mkdirSync(dir, { recursive: true });
  } catch (err) {
    if (!IS_VERCEL) throw err;
  }
}

// Buat database, tabel, dan data contoh otomatis (aman dijalankan berulang)
async function setupDatabase() {
  const conn = await mysql.createConnection({ ...config, multipleStatements: true });
  await conn.query(fs.readFileSync(path.join(__dirname, 'database.sql'), 'utf8'));

  // Database versi lama belum punya kolom status & sampul: tambahkan otomatis
  const [cols] = await conn.query(
    "SELECT COLUMN_NAME AS name FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = 'koleksi_buku' AND TABLE_NAME = 'books'"
  );
  const has = new Set(cols.map((c) => c.name));
  const baru = [
    ['status', "ENUM('mau','sedang','selesai') NOT NULL DEFAULT 'mau' AFTER tahun"],
    ['sampul', 'VARCHAR(100) NULL AFTER status'],
    ['berkas', 'VARCHAR(100) NULL'],
    ['ukuran', 'INT UNSIGNED NULL'],
    ['halaman', 'INT UNSIGNED NOT NULL DEFAULT 0'],
    ['total_halaman', 'INT UNSIGNED NOT NULL DEFAULT 0'],
    ['terakhir_dibuka', 'DATETIME NULL'],
    ['dihapus', 'DATETIME NULL'], // terisi = ada di Sampah
  ];
  for (const [name, ddl] of baru) {
    if (!has.has(name)) await conn.query(`ALTER TABLE koleksi_buku.books ADD COLUMN ${name} ${ddl}`);
  }

  // Versi lama membatasi username 50 huruf; email butuh lebih panjang
  await conn.query('ALTER TABLE koleksi_buku.users MODIFY username VARCHAR(100) NOT NULL');

  // Contoh data, hanya jika tabel masih kosong
  const [[{ total }]] = await conn.query('SELECT COUNT(*) AS total FROM koleksi_buku.books');
  if (!total) {
    await conn.query(
      "INSERT INTO koleksi_buku.books (judul, penulis, tahun, status, favorit) VALUES ('Laskar Pelangi', 'Andrea Hirata', 2005, 'selesai', 1), ('Bumi Manusia', 'Pramoedya Ananta Toer', 1980, 'sedang', 0), ('Atomic Habits', 'James Clear', 2018, 'mau', 0)"
    );
  }
  await conn.end();
}

const bad = (status, message) => Object.assign(new Error(message), { status, userMessage: message });

// Simpan gambar (data URL base64) ke folder uploads, kembalikan nama filenya
function saveImage(input) {
  const base64 = String(input).replace(/^data:image\/[\w+.-]+;base64,/, '');
  const buf = Buffer.from(base64, 'base64');
  if (buf.length < 12) throw bad(400, 'Gambar tidak valid.');
  if (buf.length > 5 * 1024 * 1024) throw bad(413, 'Gambar terlalu besar (maksimal 5 MB).');

  let ext = null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) ext = 'jpg';
  else if (buf.subarray(0, 4).toString('hex') === '89504e47') ext = 'png';
  else if (buf.subarray(0, 4).toString() === 'RIFF' && buf.subarray(8, 12).toString() === 'WEBP') ext = 'webp';
  if (!ext) throw bad(400, 'Format gambar harus JPG, PNG, atau WEBP.');

  const name = `${crypto.randomUUID()}.${ext}`;
  fs.writeFileSync(path.join(UPLOAD_DIR, name), buf);
  return name;
}

function removeFile(name, dir = UPLOAD_DIR) {
  if (name && /^[\w-]+\.(jpg|png|webp|pdf)$/.test(name)) {
    fs.rm(path.join(dir, name), { force: true }, () => {});
  }
}

// Upload PDF (streaming ke disk, maksimal 300 MB)
const pdfUpload = multer({
  storage: multer.diskStorage({
    destination: FILES_DIR,
    filename: (req, file, cb) => cb(null, `${crypto.randomUUID()}.pdf`),
  }),
  limits: { fileSize: 300 * 1024 * 1024 },
}).single('file');

const app = express();

// Izinkan versi web (port 8082) mengakses API
app.use((req, res, next) => {
  res.set({
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE',
  });
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

// Gambar sampul bisa dibuka langsung lewat alamat /uploads/namafile
app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '7d', immutable: true }));
app.use(express.json({ limit: '8mb' }));

// Pembaca PDF (halaman reader + mesin pdf.js), dipakai oleh aplikasi
app.use('/pdfjs', express.static(path.join(__dirname, 'node_modules', 'pdfjs-dist'), { maxAge: '7d' }));
app.use('/reader', express.static(path.join(__dirname, 'public')));

const toBook = (row) => ({ ...row, favorit: Boolean(row.favorit) });

// Validasi input tambah/edit
function readBody(req) {
  const b = req.body || {};
  const judul = String(b.judul ?? '').trim();
  const penulis = String(b.penulis ?? '').trim();
  const teksTahun = String(b.tahun ?? '').trim();
  const status = String(b.status ?? 'mau');
  if (!judul) return { error: 'Judul wajib diisi.' };
  if (judul.length > 150 || penulis.length > 100) return { error: 'Judul atau penulis terlalu panjang.' };
  if (teksTahun && !/^\d{4}$/.test(teksTahun)) return { error: 'Tahun harus 4 angka.' };
  if (!STATUS.includes(status)) return { error: 'Status tidak valid.' };
  return { values: { judul, penulis, tahun: teksTahun ? Number(teksTahun) : null, status } };
}

const notFound = (res) => res.status(404).json({ message: 'Buku tidak ditemukan.' });

// LOGIN (dummy). Token disimpan di memori: kalau server restart, login lagi.
const sessions = new Set();
const getToken = (req) => (req.get('Authorization') || '').replace('Bearer ', '');

// DAFTAR: username berupa email dan tidak boleh sama
app.post('/register', async (req, res) => {
  const email = String(req.body?.username ?? '').trim().toLowerCase();
  const password = String(req.body?.password ?? '');
  if (email.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ message: 'Username harus berupa email, contoh: nama@email.com' });
  }
  if (password.length < 5) return res.status(400).json({ message: 'Password minimal 5 karakter.' });
  try {
    await db.execute('INSERT INTO users (username, password) VALUES (?, SHA2(?, 256))', [email, password]);
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'Email sudah terdaftar. Silakan masuk.' });
    throw e;
  }
  const token = crypto.randomUUID();
  sessions.add(token);
  res.status(201).json({ token, username: email });
});

app.post('/login', async (req, res) => {
  const [rows] = await db.execute(
    'SELECT username FROM users WHERE username = ? AND password = SHA2(?, 256)',
    [String(req.body?.username ?? '').trim(), String(req.body?.password ?? '')]
  );
  if (!rows.length) return res.status(401).json({ message: 'Username atau password salah.' });
  const token = crypto.randomUUID();
  sessions.add(token);
  res.json({ token, username: rows[0].username });
});

app.post('/logout', (req, res) => {
  sessions.delete(getToken(req));
  res.json({ message: 'Berhasil keluar.' });
});

// File PDF: wajib login (token lewat ?t=). Mendukung Range supaya PDF besar cepat dibuka.
app.use('/files', (req, res, next) => {
  if (!sessions.has(String(req.query.t || ''))) return res.status(401).json({ message: 'Silakan login dulu.' });
  next();
}, express.static(FILES_DIR));

// Semua endpoint buku wajib login
app.use('/books', (req, res, next) => {
  if (!sessions.has(getToken(req))) return res.status(401).json({ message: 'Silakan login dulu.' });
  next();
});

// READ
app.get('/books', async (req, res) => {
  const [rows] = await db.query('SELECT * FROM books ORDER BY COALESCE(terakhir_dibuka, dibuat) DESC, id DESC');
  res.json(rows.map(toBook));
});

// UPLOAD PDF -> otomatis jadi buku baru
app.post('/books/upload', (req, res, next) => {
  pdfUpload(req, res, async (err) => {
    try {
      if (err) {
        if (err.code === 'LIMIT_FILE_SIZE') throw bad(413, 'File terlalu besar (maksimal 300 MB).');
        throw err;
      }
      if (!req.file) throw bad(400, 'Pilih file PDF dulu.');
      const head = Buffer.alloc(5);
      const fd = fs.openSync(req.file.path, 'r');
      fs.readSync(fd, head, 0, 5, 0);
      fs.closeSync(fd);
      if (head.toString() !== '%PDF-') {
        removeFile(req.file.filename, FILES_DIR);
        throw bad(400, 'File bukan PDF yang valid.');
      }
      const judul = String(req.body?.judul ?? '').trim().slice(0, 150) || 'Tanpa judul';
      const [result] = await db.execute(
        'INSERT INTO books (judul, penulis, status, berkas, ukuran) VALUES (?, \'\', \'sedang\', ?, ?)',
        [judul, req.file.filename, req.file.size]
      );
      res.status(201).json({ id: result.insertId });
    } catch (e) {
      if (req.file && e.userMessage) removeFile(req.file.filename, FILES_DIR);
      next(e);
    }
  });
});

// Simpan progres baca (halaman terakhir). Status ikut berubah otomatis.
app.patch('/books/:id/progress', async (req, res) => {
  const [rows] = await db.execute('SELECT status, halaman, total_halaman FROM books WHERE id = ?', [req.params.id]);
  if (!rows.length) return notFound(res);
  const old = rows[0];
  const total = Number.isInteger(req.body?.total) && req.body.total > 0 ? req.body.total : old.total_halaman;
  let { status, halaman } = old;
  let dibuka = false;
  if (Number.isInteger(req.body?.halaman) && req.body.halaman >= 1) {
    halaman = total ? Math.min(req.body.halaman, total) : req.body.halaman;
    dibuka = true;
    if (total && halaman >= total) status = 'selesai';
    else if (status === 'mau') status = 'sedang';
  }
  await db.execute(
    `UPDATE books SET halaman = ?, total_halaman = ?, status = ?${dibuka ? ', terakhir_dibuka = NOW()' : ''} WHERE id = ?`,
    [halaman, total, status, req.params.id]
  );
  res.json({ message: 'Progres disimpan.' });
});

// Pasang sampul dari halaman pertama PDF (dikirim oleh halaman pembaca)
app.put('/books/:id/sampul', async (req, res) => {
  const [rows] = await db.execute('SELECT sampul FROM books WHERE id = ?', [req.params.id]);
  if (!rows.length) return notFound(res);
  if (!req.body?.gambar) throw bad(400, 'Gambar kosong.');
  const baru = saveImage(req.body.gambar);
  await db.execute('UPDATE books SET sampul = ? WHERE id = ?', [baru, req.params.id]);
  removeFile(rows[0].sampul);
  res.json({ message: 'Sampul dipasang.' });
});

// CREATE
app.post('/books', async (req, res) => {
  const { error, values } = readBody(req);
  if (error) return res.status(400).json({ message: error });
  const sampul = req.body.gambar ? saveImage(req.body.gambar) : null;
  try {
    const [result] = await db.execute(
      'INSERT INTO books (judul, penulis, tahun, status, sampul) VALUES (?, ?, ?, ?, ?)',
      [values.judul, values.penulis, values.tahun, values.status, sampul]
    );
    res.status(201).json({ id: result.insertId });
  } catch (e) {
    removeFile(sampul);
    throw e;
  }
});

// UPDATE
app.put('/books/:id', async (req, res) => {
  const { error, values } = readBody(req);
  if (error) return res.status(400).json({ message: error });
  const [rows] = await db.execute('SELECT sampul FROM books WHERE id = ?', [req.params.id]);
  const old = rows[0];
  if (!old) return notFound(res);

  let sampul = old.sampul;
  let baru = null;
  if (req.body.gambar) sampul = baru = saveImage(req.body.gambar);
  else if (req.body.hapusSampul) sampul = null;

  try {
    await db.execute(
      'UPDATE books SET judul = ?, penulis = ?, tahun = ?, status = ?, sampul = ? WHERE id = ?',
      [values.judul, values.penulis, values.tahun, values.status, sampul, req.params.id]
    );
  } catch (e) {
    removeFile(baru);
    throw e;
  }
  if (sampul !== old.sampul) removeFile(old.sampul);
  res.json({ message: 'Buku diperbarui.' });
});

// Ubah status baca
app.patch('/books/:id/status', async (req, res) => {
  const status = String(req.body?.status ?? '');
  if (!STATUS.includes(status)) return res.status(400).json({ message: 'Status tidak valid.' });
  const [result] = await db.execute('UPDATE books SET status = ? WHERE id = ?', [status, req.params.id]);
  if (!result.affectedRows) return notFound(res);
  res.json({ message: 'Status diperbarui.' });
});

// Tandai / batalkan favorit
app.patch('/books/:id/favorit', async (req, res) => {
  const [result] = await db.execute('UPDATE books SET favorit = ? WHERE id = ?', [req.body?.favorit ? 1 : 0, req.params.id]);
  if (!result.affectedRows) return notFound(res);
  res.json({ message: 'Favorit diperbarui.' });
});

// DELETE = pindah ke Sampah (masih bisa dipulihkan)
app.delete('/books/:id', async (req, res) => {
  const [result] = await db.execute('UPDATE books SET dihapus = NOW() WHERE id = ?', [req.params.id]);
  if (!result.affectedRows) return notFound(res);
  res.json({ message: 'Dipindah ke Sampah.' });
});

// Pulihkan dari Sampah
app.post('/books/:id/pulihkan', async (req, res) => {
  const [result] = await db.execute('UPDATE books SET dihapus = NULL WHERE id = ?', [req.params.id]);
  if (!result.affectedRows) return notFound(res);
  res.json({ message: 'Buku dipulihkan.' });
});

// Hapus permanen (file PDF dan sampul ikut terhapus)
app.delete('/books/:id/permanen', async (req, res) => {
  const [rows] = await db.execute('SELECT sampul, berkas FROM books WHERE id = ?', [req.params.id]);
  if (!rows.length) return notFound(res);
  await db.execute('DELETE FROM books WHERE id = ?', [req.params.id]);
  removeFile(rows[0].sampul);
  removeFile(rows[0].berkas, FILES_DIR);
  res.json({ message: 'Buku dihapus permanen.' });
});

app.use((err, req, res, next) => {
  if (err.userMessage) return res.status(err.status).json({ message: err.userMessage });
  if (err.type === 'entity.too.large') return res.status(413).json({ message: 'Gambar terlalu besar. Pilih gambar yang lebih kecil.' });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ message: 'Data tidak valid.' });
  console.error(err);
  res.status(500).json({ message: 'Server error. Cek terminal API dan pastikan MySQL menyala.' });
});

// const PORT = process.env.PORT || 3000;
// setupDatabase()
//   .then(() => app.listen(PORT, '0.0.0.0', () => console.log(`API jalan di http://localhost:${PORT}`)))
//   .catch((err) => {
//     console.error('Gagal konek ke MySQL. Pastikan MySQL sudah menyala (Laragon / XAMPP).');
//     console.error(err.message);
//     process.exit(1);
//   });
const PORT = process.env.PORT || 3000;
if (!IS_VERCEL) {
  const initDb = process.env.SKIP_DB_SETUP === 'true' ? Promise.resolve() : setupDatabase();
  initDb
    .then(() => app.listen(PORT, '0.0.0.0', () => console.log(`API jalan di http://localhost:${PORT}`)))
    .catch((err) => {
      console.error('Gagal konek ke MySQL / setupDatabase:', err.message);
      process.exit(1);
    });
}

module.exports = app;
