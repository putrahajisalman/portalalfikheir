# Panduan Unggah Gambar — Alfi Kheir Property v1.3.0

Berlaku untuk semua menu yang menerima foto. Dibuat setelah perbaikan bug "gambar sudah diunggah tapi tidak muncul" (v1.3.0).

---

## Aturan umum (berlaku di semua menu)

| Hal | Ketentuan |
| :-- | :-- |
| Jenis berkas | JPG, PNG, atau WebP. Untuk dokumen konsumen, PDF juga boleh. |
| Ukuran maksimal | 10 MB per berkas (logo & latar login lebih kecil, lihat tabelnya). |
| Pengecilan otomatis | Semua gambar dikecilkan sendiri oleh aplikasi menjadi maksimal 1600 piksel sisi terpanjang, mutu 82%. Foto 5 MB dari HP biasanya menjadi sekitar 200–400 KB. **Anda tidak perlu mengecilkan sendiri.** |
| Tempat penyimpanan | Google Drive milik akun Direktur, dalam folder aplikasi. Tidak di spreadsheet. |
| Siapa yang bisa melihat | Mengikuti izin peran. Pembukaan berkas sensitif (KTP, foto wajah) tercatat di Log Akses Dokumen. |
| Yang tidak diterima | Berkas GIF animasi untuk foto proyek/unit, dan berkas selain gambar/PDF. |

**Cara mengunggah sama di semua menu:** klik kotak unggah, atau seret berkas ke atasnya. Setelah dipilih, pratinjau langsung muncul beserta ukurannya. Kalau pratinjau tidak muncul, berkasnya belum terbaca — ulangi.

---

## 1. Panel Kontrol → Identitas & tampilan

Logo dan tampilan aplikasi. Hanya Direktur.

| Isian | Ukuran maksimal | Saran |
| :-- | :-- | :-- |
| Logo utama | 400 KB | PNG latar transparan, tinggi sekitar 80–120 piksel |
| Logo ikon | 200 KB | Bujur sangkar, dipakai saat menu diciutkan |
| Favicon | 100 KB | Bujur sangkar 64×64 atau 128×128 |
| Latar login | 400 KB | Mendatar, minimal 1600 piksel lebar |

Khusus empat berkas ini formatnya **hanya PNG, JPG, atau WebP** dan **tidak dikecilkan otomatis** — kalau melebihi batas, aplikasi menolak dan Anda perlu mengecilkannya dulu.

Tiap unggahan menjadi versi baru; versi lama tetap tersimpan di Drive. Tombol **Kembalikan bawaan** memakai kembali logo bawaan aplikasi.

---

## 2. Panel Kontrol → Proyek & unit

### Foto proyek
Ada di form **Proyek baru** dan **Ubah** proyek, isian **Foto proyek**.

Foto ini muncul di kartu proyek pada Dashboard, dan dipakai sebagai foto cadangan untuk semua unit di proyek itu yang belum punya foto sendiri.

Saran: foto depan perumahan atau gerbang, mendatar (16:9).

### Foto rumah per unit (baru di v1.3.0)
Ada di tombol **Tambah unit** pada tiap kartu proyek, isian **Foto rumah (opsional)**.

- Kalau diisi, foto ini yang tampil di detail kavling, halaman pembangunan, dan profil konsumen.
- Kalau dikosongkan, unit memakai foto proyeknya.
- Kalau proyeknya juga belum berfoto, tampil gambar pengganti bertuliskan "belum ada foto" — bukan ikon gambar rusak.

Tombol **Tambah unit massal** tidak punya isian foto, karena satu foto tidak cocok untuk ratusan unit sekaligus. Unit hasil massal otomatis memakai foto proyek.

---

## 3. Konsumen & KPR → berkas konsumen

Unggah KTP, KK, slip gaji, rekening koran, SLIK, SP3K, dan dokumen lain.

- Boleh JPG, PNG, WebP, atau **PDF**.
- Foto KTP: letakkan di atas bidang rata, pastikan keempat sudutnya masuk dan tidak ada bayangan. Nomor NIK harus terbaca.
- Dokumen bertanda **rahasia** hanya bisa dibuka peran yang diberi izin, dan pembukaannya tercatat.
- Tahap KPR yang memerlukan bukti (booking fee, SLIK, tanda terima bank, SP3K, akad, BAST) tidak bisa dicatat sebelum berkasnya diunggah.

---

## 4. Pembangunan → Kamera (foto progres)

**Hanya dari kamera langsung.** Foto dari galeri ditolak server.

- Minimal jumlah foto per tahap diatur Direktur di Panel → Aturan bisnis.
- GPS harus menyala. Foto di luar radius proyek ditandai merah atau ditolak, sesuai pengaturan.
- Jam diambil dari server, bukan dari HP.
- Foto yang sama tidak bisa dipakai dua kali; sidik jari tiap foto dicek.
- Setelah diajukan, Direktur (atau Manajer Operasional bila diberi izin) yang memverifikasi.

**Jika kamera tidak muncul:** izinkan akses kamera di browser, dan pastikan situs dibuka lewat HTTPS.

---

## 5. Pembangunan → Laporan harian

Satu foto lapangan **wajib** per laporan. Boleh dari kamera atau galeri.

---

## 6. Pembangunan → QC

Foto per butir pemeriksaan, opsional. Hanya pemeriksa QC yang ditunjuk, atau Direktur.

---

## 7. Keuangan

| Tempat | Gambar | Catatan |
| :-- | :-- | :-- |
| Transaksi keuangan | Bukti transfer atau kuitansi | Wajib sebelum transaksi bisa diajukan; tanpa bukti statusnya tetap Draf |
| Pembelian material | Nota pembelian | Diunggah Pembelian saat mencatat pembelian |
| Penerimaan barang | Foto barang diterima | Bukti barang sampai di lokasi |

Boleh JPG, PNG, WebP, atau PDF.

---

## 8. Absensi

| Tempat | Gambar | Catatan |
| :-- | :-- | :-- |
| Absen masuk & pulang | Foto wajah dari kamera langsung | Maksimal 3 MB, hanya JPG/PNG, galeri ditolak |
| Pendaftaran wajah | Foto wajah sekali saat mendaftar | Hanya kalau verifikasi wajah dinyalakan Direktur |
| Izin & cuti | Lampiran, misalnya surat dokter | Opsional, boleh PDF |

Untuk pendaftaran wajah: cari tempat yang terang, hadap lurus ke kamera, lepas masker, jangan memakai kacamata hitam.

---

## 9. Panel Kontrol → Template dokumen & pejabat

**Spesimen tanda tangan** pejabat penanda tangan.

- Format PNG dengan **latar transparan**, tanda tangan berwarna gelap.
- Saran: tanda tangan di kertas putih, foto, lalu hapus latarnya sebelum diunggah.
- Spesimen ini tercetak di SPR, Kuitansi, BAST, dan Berita Acara Pembatalan.

---

## Kalau gambar tidak muncul

Periksa berurutan:

1. **Tunggu sebentar lalu muat ulang halaman.** Foto proyek dan unit ikut tersimpan di cache server selama beberapa menit.
2. **Tekan Ctrl+Shift+R** (di HP: tutup lalu buka lagi aplikasinya). Browser mungkin masih memakai berkas versi lama.
3. **Foto progres dan absensi memang dimuat belakangan** — gambar pengganti tampil dulu, lalu berganti sendiri saat tergulir ke layar. Itu normal dan disengaja agar halaman cepat terbuka.
4. **Foto lebih besar dari 800 KB setelah dikecilkan** tidak disisipkan ke daftar supaya halaman tidak berat; yang tampil gambar pengganti. Unggah ulang foto yang lebih kecil. Ini jarang terjadi karena pengecilan otomatis.
5. **Masih kosong juga:** buka Panel Kontrol → Sistem & cadangan, periksa sisa ruang Drive akun Direktur.

Jika gambar yang dulu diunggah sebelum v1.3.0 tetap tidak muncul, cukup unggah ulang sekali — penyimpanannya tidak berubah, hanya cara menampilkannya yang diperbaiki.
