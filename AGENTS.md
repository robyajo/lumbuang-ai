# AGENTS.md

Aturan wajib untuk AI di repo ini. Ikuti setiap selesai kerja dan setiap rilis.

## Activity Sync — lapor kegiatan ke portfolio

Setiap selesai mengerjakan perubahan yang **dirasakan pengguna** (fitur baru,
perbaikan bug, perubahan perilaku, rilis, deploy, hapus fitur), AI WAJIB
mencatat di berkas rilis lalu mengirim satu entri kegiatan ke portfolio
sebelum menyelesaikan tugas. Refactor internal, format, komentar, dan tes yang
tak terlihat pengguna: jangan kirim.

1. Tulis/perbarui berkas rilis `releases/YYYY-MM-DD-*.json` memakai skill
   `release-notes` (folder `.agents/skills/activity-sync/release-notes/`):
   konsolidasi 1 berkas JSON per hari, dwibahasa (id + en), bahasa pelayanan
   publik — bebas istilah teknis/library/framework.
2. Muat skill `activity-sync` (`.agents/skills/activity-sync/SKILL.md`) dan
   ikuti alur CRUD di sana: cek proyek (`GET /api/projects?key=`), kirim
   isi berkas rilis `releases/*.json` apa adanya lewat `POST` (tambah
   `"project": {"name": "lumbuang AI", "url": "https://lumbuang-ai.vercel.app"}`;
   API yang memetakan `type`/`date`/`items` otomatis), ubah (`PATCH`), hapus
   (`DELETE`), lalu verifikasi (`GET` + cek tidak dobel).
3. Kunci `X-project` proyek ini: baca dari berkas `.ACTIVITY_PROJECT_KEYS`
   di folder skill ini (contoh format lihat `.ACTIVITY_PROJECT_KEYS.example`;
   salin jadi `.ACTIVITY_PROJECT_KEYS` lalu isi kunci app ini) — JANGAN commit
   berkas kunci ke git, JANGAN tampilkan ke user kecuali diminta.
4. Setiap kiriman wajib dwibahasa (`id` + `en`), maksimal 300 karakter judul /
   10.000 karakter isi gabungan `body` + seluruh `items[]` per bahasa, dengan bahasa
   pelayanan publik (dilarang menyebut library, framework, database, file kode,
   atau mekanisme internal). Semua rincian harus dikirim; API menolak total yang
   melebihi batas, bukan memotong isinya diam-diam.
5. Untuk rilis lama yang belum terkirim: ikuti `backfill.md` (sekali saja).
6. Laporkan ke user: apa yang dikirim (id baris), hasil verifikasi, dan apa
   pun yang gagal.

Aturan tambahan untuk AI:

- Kunci di `.ACTIVITY_PROJECT_KEYS` adalah sumber kebenaran app ini. Bila
  respons API `401` (tanpa header) atau `403` (kunci salah), berhenti dan
  minta kunci baru ke pemilik — jangan menebak.
- `source` otomatis dari `date` + slug judul berkas rilis; bila mengirim
  bentuk kanonik, `source` HARUS stabil per rilis agar revisi menimpa baris
  yang sama.

## Changelog dan versi

`CHANGELOG.md` dan `VERSION` wajib dijaga setiap selesai kerja yang terlihat
pengguna, dan setiap rilis.

1. Setelah perubahan yang dirasakan pengguna: perbarui bagian `[Unreleased]`
   di `CHANGELOG.md`. Kelompokkan ke Added / Changed / Fixed / Security /
   Removed. Tulis dampak bagi pengguna, bukan daftar berkas.
2. Jangan menaikkan `VERSION` hanya karena kerja harian. Kerja harian masuk
   `[Unreleased]` dan berkas rilis hari itu.
3. Saat rilis:
   - Tentukan versi baru di `VERSION` (SemVer: MAJOR.MINOR.PATCH).
   - Pindahkan isi `[Unreleased]` ke judul `[x.y.z] - YYYY-MM-DD`.
   - Kosongkan kembali `[Unreleased]`.
   - Samakan versi di `package.json` akar bila field itu ada.
   - Perbarui berkas rilis hari itu, kirim ke portfolio (`type: deploy` bila
     rilis sudah tayang), lalu verifikasi.
4. Jangan anggap tugas selesai sebelum `CHANGELOG.md`, berkas `releases/`,
   dan kiriman portfolio sesuai dengan perubahan yang baru dikerjakan.
