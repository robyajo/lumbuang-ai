# DESIGN.md

Sistem visual Lumbuang AI Vault. Nama *lumbuang* merujuk pada lumbung: tempat menyimpan yang rapi, gelap, dan terjaga. Antarmuka mengikuti metafora itu.

## Prinsip

1. **Gelap dan tenang.** Latar arang hangat, bukan hitam netral. Mata fokus ke isi, bukan ke hiasan.
2. **Kuningan sebagai tanda nilai.** Aksen kuningan dipakai untuk tindakan utama, status aktif, dan merek. Jangan dipakai di semua elemen.
3. **Kartu sebagai laci.** Setiap kelompok informasi duduk di permukaan sedikit lebih terang, dengan tepi tipis.
4. **Rahasia tetap tersembunyi.** Kunci tidak pernah tampil utuh di daftar. Tipografi monospace hanya untuk petunjuk kunci.
5. **Satu irama.** Jarak memakai kelipatan 4. Sudut membulat sedang. Bayangan hampir tidak ada; kedalaman datang dari lapisan warna.

## Warna

Token mengikuti variabel tema di `apps/web/app/app.css`. Komponen memakai token semantik, bukan nilai mentah.

| Token | Peran |
| --- | --- |
| `background` | Arang hangat, latar halaman |
| `foreground` | Teks utama, krem lembut |
| `card` | Permukaan laci |
| `primary` | Kuningan, tombol utama dan merek |
| `primary-foreground` | Teks di atas kuningan |
| `muted` / `muted-foreground` | Teks pendukung dan bidang redup |
| `border` | Garis tipis antar lapisan |
| `destructive` | Hapus dan gagal |
| `sidebar` | Navigasi dasbor, sedikit lebih dalam dari kartu |

Mode gelap adalah tampilan resmi. Mode terang mengikuti token yang sama agar kontras tetap terjaga jika suatu saat diaktifkan.

## Tipografi

- Huruf: Geist Variable.
- Judul halaman: medium, rapat, tanpa huruf kapital semua.
- Label merek: kecil, tracking lebar, huruf kapital, warna redup.
- Isi: ukuran dasar 16px, tinggi baris longgar.
- Petunjuk kunci: monospace.

## Tata letak

- Lebar konten publik maksimal sekitar 72rem, dengan napas di kiri-kanan.
- Beranda: kepala merek, hero dua kolom, lalu kisi penyedia.
- Masuk dan daftar: satu kartu di tengah, dengan bingkai merek yang sama.
- Dasbor: bilah sisi tetap di desktop, navigasi pil di layar kecil.
- Halaman formulir sempit, maksimal sekitar 42rem.

## Komponen

- Tombol utama: isi kuningan.
- Tombol kedua: garis tepi, latar transparan.
- Kartu: judul, keterangan, isi. Jangan menumpuk semua ke satu blok.
- Lencana kemampuan: isi untuk yang didukung, garis untuk yang tidak.
- Formulir: label di atas isian, pesan galat di bawah kelompok.
- Status peran: lencana kecil di samping nama, Superadmin atau Pengguna.

## Gerak

Transisi singkat pada hover dan fokus. Tidak ada animasi masuk yang menunda baca. Fokus keyboard memakai cincin `ring`.

## Yang dihindari

- Gradien pelangi, neon, atau ungu generik.
- Ikon berukuran acak di dalam tombol.
- Warna status di luar token.
- Menampilkan nilai kunci di daftar.
- Kartu tanpa judul saat isinya perlu nama.

## Halaman

| Halaman | Tujuan visual |
| --- | --- |
| Beranda | Meyakinkan bahwa ini brankas pribadi, lalu mengajak daftar atau masuk |
| Masuk / Daftar | Cepat, satu tugas, Google di atas formulir email |
| Ringkasan | Empat angka, lalu kunci terbaru |
| Daftar kunci | Satu kartu per kunci, petunjuk tersamar |
| Uji coba chat | Pilih kunci dan model di atas, percakapan di tengah, kolom pesan di bawah |
| Provider dan kemampuan | Katalog yang mudah dipindai |
