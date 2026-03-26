# 🌾 Sistem Pencatatan dan Pelaporan Persediaan Kelompok Tani

Sistem Pencatatan dan Laporan Keuangan berbasis **Progressive Web App (PWA)** dan terintegrasi secara _Cloud_ dengan **Google Sheets**. Sangat ringan, bisa diakses ketika Offline (Tanpa Internet), dengan desain yang super mudah untuk kalangan orang tua/petani di pedesaan!

---

## 🛠 PANDUAN LENGKAP INSTALASI & DEPLOY

Panduan ini disusun secara rinci dan berurutan. Ikuti langkah 1 sampai selesai agar aplikasi bisa menampung data dari pengguna.

### Langkah 1: Menyiapkan Google Sheets (Database)

1. Buka akun Google Anda lalu pergi ke **Google Sheets** (https://docs.google.com/spreadsheets).
2. Buat **Spreadsheet Baru** (Blank) dan beri nama di pojok kiri atas, misalnya `Database Kelompok Tani`.
3. Anda sebenarnya **TIDAK PERLU** membuat header satu per satu! Saat Web App digunakan pertama kali, kode `Code.gs` dari sistem kami akan **otomatis membuat Sheet "Kas" dan "Gudang"** beserta Headernya untuk Anda.
4. Namun untuk **Utang Piutang** (jika ke depan Anda ingin melakukan pencatatan manual tambahan), Anda bisa menekan tombol **`+` (Add Sheet)** di pojok kiri bawah, lalu ubah nama sheet-nya menjadi `UtangPiutang`.
   - Di Sheet `UtangPiutang` baris ke-1, Anda bisa bebas mengetik Header manual seperti: `Tanggal`, `Nama Orang`, `Hutang/Piutang`, `Jumlah Uang`, `Status Lunas`.

### Langkah 2: Menyiapkan Server Backend (Google Apps Script)

1. Saat masih di dalam file Spreadsheet (Database Kelompok Tani), klik menu **`Extensions` (Ekstensi)** di bagian atas, lalu pilih **`Apps Script`**.
2. Tab baru akan terbuka (layar Apps Script). Akan ada file bernama `Code.gs`.
3. Hapus semua isi bawaan dari `Code.gs`.
4. Buka file `Code.gs` dari folder program ini, lalu **Copy-Paste seluruh isinya** ke layar Google Apps Script tersebut.
5. Klik **Logo Disket** 💾 (atau `Ctrl+S`) di bagian atas untuk menyimpan kode.
6. Sekarang, saatnya mengubah kode ini menjadi API Cloud (Web App):
   - Klik tombol biru **`Deploy`** di pojok kanan atas, pilih **`New Deployment`**.
   - Di jendela pop-up, klik **ikon Gear (Gerigi)** di samping `Select type`, dan centang kotak **`Web App`**.
   - Isi baris _Description_ dengan bebas, contoh: `Sistem Tani API V1`.
   - Pada kolom _Execute as_, pilih: **`Me (Email Anda)`**.
   - Pada kolom _Who has access_, pilih wajib: **`Anyone`** (Penting agar website luar bisa konek).
   - Klik **Deploy**.
   - _Jika ini pertama kali, Google akan meminta konfirmasi izin (Authorize Access). Klik akun email Anda -> pilih `Advanced` (Lanjutan) -> Klik `Go to [Nama Project] (Unsafe)`. Pilih `Allow` (Izinkan)._
7. Setelah selesai diproses, Google akan memberikan tulisan **`Web app URL`**.
8. **Copy URL tersebut!** (Ini sangat penting sebagai penghubung "Jembatan" antara internet dengan Google Sheet).

### Langkah 3: Memasang URL Cloud ke Website Anda (Frontend)

1. Buka folder dari project aplikasi ini di laptop Anda.
2. Cari dan masuk ke dalam file bernama **`app.js`**.
3. Di **Baris ke-3**, cari tulisan:
   `const APPS_SCRIPT_URL = "ISI_URL_WEB_APP_ANDA_DISINI";`
4. Ganti teks `"ISI_URL_WEB_APP_ANDA_DISINI"` dengan URL yang Anda Copy tadi dari Apps Script. Pastikan URL tersebut diapit tanda petik.
   - _Contoh: `const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfyc.../exec";`_
5. Save `app.js` Anda.

### Langkah 4: Upload Kode Frontend ke GitHub

Agar website Anda bisa dibaca oleh HP siapapun, harus diunggah ke internet melalui GitHub.

1. Buat akun / Login ke [GitHub](https://github.com/).
2. Di pojok kanan atas, klik tombol **`+`**, pilih **`New repository`**.
3. Beri nama repositori, misal `sistem-tani-app`.
4. Biarkan opsi ke **Public**. Gulir ke bawah dan klik **Create repository**.
5. Di halaman selanjutnya, pilih opsi **`uploading an existing file`** (tulisan kecil di bagian tulisan ...or create a new repository on the command line).
6. Akan muncul area untuk _Drag & Drop_.
7. Blok kelima file aplikasi Anda (`index.html`, `style.css`, `app.js`, `manifest.json`, `sw.js`), lalu geser (Drag) dan lepas (Drop) ke kotak GitHub tersebut.
8. Tunggu beberapa detik sampai semua file hijau. Lalu gulir ke bawah dan tektombol hijau **`Commit changes`**.
9. File Web Anda sudah di awan!

### Langkah 5: Live / Deploy Website agar punya Link (.com) via Vercel

1. Buka website [Vercel](https://vercel.com/) dan Login dengan mengeklik **`Continue with GitHub`**.
2. Setelah masuk Dashboard (Beranda Vercel), klik tombol hitam **`Add New...`** -> **`Project`**.
3. Vercel akan membaca akun GitHub Anda. Akan terlihat repositori Anda tadi yaitu `sistem-tani-app`.
4. Klik tombol **`Import`** di sebelah nama repositori tersebut.
5. Anda bisa mengganti "Project Name" sesuka hati (nantinya menjadi `https://nama-proyek-itu.vercel.app`).
6. Tidak perlu mengubah setelan apa pun di bawahnya. Langsung klik **`Deploy`** (Tombol biru di bagian bawah).
7. Tunggu salju buatan alias Confetti turun! (Proses memakan waktu 30-60 detik).
8. Selesai! Klik **`Continue to Dashboard`** atau **`Visit`**.
9. Akan muncul URL website Anda! Sebarkan link URL tersebut ke seluruh anggota Kelompok Tani.

---

**Tips Bagi Pengguna (Bapak/Ibu Tani):**

- Buka Link website tersebut dari browser HP (Chrome/Safari).
- Saat website terbuka, tekan menu Titik Tiga (Chrome) di sudut, lalu pilih **`Add to Home screen` (Tambahkan ke Layar Utama)**.
- Aplikasi akan di-install selayaknya Aplikasi Android dan bisa dibuka dari layar HP walaupun tanpa paket data (karena adanya sistem chaching Service Worker PWA).
- Saat tiba di tempat yang bersinyal / Balai Desa (ada Wifi), jangan lupa pencet **"Sinkronisasi ke Cloud"**. Data akan dilempar ke tabel Google tanpa sisa.
