# SiPustaka Web (ReactJS + Vite + Tailwind CSS)

Aplikasi frontend ReactJS untuk mengonsumsi REST API Laravel SiPustaka (Modul 11 & Modul 12).

## Cara Menjalankan
1. Pastikan backend Laravel SiPustaka (`php artisan serve`) dan MySQL XAMPP berjalan.
2. Pastikan `.env` pada backend Laravel sudah memiliki `FRONTEND_URL=http://localhost:5173`.
3. Di folder ini, jalankan:
   ```bash
   npm install
   npm run dev
   ```
4. Buka `http://localhost:5173` di browser.

## Build Produksi
```bash
npm run build
npm run preview
```
