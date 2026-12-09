# CariKerjaan Admin App (`CK Admin`)

Aplikasi **khusus administrator resmi CariKerjaan.web.id** berbentuk **Progressive Web App (PWA) installable di Android** dalam mode `standalone` (tanpa address bar) serta siap dibungkus menjadi APK Android melalui **Capacitor**.

## Arsitektur & Koneksi Produksi
- **Terpisah 100% dari website utama** (`admin-app/` berdiri sendiri tanpa mengubah source code website utama).
- **Database Produksi Sama**: terhubung ke proyek Firebase `carikerjaanwebid-e84fc` dengan Database ID `ai-studio-3060eb98-c843-4b2a-b5d1-b096bc14ba87`.
- **Media Upload Sama**: menggunakan preset Cloudinary `carikerjaan` (`gxpm0ac4`).
- **Keamanan Berlapis**:
  - Hanya akun Google `carikerjaan.web.id@gmail.com` dengan `emailVerified === true` yang dapat masuk.
  - Verifikasi ID Token & Custom Claims melalui `/api/admin/sync-claims`.
  - Seluruh akses baca/tulis database tetap ditegakkan oleh Firestore Security Rules (`isAdmin()`).

## Instalasi di HP Android (PWA Standalone)
1. Deploy folder `admin-app/` ke domain/subdomain tersendiri (misalnya `admin.carikerjaan.web.id`).
2. Tambahkan domain tersebut ke **Firebase Console -> Authentication -> Settings -> Authorized Domains**.
3. Buka URL aplikasi admin melalui **Google Chrome Android**, masuk dengan akun admin resmi, lalu ketuk tombol **Instal Aplikasi Admin di HP** (atau menu Chrome `⋮ -> Instal aplikasi`).

## Pengembangan Lokal & Build
```bash
cd admin-app
npm install
npm run dev      # Jalankan mode dev di port 4173
npm run build    # Build PWA produksi
npm run test     # Jalankan pengujian unit
```

## Membungkus Menjadi APK Android (Capacitor)
```bash
cd admin-app
npm install @capacitor/android
npx cap add android
npm run cap:sync
npm run cap:android
```
Lalu bangun signed APK/AAB di Android Studio untuk penggunaan pribadi administrator.
