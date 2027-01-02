# Changelog

Semua perubahan yang dirasakan pengguna dicatat di berkas ini.

Format mengikuti [Keep a Changelog](https://keepachangelog.com/id/1.1.0/),
dan versi mengikuti [Semantic Versioning](https://semver.org/lang/id/).
Nomor versi resmi ada di berkas `VERSION`.

Catatan harian untuk portfolio ada di `releases/YYYY-MM-DD-*.json`.

## [Unreleased]

### Added

- Pengguna dapat masuk atau mendaftar dengan akun Google, atau membuat akun baru memakai nama, email, dan kata sandi.
- Akun pengelola utama dan akun pengguna biasa sudah disiapkan sesuai peran masing-masing.
- Saat menambah kunci baru, pengguna dapat memilih "Provider kustom baru" dan mengisi nama, alamat, serta cara autentikasinya langsung di formulir yang sama.
- River AI tersedia sebagai penyedia bawaan, jadi kuncinya dapat disimpan tanpa mengisi alamat secara manual.
- Setiap kunci dapat diuji lewat halaman "Uji coba chat": pilih kunci dan model, kirim pesan, lalu lihat jawabannya muncul bertahap. Jika gagal, alasannya dijelaskan, misalnya saldo habis atau kunci ditolak. Percakapan tidak disimpan.

### Changed

- Pengembangan lokal memakai API di `http://localhost:8000` dan situs di `http://localhost:3000`.
- Situs produksi sudah dapat dibuka di `https://lumbuang.web.id`. Alamat API `https://api.lumbuang.web.id` masih disiapkan.
- Tampilan beranda, masuk, daftar, dan dasbor memakai gaya gelap yang lebih hangat dan rapi.

### Security

- Beranda publik hanya menampilkan penyedia bawaan. Nama dan alamat penyedia kustom tidak lagi terlihat oleh pengunjung.

## [0.1.0] - 2027-01-01

Rilis pertama Lumbuang AI Vault, sudah tayang di https://lumbuang-ai.vercel.app.

### Added

- Vault pribadi untuk menyimpan API key AI dari berbagai penyedia di satu tempat.
- Halaman publik yang menjelaskan layanan, daftar penyedia, dan kemampuan masing-masing.
- Halaman masuk dan keluar, plus dasbor untuk memantau kunci, penyedia, dan hasil pengecekan.
- Daftar kunci, formulir tambah kunci, dan halaman detail untuk mengambil atau menghapus kunci.
- Dukungan penyedia kustom, termasuk alamat API milik sendiri.
- Pengecekan kemampuan tiap kunci: percakapan, alat, gambar, suara, embedding, pembuatan gambar, penalaran, dan keluaran terstruktur.
- Matriks kemampuan agar pengguna melihat dukungan tiap penyedia sekaligus.
- Ikon situs, pratinjau tautan, dan judul halaman agar layanan mudah dikenali saat dibagikan.

### Security

- Kunci disimpan terenkripsi dan tidak ditampilkan utuh di daftar.
- Nilai rahasia hanya diambil setelah pengguna masuk dan memintanya secara sengaja.
- Halaman masuk dan dasbor tidak diindeks mesin pencari.

### Changed

- Pengembangan lokal menjalankan migrasi database, API, dan situs web dari satu perintah `./dev.sh`.
