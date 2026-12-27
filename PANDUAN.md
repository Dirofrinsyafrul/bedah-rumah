# Memasang versi Google

Dikerjakan sekali oleh Rully. Pendamping lain cukup membuka tautannya dan masuk dengan Google.

## 1. Tempat aplikasi (GitHub Pages)
1. Buat akun di github.com, lalu hubungkan lewat https://claude.ai/connect-github.
2. Buat repositori **publik** bernama `bedah-rumah`. Isinya hanya kode aplikasi, tidak ada data penerima.
3. Setelah isi folder `google` ada di repositori, buka Settings, Pages, lalu pilih cabang `main` dan folder root.
4. Alamatnya menjadi `https://dirofrinsyafrul.github.io/bedah-rumah/`.

## 2. Tombol masuk Google (Google Cloud)
1. Buka https://console.cloud.google.com dan buat proyek "Bedah Rumah".
2. Di APIs & Services, Library, aktifkan **Google Drive API** dan **Google Sheets API**.
3. Buka **Google Auth Platform**, tekan Get started. Isi nama aplikasi dan email, lalu pilih audiens **External**.
4. Di Data Access, tambahkan izin `https://www.googleapis.com/auth/drive.file`. Jangan tambah izin lain.
5. Di Clients, buat klien jenis **Web application**. Pada Authorized JavaScript origins isi `https://dirofrinsyafrul.github.io` tanpa garis miring dan tanpa nama repositori.
6. Salin **Client ID** ke `config.js`. Client ID bukan rahasia. Client secret tidak dipakai, jadi jangan dibagikan kepada siapa pun.

## 3. Uji lalu buka untuk pendamping lain
1. Di Audience, tambahkan email kamu sebagai penguji, lalu coba semua langkah dengan data contoh.
2. Selama berstatus Testing, hanya penguji terdaftar (maksimal 100) yang bisa masuk dan izinnya habis setelah 7 hari.
3. Setelah lancar, tekan **Publish app**. Sebelum verifikasi merek selesai, nama dan logo aplikasi belum tampil di layar izin Google.

## Untuk pendamping
### Memasang aplikasi
Aplikasi dipasang dari alamat tetap, bukan dari berkas HTML. Setelah terpasang, ikonnya ada di HP atau laptop dan aplikasinya terbuka di jendela sendiri.
- **HP Android:** buka alamatnya di Chrome, lalu tekan tombol **Pasang aplikasi** di bagian atas. Jika tombolnya tidak ada, tekan menu titik tiga, pilih "Install and create shortcut" (instal dan buat pintasan), lalu "Install". Tulisan menunya bisa sedikit berbeda di tiap versi Chrome.
- **Laptop (Chrome atau Edge):** buka alamat yang sama, lalu tekan **Pasang aplikasi**. Jika tombolnya tidak ada, pakai ikon pasang di ujung kanan kolom alamat.
- **HP dan laptop memakai data yang sama** selama masuk dengan akun Google yang sama. Isian terkirim ke Google Drive beberapa detik setelah diketik. Di perangkat lain, buka aplikasinya (atau pindah ke jendelanya) untuk mengambil data terbaru.
- Jika catatan diisi tanpa internet, sambungkan perangkat itu dulu sebelum melanjutkan di perangkat lain.
- Kode versi baru terpasang sendiri saat aplikasi dibuka dengan internet.

### Memakai
1. Tekan "Masuk dengan Google" dan setujui izin Drive.
2. Impor dipisah menurut jenis data, masing-masing dengan templat satu lembar: penerima di halaman Rumah, desa di halaman Desa, kelompok di halaman Kelompok, penyedia dan harga bahan di PTT. Unduh templatnya, isi, simpan sebagai .xlsx, lalu tekan "Unggah hasil isian".
3. Isi nama kelompok dan desa di data penerima, lalu tekan "Buat kelompok" di halaman Rumah. PTT dan pengajuan pencairan diisi sekali untuk satu kelompok.
4. Urutannya: RAB Awal tiap penerima, PTT kelompok (toko bangunan dan kayu), pilih pemenang, lalu tekan "Pakai harga pemenang di RAB Final".
5. Berkas pemesanan, kuitansi, dan penerimaan bahan ada di Pencairan tiap penerima. Pilih tahap dan pemasoknya dulu.
6. Untuk dokumen, tekan "Cetak atau simpan PDF", atau "Simpan ke Google Docs".
7. Sambungan Google berlaku sekitar 1 jam. Tekan "Sambungkan" jika diminta. Isian tetap tersimpan di perangkat selama belum tersambung, tetapi foto dan Google Docs memerlukan internet.
8. Jangan mengubah lembar "Data" dan "Rekap", karena keduanya diisi oleh aplikasi.
9. Laporan mingguan untuk korkab ada di halaman Laporan TPM. Unduh Excel-nya, buka WhatsApp korkab dari tombol di sana, lalu lampirkan berkasnya.
10. AI pembaca denah bersifat pilihan. Buat kunci di https://aistudio.google.com/apikey dengan akun Google sendiri, lalu tempel di bagian Rentek. Kunci hanya tersimpan di perangkat itu, jadi jangan dibagikan. Tanpa kunci, ukuran rumah diisi sendiri.
11. Bagian LPD menampilkan dokumen menurut urutan unggah di GoPKP. Foto bukti transfer, nota, kuitansi upah, dan buku tabungan diunggah di bagian Pencairan. Volume bahan terpasang untuk lembar progres 100% diisi di bagian Progres.
12. Daftar rekening dan informasi lainnya untuk GoPKP ada di halaman Desa, bagian Rekening GoPKP. Berkasnya memuat NIK, nomor rekening, dan nama ibu kandung, jadi bagikan hanya kepada yang berwenang.
