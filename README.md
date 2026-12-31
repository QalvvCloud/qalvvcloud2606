# Qalvv Market

Starter website toko hosting dengan tema Purple Neon.

## Menjalankan di komputer / VPS
1. Install Node.js 18 atau lebih baru.
2. Salin `.env.example` menjadi `.env`.
3. Ubah `SESSION_SECRET`, `ADMIN_USER`, dan `ADMIN_PASSWORD`.
4. Jalankan `npm install`.
5. Jalankan `npm start`.
6. Buka `http://localhost:3000`.
7. Admin: `http://localhost:3000/admin/login`.

## Yang sudah berfungsi
- Halaman depan responsif dan katalog paket.
- Form checkout dan pembuatan nomor pesanan.
- Halaman cek status pesanan.
- Login admin menggunakan session.
- Admin dapat menambah/menghapus produk dan mengubah status pesanan.
- Penyimpanan data awal melalui `data.json`.

## Sebelum dipakai menerima pelanggan sungguhan
Ini adalah starter MVP, bukan layanan produksi siap transaksi otomatis. Pembayaran QRIS belum terhubung; jangan menganggap pesanan sudah dibayar hanya dari formulir checkout. Hubungkan payment gateway resmi dan verifikasi webhook di backend. Integrasi Pterodactyl juga belum melakukan provisioning; tambahkan pemanggilan API server setelah pembayaran tervalidasi.

Wajib sebelum deployment:
- Ganti kredensial admin dan session secret.
- Gunakan HTTPS.
- Tambahkan database produksi (MySQL/PostgreSQL), backup, validasi input, rate limiting, CSRF protection, dan kebijakan privasi.
- Simpan API key Pterodactyl hanya di environment server, jangan pernah di frontend.
- Jangan gunakan akun admin panel untuk operasi pelanggan; gunakan API key dengan hak minimum.
- Atur domain dan reverse proxy (misalnya Nginx).

## Variabel environment
Lihat `.env.example`. `PTERODACTYL_URL` dan `PTERODACTYL_API_KEY` disediakan sebagai konfigurasi awal untuk integrasi berikutnya.
