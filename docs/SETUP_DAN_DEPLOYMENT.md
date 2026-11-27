# Panduan Konfigurasi & Deployment CariKerjaan.web.id

Dokumen ini menjelaskan langkah lengkap menyiapkan Firebase, Google Sign-In, Cloudinary CV privat, Vercel, serta Google Search Console untuk **CariKerjaan.web.id**.

## 1. Konfigurasi Firebase & Google Sign-In
Proyek Firebase yang telah terhubung:
- **Project ID**: `carikerjaanwebid-e84fc`
- **Firestore Region**: `asia-southeast2`
- **Firestore Database ID**: `ai-studio-3060eb98-c843-4b2a-b5d1-b096bc14ba87`

Langkah di Firebase Console:
1. Buka **Authentication -> Sign-in method** dan aktifkan penyedia **Google**.
2. Pada **Authentication -> Settings -> Authorized domains**, tambahkan domain produksi:
   - `carikerjaan.web.id`
   - `www.carikerjaan.web.id`
   - Domain preview Vercel (`*.vercel.app`) bila diperlukan untuk staging.
3. **Firebase App Check (`VITE_RECAPTCHA_SITE_KEY`, Opsional)**:
   - Jika ingin melindungi Firestore dari akses bot/skrip otomatis di luar domain resmi, buka **Firebase Console -> Build -> App Check**, daftarkan aplikasi web dengan **reCAPTCHA v3**, lalu ambil **Site Key** dari [Google reCAPTCHA Admin](https://www.google.com/recaptcha/admin) dan isi `VITE_RECAPTCHA_SITE_KEY`. Jika dikosongkan, aplikasi tetap berjalan normal tanpa error.

## 2. Hak Akses Administrator & Firebase Admin SDK
Portal `/admin` hanya dapat diakses oleh email Google terverifikasi `carikerjaan.web.id@gmail.com` beserta Custom Claims `admin: true`.

Untuk mengaktifkan operasi server **Firebase Admin SDK** di luar lingkungan Google Cloud (`FIREBASE_CLIENT_EMAIL` & `FIREBASE_PRIVATE_KEY`, Opsional untuk AI Studio preview / Wajib saat deploy ke Vercel):
- **Cara mendapatkan `FIREBASE_CLIENT_EMAIL` & `FIREBASE_PRIVATE_KEY`**:
  1. Buka **Firebase Console** (`carikerjaanwebid-e84fc`) -> ikon gerigi **Project Settings** -> tab **Service accounts**.
  2. Klik **Generate new private key** untuk mengunduh file `.json`.
  3. Di dalam file JSON tersebut:
     - Nilai `"client_email"` adalah `FIREBASE_CLIENT_EMAIL` (contoh: `firebase-adminsdk-xxxxx@carikerjaanwebid-e84fc.iam.gserviceaccount.com`).
     - Nilai `"private_key"` adalah `FIREBASE_PRIVATE_KEY`.
- **Di lingkungan preview AI Studio**: Tidak wajib mengisi variabel tersebut jika menggunakan Application Default Credentials (atau cukup beri peran `Cloud Datastore User` dan `Firebase Authentication Admin` ke service account sandbox).

## 3. Konfigurasi Cloudinary (Unsigned Upload Preset Saja)
Aplikasi menggunakan **Unsigned Upload Preset** langsung dari browser tanpa `CLOUDINARY_API_KEY` dan tanpa `CLOUDINARY_API_SECRET`:
- **Cloud Name**: `gxpm0ac4`
- **Upload Preset**: `carikerjaan` (`Signing Mode: Unsigned`)
- **Asset Folder**: `cari/kerjaan`
- **Opsi Preset**:
  - `Overwrite`: `false`
  - `Use filename`: `false`
  - `Unique filename`: `false`
  - `Use filename as display name`: `true`
  - `Use asset folder as public ID prefix`: `false`
  - `Delivery type`: `upload`
- Semua unggahan (foto profil, logo perusahaan, thumbnail artikel, gambar pengumuman, bukti laporan, serta dokumen CV PDF/JPG/PNG) langsung diunggah melalui preset `carikerjaan`. Privasi dokumen CV dijaga melalui aturan akses Firestore `jobSeekers/{uid}` sehingga URL CV hanya dapat dibaca oleh pemilik akun dan admin resmi.

## 4. Deployment ke Vercel & Domain `carikerjaan.web.id`
1. Hubungkan repositori ke **Vercel**.
2. Build command: `npm run build` (otomatis menjalankan `vite build && vite build --ssr src/entry-server.tsx --outDir dist-ssr`).
3. Output directory: `dist`.
4. Tambahkan seluruh Environment Variables dari `.env.example` (tanpa nilai rahasia kosong).
5. Buka **Vercel -> Project Settings -> Domains** dan tambahkan `carikerjaan.web.id` serta redirect `www.carikerjaan.web.id`.
6. Pastikan catatan DNS (A Record / CNAME) di registrar domain mengarah ke Vercel hingga SSL aktif.

## 5. Google Search Console & SEO
1. Verifikasi kepemilikan domain di **Google Search Console** (via DNS TXT record atau kode meta HTML yang dapat diisi di menu **Admin -> Pengaturan Website**).
2. Submit sitemap dinamis pada URL:
   - `https://carikerjaan.web.id/sitemap.xml`
3. Periksa `https://carikerjaan.web.id/robots.txt` untuk memastikan halaman publik dapat diindeks sedangkan `/admin`, `/dashboard/*`, `/onboarding/*`, dan `/api/*` dikecualikan.
