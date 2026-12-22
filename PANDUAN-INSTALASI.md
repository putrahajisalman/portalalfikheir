# Panduan Instalasi — Alfi Kheir Property v1.3.3

Aplikasi terdiri dari dua bagian yang dipasang terpisah:

| Bagian | Isi | Dipasang di |
| :-- | :-- | :-- |
| **Backend** | 13 berkas `.gs` + `appsscript.json` | Google Apps Script di **akun Google Direktur** |
| **Frontend** | ZIP `alfi-kheir-property-frontend.zip` (berisi `index.html`, `css/`, `js/`, `assets/`, dll.) | GitHub Pages |

Data tersimpan di 5 Google Spreadsheet dan folder Google Drive milik akun Direktur. Staf tidak memakai akun Google — mereka masuk dengan username + PIN aplikasi.

> **Keamanan akun Google Direktur.** Semua data ada di akun ini. Aktifkan **verifikasi 2 langkah**, jangan bagikan spreadsheet/folder ke siapa pun, dan jangan menambah editor ke proyek Apps Script. Siapa pun yang punya akses edit proyek bisa melihat Script Properties (kunci rahasia).

---

## 0. Coba dulu tanpa memasang apa pun (Mode Demo)

Selama `js/config.js` belum berisi URL server, aplikasi otomatis berjalan dalam **Mode Demo**: backend dijalankan di browser dan data contoh (4 proyek, 190 kavling, 128 konsumen, ±350 transaksi keuangan, ±900 foto progres ilustrasi, dokumen resmi ber-QR) disimpan hanya di browser itu.

- Akun demo: `direktur`, `sri` (Manager), `rian` (Marketing), `citra` (Admin KPR), `syarif` (Pengawas), `rizki` (Pembelian), `budi` (Keuangan) — **PIN semua: 246810**. Di halaman login tersedia tombol masuk cepat.
- Menu profil → **Atur ulang data demo** untuk kembali ke data awal.
- Setelah URL server diisi, Mode Demo tetap bisa dibuka dengan menambahkan `?demo` di alamat, misalnya `https://username.github.io/alfi-kheir/?demo`.

---

## 1. Pasang backend (Google Apps Script)

### 1a. Buat proyek
1. Masuk ke **https://script.google.com** dengan akun Google Direktur.
2. Klik **Proyek baru**. Ganti nama proyek (kiri atas) menjadi `Alfi Kheir Property API`.
3. Buka **⚙ Setelan Proyek** → centang **Tampilkan file manifes "appsscript.json" di editor**. Pastikan **Zona waktu = (GMT+07:00) Jakarta**.

### 1b. Tempel berkas
1. Kembali ke **Editor** (ikon `< >`).
2. Klik `appsscript.json` → hapus semua isinya → tempel isi berkas `appsscript.json` dari paket → **Simpan** (Ctrl+S).
3. Klik berkas `Kode.gs` (bawaan bernama `Kode.gs`/`Code.gs`) → hapus isinya → tempel isi `Kode.gs`. Bila namanya `Code.gs`, ganti nama menjadi `Kode`.
4. Untuk 12 berkas lainnya, klik **＋ → Skrip**, beri nama **tanpa** `.gs` (editor menambahkannya sendiri), lalu tempel isinya:

   `Lib` · `Konsumen` · `Pembangunan` · `Keuangan` · `Dashboard` · `Panel` · `Notifikasi` · `DocEngine` · `Impor` · `Setup` · `Absensi` · `Masuk`

   Urutan berkas tidak berpengaruh. Beberapa berkas cukup panjang (`Kode.gs`, `Setup.gs`, `Konsumen.gs`) — pastikan tertempel utuh sampai baris terakhir sebelum menyimpan.
5. **Simpan semua** (Ctrl+S).

### 1c. Jalankan setup (sekali)
1. Di bilah atas, pilih fungsi **`setupAppEnvironment`** → klik **▶ Jalankan**.
2. Muncul permintaan izin → **Tinjau izin** → pilih akun Direktur → **Lanjutan** → **Buka Alfi Kheir Property API (tidak aman)** → **Izinkan**. Peringatan "tidak aman" muncul karena skrip buatan sendiri belum diverifikasi Google; skrip hanya mengakses Drive/Sheets/Docs milik akun ini.
3. Tunggu ±1–2 menit sampai **Log eksekusi** menampilkan `✅ SETUP SELESAI`. **Salin dan simpan** dari log:
   - **PIN awal Direktur** (username `direktur`) — hanya tampil sekali, wajib diganti saat login pertama.
   - PIN awal akun staf **demo** (rian, siti, citra, syarif, hendro, rizki, budi) bila ingin mencoba alur antar-peran di server.
   - Tautan 5 spreadsheet dan folder Drive (cukup untuk referensi — **jangan ubah data/kolom langsung di spreadsheet**; gunakan Panel Kontrol → Isi Database agar tercatat di audit log).

Setup aman dijalankan ulang: tidak menimpa data, kunci rahasia, maupun PIN yang sudah ada. Setup juga memasang dua trigger otomatis: `pemicuMenit` (antrean notifikasi + menjaga server tetap cepat) dan `tugasHarian` (06.00 — cek rantai audit, cadangan, pengingat, email ringkasan).

### 1d. Deploy sebagai Web App
1. **Terapkan → Deployment baru** → ikon ⚙ → pilih **Aplikasi web**.
2. Deskripsi: `v1.3.0` · **Jalankan sebagai: Saya** · **Siapa yang memiliki akses: Siapa saja**.
3. Klik **Terapkan** → salin **URL aplikasi web** (berakhiran `/exec`).
4. Uji: buka `URL…/exec?action=publik.identitas` di browser. Harus tampil JSON berisi `"success":true` dan nama aplikasi.

> "Siapa saja" diperlukan karena staf tidak login dengan akun Google. Gerbangnya adalah token sesi aplikasi + pemeriksaan izin di server pada setiap permintaan — memanggil URL tanpa token hanya mendapat penolakan (dan tercatat).

---

## 2. Script Properties (kunci rahasia)

Semua rahasia disimpan di **⚙ Setelan Proyek → Properti skrip**, dibuat otomatis oleh setup. **Jangan diubah, dihapus, atau disalin ke tempat lain** (kode, spreadsheet, chat, README).

| Kunci | Isi | Diisi oleh |
| :-- | :-- | :-- |
| `SESSION_SECRET` | Penandatangan token sesi (HMAC) | Setup, otomatis |
| `NIK_KEY` | Kunci enkripsi & hash NIK | Setup, otomatis — **jika hilang, NIK lama tidak bisa dibuka** |
| `DOC_HMAC_KEY` | Tanda tangan kode verifikasi dokumen resmi | Setup, otomatis |
| `SS_INTI`, `SS_KONSUMEN`, `SS_BANGUN`, `SS_KEUANGAN`, `SS_LOG` | ID spreadsheet per modul | Setup, otomatis |
| `FOLDER_ROOT`, `FOLDER_*` | ID folder Drive (dokumen, foto, bukti, aset, cadangan) | Setup, otomatis |
| `FONNTE_TOKEN` | Token WhatsApp Fonnte | Direktur lewat Panel Kontrol (tampil tersamar) |
| `AUDIT_*`, `SEQ_*`, `ANTRIAN_*`, `REV_*`, dll. | Status internal (penunjuk antrean, nomor urut, pencabutan sesi) | Sistem |

PIN tidak pernah disimpan — yang tersimpan hanya hash + salt di sheet `Pengguna`.

---

## 3. Pasang frontend (GitHub Pages)

### 3a. Isi alamat server
1. Ekstrak `alfi-kheir-property-frontend.zip`. Hasilnya **satu folder** yang langsung berisi `index.html`, `verifikasi.html`, `sw.js`, `manifest.webmanifest`, `.nojekyll`, folder `css/`, `js/`, `assets/`.
2. Buka `js/config.js` dengan Notepad/VS Code, ganti `https://script.google.com/macros/s/GANTI_DENGAN_ID_DEPLOYMENT/exec` dengan URL `/exec` dari langkah 1d. Simpan. **Hanya URL ini** yang boleh ada di berkas tersebut.

### 3b. Unggah lewat terminal (jangan pakai "Upload files" di web GitHub — struktur folder akan rusak)
1. Pasang Git (Windows: https://git-scm.com/download/win), lalu sekali saja:
   ```bash
   git config --global user.name "Nama Anda"
   git config --global user.email "email-akun-github@contoh.com"
   ```
2. Di github.com: **＋ → New repository** → nama `alfi-kheir` → **Public** → jangan centang README/.gitignore/license → **Create repository**.
3. Buka terminal **di folder hasil ekstraksi ZIP** — folder yang di dalamnya langsung terlihat `index.html` (Windows: buka foldernya di File Explorer, klik address bar, ketik `powershell`, Enter).
4. Pastikan foldernya benar:
   ```bash
   dir        # Windows PowerShell   (Mac/Linux: ls -la)
   ```
   Harus terlihat `index.html`, `css`, `js`, `assets`. Jika yang terlihat malah satu folder lain, masuk dulu ke folder itu.
5. Kirim:
   ```bash
   git init
   git add .
   git commit -m "Alfi Kheir Property v1.3.0"
   git branch -M main
   git remote add origin https://github.com/USERNAME/alfi-kheir.git
   git push -u origin main
   ```
   Saat diminta kata sandi, gunakan **Personal Access Token** (GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic) → Generate, centang `repo`), bukan kata sandi akun.
6. Di repository: **Settings → Pages → Source: Deploy from a branch → Branch: `main` / `(root)` → Save**. Tunggu 1–2 menit; alamat situs: `https://USERNAME.github.io/alfi-kheir/`.

---

## 4. Masuk pertama & isian wajib sebelum go-live

1. Buka alamat situs → masuk `direktur` + PIN awal dari log → **ganti PIN** (6 digit, tidak boleh berurutan/berulang).
2. Login pertama Direktur menyimpan alamat situs ke pengaturan `APP_URL` (dipakai tautan QR verifikasi dokumen & WhatsApp). Periksa/ubah di **Panel Kontrol → Identitas & tampilan → URL aplikasi**.
3. Data demo di server dipakai untuk latihan. **Sebelum go-live**, pakai tombol **Panel Kontrol → Go Live** (lihat 12c; cadangan: fungsi editor **`mulaiDataProduksi`**): membuat 5 spreadsheet baru yang bersih, membawa akun Direktur, pengaturan, aturan bisnis, master data, templat tahap/QC, dan templat dokumen. Spreadsheet demo tidak dihapus — namanya diawali `ARSIP DEMO`. Akun staf demo tidak dibawa.
4. Isi di **Panel Kontrol** (PRD §8.3):
   - **Pengguna & marketing** — buat akun staf asli (satu orang, satu akun, satu peran, nomor WhatsApp unik). PIN awal tampil sekali; staf wajib menggantinya. Tautkan akun Marketing ke entri Master Marketing.
   - **Aturan bisnis** — batas & tingkat persetujuan pengeluaran (sebelum diisi, semua pengeluaran menunggu Direktur), SLA per tahap, batas tanggal mundur, minimum foto, radius GPS, minimum progres sebelum akad, persentase potongan pembatalan.
   - **Tahap & QC** — lingkup pekerjaan tiap tahap (letak plafon, listrik, air), bobot (total 100%), pemeriksa QC dan butir checklist.
   - **Hari libur**, **Master data** (bank, checklist dokumen per bank), **Proyek & unit** (koordinat & radius per proyek).
   - **Identitas & tampilan** — nama, logo, favicon, latar login, warna (ada cek kontras dan tombol *Kembalikan bawaan*).
   - **Template dokumen & pejabat** — spesimen tanda tangan Direktur; template SPR, Kuitansi, BAST, BA Pembatalan berupa Google Docs yang bisa diubah tata letaknya, lalu **Pindai ulang**.

---

## 5. Impor data lama (Excel/Google Sheets 2022–2026)

1. Unggah berkas Excel lama ke Google Drive akun Direktur → buka → **File → Simpan sebagai Google Spreadsheet**. Salin URL-nya. Spreadsheet lama **hanya dibaca**, tidak diubah.
2. **Panel Kontrol → Impor data lama**: tempel URL → pilih sheet & baris judul → **petakan kolom** (sistem menyarankan otomatis) → **Pindai**. Laporan anomali menampilkan tanggal tidak masuk akal (mis. `7/14/2062`), urutan status terbalik, kavling/nama ganda, status unit tidak jelas — koreksi atau tandai lewati.
3. **Jalankan impor** (konfirmasi PIN). Data masuk sebagai **Data Historis** (terkunci, tanpa bukti) dalam satu batch. Batch dapat dibatalkan seluruhnya dari halaman yang sama. Impor ulang aman: baris yang sama dilewati.
4. Alternatif: tempel isi CSV per sheet.

---

## 6. WhatsApp (Fonnte) & email

1. Daftar di https://fonnte.com, hubungkan perangkat WhatsApp, salin **token**.
2. **Panel Kontrol → WhatsApp & notifikasi → Koneksi & saklar**: tempel token → **Simpan** → **Cek perangkat** → **Kirim uji** ke nomor Anda.
3. Saklar **Kirim WhatsApp** dan **Kirim email** bawaan **mati**. Nyalakan setelah uji berhasil. Atur per kejadian di tab **Kejadian & templat**. Blast dikirim per batch 10/20/50 dengan jeda acak (anti-banned); kontak opt-out tidak pernah masuk blast.
4. Email memakai Gmail akun Direktur (kuota ±100/hari untuk akun gratis, ±1.500 untuk Workspace).

---

## 7. Memperbarui aplikasi

- **Backend**: tempel kode baru → Simpan → **Terapkan → Kelola deployment → ✏ Edit → Versi: Versi baru → Terapkan**. URL `/exec` tetap sama. (Jangan pilih *Deployment baru* — URL akan berubah.) Bila ada perubahan skema, jalankan `setupAppEnvironment` sekali lagi (aditif, aman).
- **Frontend**: salin berkas baru ke folder repo (pertahankan `js/config.js` Anda) → `git add .` → `git commit -m "update"` → `git push`. Naikkan nomor `?v=` di `index.html` serta `VERSI` di `sw.js` setiap rilis agar browser mengambil berkas terbaru; minta staf menekan Ctrl+Shift+R bila perlu.

## 8. Fungsi editor untuk pemulihan (pilih fungsi → ▶ Jalankan)

| Fungsi | Kegunaan |
| :-- | :-- |
| `resetPinDirektur` | PIN Direktur lupa/terkunci → PIN baru tampil di log, wajib diganti |
| `rotasiSecretSesi` | Keluarkan semua pengguna dari semua perangkat (mis. curiga token bocor) |
| `cekIntegritasAudit` | Periksa rantai hash Audit Log sekarang |
| `perbaikiRantaiAudit` | **Baru v1.3.0.** Pulihkan rantai audit yang terlanjur putus. Isi catatan tidak diubah; perbaikannya sendiri tercatat sebagai baris `RANTAI_DIPERBAIKI` |
| `diagnosaData` | **Baru v1.3.2.** Hanya membaca: tunjukkan letak rantai audit yang putus, serta nomor data yang ganda atau loncat |
| `pasangTrigger` | Pasang ulang trigger bila terhapus |
| `matikanKeepWarm` | Hentikan pemanasan server per menit (hemat kuota) |
| `cekPerforma` | Ringkasan ukuran data, trigger, kuota |

## 9. Kuota & batasan

- Trigger per menit memakai kuota runtime harian (akun gratis ±90 menit/hari, Workspace ±6 jam). Jika kuota mepet, jalankan `matikanKeepWarm` — aplikasi tetap jalan, hanya respons pertama setelah lama diam sedikit lebih lambat.
- Pemilik akun Google tetap bisa mengubah Sheets secara manual; rantai hash audit **mendeteksi** perubahan (peringatan merah di dashboard Direktur), tidak mencegahnya.
- NIK, KTP, KK, rekening koran, penghasilan adalah data pribadi (UU No. 27/2022). Siapkan persetujuan konsumen & kebijakan retensi.
- Modul keuangan untuk pengendalian kas & laporan manajemen, bukan pengganti akuntansi formal/pajak.

## 10. Kendala umum

| Gejala | Penyebab & solusi |
| :-- | :-- |
| Situs GitHub Pages 404 | `git init` dijalankan di folder yang salah. Isi repo harus langsung `index.html`, `css/`, `js/` di root. Lihat langkah 3b-4. |
| Tampilan tanpa gaya/CSS 404 | Berkas diunggah lewat web GitHub (folder rata). Ulangi lewat terminal. |
| Halaman login selalu dalam Mode Demo (tidak ada pilihan Server) | `js/config.js` masih berisi `GANTI_DENGAN_ID_DEPLOYMENT` atau URL tidak berakhiran `/exec`. |
| "Tidak dapat terhubung ke server" | URL `/exec` salah, atau deployment bukan "Siapa saja". Uji `…/exec?action=publik.identitas`. |
| Perubahan backend tidak berlaku | Lupa **Kelola deployment → Edit → Versi baru**. |
| "Kolom … tidak sesuai skema" saat setup | Urutan/nama kolom spreadsheet diubah manual. Kembalikan dari *Riwayat versi* spreadsheet. |
| Kamera tidak bisa dibuka | Wajib HTTPS (GitHub Pages sudah HTTPS) dan izin kamera/lokasi di browser HP. Galeri sengaja tidak tersedia. |
| PIN terkunci 15 menit | 5 kali salah. Tunggu, atau Direktur reset PIN dari Panel → Pengguna. |
| WhatsApp tidak terkirim | Saklar masih mati, token salah, atau perangkat Fonnte terputus — cek tab Antrean. |

---

## 12. Baru di v1.1.0

### 12a. Berkas backend tambahan
Selain berkas lama, buat dua berkas skrip baru: **Absensi** dan **Masuk**, lalu tempel isinya dari `3-BACKEND/`. Jalankan setup (langkah 1c) setelah semua berkas ditempel. Folder foto absensi dan tabel baru dibuat otomatis.

### 12b. Absensi (masuk sebagai Direktur)
1. **Absensi → Pengaturan → Titik absen kantor → Ubah**. Di server asli titik kantor masih kosong dan nonaktif: berdiri di kantor, ketuk *Pakai lokasi saya sekarang*, nyalakan *Aktif*, simpan. Titik bawaan di Mode Demo hanya contoh.
2. Atur jam masuk/pulang, toleransi, hari kerja, kuota cuti, dan wajib/tidaknya radius.
3. Koordinat proyek diatur di **Panel Kontrol → Proyek & unit**.
4. Karyawan mengizinkan akses **kamera** dan **lokasi** di browser. Jam dicatat server (WIB).

Catatan: GPS ponsel bisa dipalsukan aplikasi tertentu, dan sistem tidak melakukan pengenalan wajah. Periksa foto di Riwayat secara berkala.

### 12c. Go Live (data contoh → data asli)
Setelah backend terpasang dan frontend tersambung: masuk sebagai Direktur → **Panel Kontrol → Go Live** → ketik `GO LIVE` → PIN. Data contoh diarsipkan, tidak dihapus. Lakukan **sebelum** memasukkan data asli apa pun. Setelah itu cek titik absen kantor dan buat akun staf. Bila halaman menampilkan batas waktu, tunggu 3 menit, muat ulang, lalu periksa dulu sebelum mengulang.

### 12d. Login Google (opsional)
1. Buka console.cloud.google.com → buat/pilih proyek.
2. **Google Auth Platform / OAuth consent screen**: isi nama aplikasi dan email dukungan, pilih *External*, lalu publikasikan (atau daftarkan email staf sebagai test user).
3. **Credentials/Clients → Create OAuth client ID → Web application**.
4. **Authorized JavaScript origins**: isi alamat situs tanpa path, mis. `https://namaakun.github.io`.
5. Salin **Client ID** (Client Secret tidak dipakai).
6. Di aplikasi: **Pengguna & marketing** → isi email Google tiap pengguna, termasuk Direktur.
7. **Panel Kontrol → Cara masuk** → tempel Client ID → pilih *PIN atau Google* → simpan. Coba masuk dengan Google; bila lancar, baru boleh pilih *Google saja*.
8. Backend memakai `UrlFetchApp`; bila Apps Script meminta izin, jalankan setup sekali lagi lalu Deploy versi baru.

Terkunci? Di editor Apps Script jalankan `aktifkanLoginPin`. PIN tetap dipakai untuk konfirmasi tindakan sensitif.

### 12e. Pasang aplikasi di HP
- Android (Chrome): tombol **Pasang aplikasi di HP** di halaman masuk, atau menu profil.
- iPhone (Safari): **Bagikan → Tambah ke Layar Utama** (iOS tidak menyediakan tombol otomatis).
- Data dan pengaturan sama dengan web karena memakai server yang sama; perlu internet. Nama dan ikon di layar utama tidak selalu ikut berubah: hapus lalu pasang ulang.

### 12f. Memperbarui dari v1.0.0 yang sudah terpasang
Tempel semua berkas backend (termasuk dua yang baru) → jalankan setup → **Deploy → Manage deployments → Edit → New version** (URL tetap) → unggah frontend baru, pertahankan isi `js/config.js` Anda. Bila warna lama masih muncul, tema tersimpan di database: buka **Identitas & tampilan** dan pilih/atur ulang warna.

---

## 13. Baru di v1.2.0 — Verifikasi wajah (opsional)

Bawaannya **mati**: absensi tetap memakai foto + GPS seperti v1.1.0. Pengenalan wajah memakai pustaka **Human 3.3.6** (lisensi MIT) yang disimpan di `vendor/human/` dan berjalan di HP karyawan. Server hanya menerima **sidik wajah** (deretan angka) dan foto bukti; sidik wajah tidak pernah dikirim balik ke browser dan tidak dicatat di audit log.

### 13a. Menyalakan
1. Pastikan folder `vendor/` ikut terunggah ke GitHub (±11 MB). Tanpa folder ini, verifikasi wajah tidak bisa berjalan.
2. Masuk sebagai Direktur → **Absensi → Pengaturan → Verifikasi wajah** → nyalakan **Pakai pengenalan wajah** → Simpan (PIN).
3. Pilihan:
   - **Bila wajah tidak cocok atau tidak berkedip**: *Tetap dicatat, ditandai* (disarankan) atau *Absen ditolak*.
   - **Ambang kemiripan**: bawaan 50%, sesuai saran pembuat Human.
   - **Wajib kedip mata**: menolak foto diam yang diarahkan ke kamera.
4. Mematikan saklar kapan saja = kembali ke foto saja. Data wajah yang sudah terdaftar tetap tersimpan sampai direset atau dihapus pemiliknya.

### 13b. Yang dialami karyawan
1. Saat absen pertama setelah fitur menyala: membaca keterangan, mencentang **persetujuan**, lalu **Mulai daftar wajah**. Tiga sampel diambil otomatis setelah semua cek hijau (satu wajah, menghadap kamera, kedip). Pendaftaran hanya sekali; daftar ulang harus lewat reset oleh Direktur.
2. Absen berikutnya: kamera menyala → cek hijau → **Ambil foto** → **Absen masuk/pulang**. Kemiripan dihitung di server.
3. HP pertama kali mengunduh ±11 MB data pengenal wajah, lalu disimpan di cache.
4. Karyawan bisa **menghapus data wajahnya** sendiri dari halaman Absen hari ini (menarik persetujuan).

### 13c. Tugas Direktur
- **Absensi → Riwayat → centang "Perlu diperiksa"**: absen yang wajahnya tidak cocok, tanpa kedip, atau di luar radius. Tombol **Bandingkan** menampilkan foto pendaftaran dan foto absen berdampingan. Direktur juga mendapat notifikasi.
- **Pengaturan → Data wajah karyawan**: lihat foto pendaftaran, **Reset** (PIN) agar karyawan mendaftar ulang, atau **Izinkan foto saja** untuk karyawan yang tidak setuju atau HP-nya tidak mendukung.
- **Menyetel ambang**: minggu pertama, lihat skor di Riwayat. Bila karyawan asli sering di bawah ambang, turunkan; bila wajah orang lain ada yang lolos, naikkan.

### 13d. Batasan yang perlu diketahui client
- **Bukan anti-curang mutlak.** Pengenalan berjalan di HP; orang yang paham teknis masih bisa mengakalinya, dan rekaman video orang yang berkedip bisa lolos cek kedip. Foto bukti tetap disimpan untuk diperiksa.
- **Akurasi dipengaruhi cahaya, sudut, kacamata, dan kamera.** Dalam uji dengan foto contoh, dua orang berbeda bisa mendapat skor hingga 47%, sedangkan foto orang yang sama dari waktu dan sudut berbeda kadang hanya 33–43%. Karena itu mode bawaannya *menandai*, bukan menolak.
- **Data biometrik.** Menurut UU 27/2022 (PDP), gambar wajah termasuk data biometrik (data pribadi spesifik). Siapkan persetujuan tertulis/kebijakan internal, sediakan pilihan "foto saja" bagi yang menolak, dan hapus data wajah karyawan yang keluar (Reset).
- Belum diuji di HP Android/iPhone sungguhan; uji dulu di beberapa HP karyawan sebelum diwajibkan.

### 13e. Memperbarui dari v1.1.0
Tempel ulang **Kode.gs, Absensi.gs, Setup.gs** (atau semua berkas) → jalankan `setupAppEnvironment` (membuat tabel `Wajah` dan menambah kolom baru di `Absensi` tanpa mengubah data) → **Deploy → Manage deployments → Edit → New version** → unggah frontend baru termasuk folder `vendor/`.

---

## 14. Baru di v1.3.0

### 14a. Peran Manager

Peran ketujuh yang memegang keputusan harian, sementara Direktur tetap memegang akun, aturan, dan uang.

**Membuat akunnya:** Panel Kontrol → Pengguna & marketing → tambah pengguna → Peran: **Manager**. PIN awal tampil sekali, wajib diganti saat login pertama.

**Mengatur kewenangannya:** Panel Kontrol → **Peran & izin** → pilih *Manager*. Enam kewenangan baru bisa dinyalakan atau dimatikan satu per satu:

| Izin | Artinya |
| :-- | :-- |
| Verifikasi progres & buka kembali tahap | Menyetujui foto progres pembangunan dari pengawas |
| Nyatakan rumah siap serah terima (QC) | Menutup tahap QC |
| Konfirmasi serah terima rumah | Menyetujui pengajuan serah terima dari Admin KPR |
| Putuskan izin & cuti karyawan | Menyetujui atau menolak pengajuan cuti |
| Lihat absensi & rekap semua karyawan | Membuka kehadiran seluruh staf |
| Tanda tangani dokumen resmi | Menandatangani dokumen, **atas namanya sendiri** |

Bawaannya semua menyala. Matikan yang tidak dikehendaki, lalu Simpan dengan PIN.

**Yang tetap hanya Direktur, dan tidak bisa diberikan ke siapa pun:** menambah atau mengubah akun dan mereset PIN, mengubah matriks peran, mengubah aturan bisnis dan batas persetujuan, tutup buku, audit log, impor data lama, cara masuk, pengaturan WhatsApp, template dokumen, dan Go Live. Tiga hal pertama sengaja dikunci: tanpa itu, orang yang menyetujui pengeluaran bisa menaikkan batasnya sendiri atau membuat akun baru.

**Persetujuan pengeluaran.** Masukkan `MANAGER` sebagai salah satu tingkat di Panel Kontrol → Aturan bisnis → Persetujuan keuangan, lalu tentukan batas nominalnya. Pengaju tetap tidak pernah bisa menyetujui pengajuannya sendiri.

**Tanda tangan dokumen.** Manajer harus didaftarkan dulu di Panel Kontrol → Template dokumen & pejabat, lengkap dengan spesimen tanda tangannya. Dokumen terbit atas nama dan jabatannya sendiri, bukan atas nama Direktur. Jenis dokumen yang boleh ia tandatangani mengikuti izin *Buat draf dokumen resmi* (bawaan: Kuitansi dan BAST).

**Panel Kontrol untuk Manajer.** Manajer hanya melihat satu halaman, yaitu **Persetujuan**, dan hanya bila izin konfirmasi serah terima menyala. Halaman Panel lainnya tetap tertutup, baik dari menu maupun bila alamatnya diketik langsung.

### 14b. Perbaikan rantai audit

Peringatan "integritas terganggu" yang muncul berulang disebabkan cacat penulisan: nilai rantai dibaca di awal permintaan, lalu dipakai lagi di akhir, sehingga dua permintaan yang berbarengan bisa menyambung dari titik yang sama. Sejak v1.3.0 nilainya dibaca ulang di dalam kunci, tepat sebelum ditulis. **Perbaikan ini ternyata belum cukup; penyebab yang tersisa ditutup di v1.3.2, lihat bagian 16.**

Rantai yang **sudah terlanjur putus** tidak hilang sendiri. Jalankan sekali dari editor Apps Script: pilih fungsi **`perbaikiRantaiAudit`** → ▶ Jalankan → baca Log eksekusi. Isi catatan tidak diubah, hanya sidik jarinya dihitung ulang, dan perbaikannya tercatat sebagai baris `RANTAI_DIPERBAIKI` berisi tanggal dan jumlah baris.

### 14c. Perbaikan tampilan gambar

Foto proyek, foto unit, dan foto progres yang diunggah kini tampil sebagaimana mestinya. Foto yang sudah telanjur diunggah sebelum v1.3.0 tidak perlu diunggah ulang — penyimpanannya tidak berubah, hanya cara menampilkannya yang diperbaiki. Rinciannya ada di **PANDUAN-UPLOAD-GAMBAR.md**.

### 14d. Tambah unit per proyek

Di Panel Kontrol → Proyek & unit, tiap kartu proyek kini punya tombol **Tambah unit** untuk membuat satu unit saja, lengkap dengan foto rumah opsional. Tombol **Tambah unit massal** tetap ada untuk membuat serentetan nomor sekaligus.

### 14e. Kecepatan

- Permintaan saat aplikasi dibuka digabung menjadi satu eksekusi server, termasuk data absensi hari ini (sebelumnya terpisah).
- Latar belakang halaman login tidak lagi ikut dikirim setiap kali aplikasi dibuka. Pada uji dengan latar 300 KB, muatan boot turun dari 401 KB menjadi 13 KB.
- Foto progres dimuat hanya saat tergulir ke layar.

Kalau aplikasi masih terasa lambat pada pembukaan pertama setelah lama tidak dipakai, itu ciri khas server Apps Script yang "dingin". Pastikan **Keep-warm** menyala di Panel Kontrol → Sistem & cadangan (bawaannya menyala), dan trigger `pemicuMenit` masih terpasang.

### 14f. Memperbarui dari v1.2.0

1. Tempel ulang **semua berkas `.gs`** (yang berubah: Kode, Panel, Konsumen, Pembangunan, Dashboard, Absensi, DocEngine, Notifikasi, Setup).
2. Jalankan **`setupAppEnvironment`** sekali — aditif, tidak mengubah data.
3. Jalankan **`perbaikiRantaiAudit`** sekali bila peringatan integritas sedang muncul.
4. **Deploy → Manage deployments → ✏ Edit → Versi: Versi baru → Deploy.**
5. Unggah frontend baru, lalu minta staf menekan Ctrl+Shift+R.

### 14g. Ubah username & hapus akun

Di **Panel Kontrol → Pengguna & marketing**, tiap baris kini punya tombol **Username** dan **Hapus** di samping *Ubah* dan *Reset PIN*. Keduanya hanya untuk Direktur dan meminta konfirmasi PIN.

**Ubah username.** Username adalah kredensial login, jadi setelah diubah sesi lama orang itu dicabut dan ia harus masuk memakai username baru. Username yang sudah dipakai akun lain ditolak. Perubahannya tercatat di audit log lengkap dengan username lama dan barunya.

**Hapus akun.** Akun **diarsipkan**, bukan dihapus dari spreadsheet. Alasannya: riwayat status konsumen, baris audit log, foto progres, dan dokumen yang pernah ia buat semuanya menunjuk ke akun itu — kalau barisnya dibuang, riwayat tersebut menjadi yatim dan rantai audit ikut rusak.

Setelah dihapus:

- Akun tidak bisa masuk lagi dan sesinya langsung dicabut.
- Statusnya tampil sebagai **Dihapus** di daftar pengguna.
- Nomor WhatsApp-nya bebas dipakai akun baru.
- Namanya tetap muncul di riwayat lama, sebagaimana mestinya.
- Tombol **Pulihkan** mengembalikannya dalam keadaan nonaktif; aktifkan lewat *Ubah* bila perlu.

Yang ditolak sistem: menghapus akun Direktur, menghapus akun sendiri, menghapus tanpa alasan, dan menghapus akun yang masih terdaftar sebagai pejabat penanda tangan aktif (nonaktifkan dulu di Template dokumen & pejabat).

### 14h. Nama peran yang rapi

Peran yang Anda buat sendiri di **Peran & izin** dan belum diberi label kini tampil rapi, bukan sebagai kunci huruf besar: `MANAGER` menjadi *Manager*, `KEPALA_TIM` menjadi *Kepala Tim*.

Peran bawaan **Manager** memakai kunci `MANAGER`. Kalau Anda sudah terlanjur membuat peran bernama `MANAGER` sendiri di v1.2.0, akun yang memakainya **langsung menjadi peran Manager bawaan** setelah pembaruan — tidak ada peran kembar dan tidak perlu memindahkan akun. Izin yang pernah Anda setel sendiri tetap dipakai; izin yang belum pernah disetel mengikuti bawaan Manager (semuanya menyala). Periksa sekali di **Peran & izin → Manager** setelah memperbarui, lalu matikan yang tidak dikehendaki.

## 15. Baru di v1.3.1

### 15a. Kelola blok: ganti nama & hapus blok

Di **Panel Kontrol → Proyek & unit**, tiap kartu proyek kini punya tombol **Blok**. Tombol itu membuka daftar semua blok di proyek tersebut beserta jumlah unit dan rentang nomornya. Tiap blok punya dua tombol:

- **Ganti nama** memindahkan semua unit di blok itu ke nama blok baru. Kode unitnya ikut berubah, misalnya `AKP2-T1-A-001` menjadi `AKP2-T1-B-001`. Kalau nama baru sudah dipakai blok lain dengan nomor yang berbeda, keduanya digabung. Kalau ada nomor yang sama, sistem menolak.
- **Hapus** menghapus semua unit di blok itu secara permanen dari data proyek. Sesudahnya blok yang benar bisa dibuat ulang lewat **Tambah unit massal** dengan nama dan nomor yang sama.

Keduanya hanya untuk Direktur, wajib diisi alasannya, meminta konfirmasi PIN, dan tercatat di audit log (`BLOK_UBAH` / `BLOK_HAPUS`, lengkap dengan daftar kode unitnya).

**Hanya blok yang semua unitnya belum terpakai yang bisa diubah atau dihapus.** Unit dianggap terpakai bila sudah punya salah satu dari: transaksi konsumen (termasuk yang sudah dibatalkan), status jual selain *Tersedia*, progres atau foto pembangunan, QC, laporan harian, transaksi keuangan, atau permintaan material. Kode unit itu dirujuk oleh data tersebut, jadi mengubah atau menghapusnya akan memutus riwayatnya. Blok yang terpakai tetap tampil di daftar, tombolnya nonaktif, dan alasannya disebutkan. Unit terpakai yang tidak dipakai lagi bisa ditandai **Tidak dijual** lewat *Ubah satu unit*.

### 15b. Perbaikan "Ubah satu unit"

Tombol **Ubah unit** di kartu *Ubah satu unit* sebelumnya selalu gagal dengan pesan "Proyek tidak ditemukan." (sudah begitu sejak v1.2.0). Sekarang tersimpan sebagaimana mestinya. Segmen unit Komersial juga tidak lagi tertimpa menjadi Subsidi saat unitnya diubah.

### 15c. Memperbarui dari v1.3.0

1. Tempel ulang **`Kode.gs`** dan **`Panel.gs`**. Berkas `.gs` lain tidak berubah.
2. **Deploy → Manage deployments → ✏ Edit → Versi: Versi baru → Deploy.** `setupAppEnvironment` tidak perlu dijalankan karena tidak ada kolom atau sheet baru.
3. Salin ke folder repo frontend hanya berkas yang berubah: `index.html`, `verifikasi.html`, `sw.js`, `js/app.js`, `js/pages/panel.js`, `js/demo/backend.js`, `js/demo/gas-sim.js`. **Jangan menimpa `js/config.js`**: berkas di paket berisi URL contoh, dan kalau ikut tertimpa, situs akan masuk Mode Demo. Lalu `git add .` → `git commit -m "v1.3.1"` → `git push`, dan minta staf menekan Ctrl+Shift+R.

## 16. Baru di v1.3.2 — peringatan integritas yang selalu muncul lagi

### 16a. Penyebabnya

Google Sheets menunda penulisan. Backend melepas kunci sebelum tulisannya benar-benar tersimpan, sehingga permintaan berikutnya melihat baris terakhir yang lama dan **menimpa** baris audit yang baru ditulis. Setup ulang tidak menolong karena penyebabnya ada di kode, bukan di datanya. Selain itu, pemeriksa integritas berjalan tanpa kunci sehingga bisa memberi alarm palsu bila ada yang sedang menyimpan.

Sejak v1.3.2 semua penulisan lewat satu pintu: data dibaca ulang setelah kunci didapat, dan tulisan dipastikan tersimpan sebelum kunci dilepas.

### 16b. Memperbarui dari v1.3.0 atau v1.3.1 (urutannya penting)

1. Tempel ulang **`Kode.gs`**, **`Panel.gs`**, **`Setup.gs`**, dan **`Notifikasi.gs`** → Simpan.
2. **Deploy → Manage deployments → ✏ Edit → Versi: Versi baru → Deploy.** Tanpa langkah ini situs tetap memakai kode lama dan rantainya akan putus lagi.
3. Pastikan versi barunya aktif: buka `URL-exec-Anda?action=publik.identitas` di browser. Di bagian akhir harus tertulis `"v":"1.3.2"`.
4. Di editor, jalankan **`diagnosaData`** dan simpan isi Log eksekusinya. Fungsi ini hanya membaca.
5. Jalankan **`perbaikiRantaiAudit`** satu kali. Peringatan di dashboard hilang setelah halaman dimuat ulang.
6. Unggah frontend baru (`git add .` → `git commit -m "v1.3.2"` → `git push`), lalu Ctrl+Shift+R.

`setupAppEnvironment` dan `mulaiDataProduksi` **tidak perlu** dijalankan.

### 16c. Membaca hasil diagnosaData

| Baris di log | Artinya |
| :-- | :-- |
| Sambungan putus | Catatan audit tertimpa karena penyimpanan bersamaan. Catatan yang tertimpa tidak bisa dikembalikan; `perbaikiRantaiAudit` menyambung yang masih ada. |
| Isi baris berubah setelah dicatat | Ada yang mengedit sheet Audit_Log langsung di spreadsheet. |
| NOMOR GANDA | Dua data tersimpan bersamaan dan mendapat nomor yang sama di versi lama. Perlu ditinjau sebelum diperbaiki; jangan diubah manual di spreadsheet. |
| Nomor loncat | Sering kali wajar, misalnya penyimpanan yang dibatalkan. |

## 17. Baru di v1.3.3 — hapus unit

Di **Panel Kontrol → Proyek & unit → Blok**, tiap blok kini punya tombol **Hapus unit**. Tombol itu membuka daftar unit bercentang: pilih satu, beberapa, atau semua yang belum terpakai, lalu isi alasan dan PIN Direktur.

- Unit yang sudah terpakai (konsumen, progres, foto, QC, laporan harian, transaksi keuangan, permintaan material) tidak bisa dicentang, dan alasannya tertulis di bawah kodenya.
- Di blok campuran, unit yang belum terpakai tetap bisa dihapus walaupun bloknya sendiri terkunci.
- Penghapusan **permanen** dan tercatat di audit log sebagai `UNIT_HAPUS` lengkap dengan nomor unitnya.
- Nomor yang dihapus bisa dibuat ulang lewat **Tambah unit** atau **Tambah unit massal**.
- Kalau semua unit sebuah blok dihapus, bloknya ikut hilang dari daftar.

**Memperbarui dari v1.3.2:** tempel ulang `Kode.gs` dan `Panel.gs` → **Deploy → Manage deployments → ✏ Edit → Versi baru** → unggah frontend baru → Ctrl+Shift+R. Dari v1.3.0 atau v1.3.1, tempel juga `Setup.gs` dan `Notifikasi.gs`, lalu ikuti bagian 16b.
