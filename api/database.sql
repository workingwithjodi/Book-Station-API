CREATE DATABASE IF NOT EXISTS koleksi_buku;
USE koleksi_buku;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100) NOT NULL UNIQUE,
  password CHAR(64) NOT NULL
);

-- Akun dummy: admin / 12345
INSERT IGNORE INTO users (username, password) VALUES ('admin', SHA2('12345', 256));

-- status: mau = mau dibaca, sedang = sedang dibaca, selesai = sudah dibaca
-- sampul: nama file gambar di folder api/uploads
CREATE TABLE IF NOT EXISTS books (
  id INT AUTO_INCREMENT PRIMARY KEY,
  judul VARCHAR(150) NOT NULL,
  penulis VARCHAR(100) NOT NULL,
  tahun SMALLINT UNSIGNED NULL,
  status ENUM('mau', 'sedang', 'selesai') NOT NULL DEFAULT 'mau',
  sampul VARCHAR(100) NULL,
  favorit TINYINT(1) NOT NULL DEFAULT 0,
  dibuat TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
