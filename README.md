# Book Station: perpustakaan PDF + pembaca

React Native (Expo) + Node.js + MySQL.

Perpustakaan PDF pribadi dengan identitas sendiri: ungu terong, pita pembatas kuning, huruf Literata dan Plus Jakarta Sans.

Fitur:
- Navbar (cari, tambah buku, ganti tema) dan sidebar di semua laman. Di HP sidebar jadi rel ikon, tombol menu membukanya penuh
- Kartu "Lanjutkan membaca" di laman Sedang Dibaca
- Menu sidebar: Sedang Dibaca, Buku & Dokumen, Favorit, Mau Dibaca, Sudah Dibaca, Penulis, Sampah, Pengaturan
- Kartu buku dengan sampul, pita persen terbaca, garis progres, dan ikon aksi (favorit, mau dibaca, sudah dibaca, baca, menu)
- **Unggah buku PDF** (sampai 300 MB), sampul otomatis dari halaman pertama
- **Pembaca PDF**: tombol, geser, ketuk sisi layar, panah keyboard, slider halaman, zoom, mode malam
- **Lanjut dari halaman terakhir**; status otomatis (dibuka = Sedang Dibaca, halaman terakhir = Sudah Dibaca)
- **Sampah**: buku yang dihapus bisa dipulihkan, atau dihapus permanen
- Cari, urutkan (terakhir dibuka / judul / penulis), daftar Penulis
- Tema Terang / Gelap (tombol di navbar atau Pengaturan)
- Daftar akun (email + password, email tidak boleh sama) dan login. Semua akun memakai satu rak buku yang sama

**Akun dummy: admin / 12345**

## Instal sekali saja
1. Node.js versi LTS (minimal 22.13): https://nodejs.org
2. MySQL lewat Laragon (https://laragon.org) atau XAMPP (https://www.apachefriends.org)

## Cara jalan (Windows)
1. Extract zip ke folder baru.
2. Nyalakan MySQL (Laragon: Start All, XAMPP: Start pada MySQL).
3. Klik dua kali **jalankan.bat**. Pertama kali agak lama (butuh internet).
4. Buka http://localhost:8082 di browser, lalu login admin / 12345.
5. Klik **Tambah buku** di navbar, pilih **Unggah file PDF**, selesai.

Database dan kolom baru dibuat otomatis, data lama tetap aman.
File PDF tersimpan di folder api/files, gambar sampul di api/uploads.
Untuk berhenti, tutup kedua jendela terminal.

## Cara manual (Windows / Mac / Linux)
Terminal 1:

    cd api
    npm install
    npm start

Terminal 2:

    cd mobile
    npm install
    npx expo start --web --port 8082

## Mau tampil di Android
- HP: instal Expo Go (Play Store), WiFi sama dengan laptop, scan QR di terminal.
  Izinkan Node.js di Firewall Windows.
- Unggah dari HP memakai file manager HP. Pembaca PDF berjalan di WebView,
  jadi pastikan "Android System WebView" / Chrome di HP sudah versi terbaru.

## Kalau bermasalah
- "Tidak bisa terhubung ke server": lihat jendela "API Book Station", pesan errornya ada di situ.
  Biasanya MySQL belum menyala. Kalau root MySQL pakai password, di folder api (PowerShell):
  `$env:DB_PASSWORD="passwordkamu"; npm start`
- PDF dikunci password belum didukung.
- Sampul tidak muncul: tunggu beberapa detik setelah unggah (dibuat otomatis). PDF besar bisa lebih lama.
- Error "dotslash.exe ENOENT" saat start: abaikan, hanya fitur debug yang gagal terpasang.
- Port 8082 dipakai program lain: ubah angka --port di jalankan.bat.

## Catatan
Login dummy untuk belajar dan dipakai di jaringan sendiri. Jangan dipasang di internet
tanpa pengamanan tambahan, karena file PDF tersimpan di server tanpa enkripsi.
