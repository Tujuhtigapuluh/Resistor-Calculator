# Contributing Guide

Terima kasih ingin berkontribusi ke proyek Kalkulator Rangkaian Listrik.

Dokumen ini berisi alur kontribusi teknis, termasuk setup lokal, standar coding, dan proses pull request.

## Ruang Lingkup Kontribusi

Kontribusi yang diterima:

1. Perbaikan bug perhitungan seri/paralel.
2. Peningkatan akurasi solver unknown.
3. Penyempurnaan UI/UX agar lebih mudah dipakai.
4. Penambahan template soal.
5. Perbaikan dokumentasi dan tutorial.

## Persyaratan Lingkungan

1. Node.js versi LTS terbaru.
2. npm.
3. Browser modern (Chrome/Edge/Firefox) untuk uji tampilan.

## Cara Menjalankan Proyek Lokal

1. Clone repository.
2. Masuk ke folder proyek.
3. Install dependency dengan `npm install`.
4. Jalankan mode development dengan `npm run dev`.
5. Jalankan build produksi dengan `npm run build` sebelum membuat PR.

## Struktur Proyek Singkat

1. `src/App.tsx`: orkestrasi state utama aplikasi.
2. `src/components/`: komponen UI (input, hasil, canvas, toolbar, tutorial).
3. `src/utils/circuit.ts`: logika kalkulasi dan pembentukan pembahasan.
4. `src/index.css`: styling global.

## Standar Kode

1. Gunakan TypeScript yang jelas dan type-safe.
2. Prioritaskan fungsi kecil, mudah diuji, dan mudah dibaca.
3. Jika menambah formula, sertakan alasan matematis di komentar singkat bila perlu.
4. Jaga konsistensi penamaan variabel fisika:
1. `V` untuk tegangan.
2. `I` untuk arus.
3. `R` untuk hambatan.
4. `P` untuk daya.
5. Hindari perubahan besar pada banyak file jika bisa dibatasi ke area fitur terkait.

## Checklist Sebelum Pull Request

1. Fitur bekerja sesuai skenario utama.
2. Build produksi lolos (`npm run build`).
3. Tidak ada error TypeScript.
4. Tidak ada perubahan yang tidak terkait (noise changes).
5. Dokumentasi diperbarui jika fitur memengaruhi cara penggunaan.

## Format Pull Request

Sertakan informasi berikut:

1. Ringkasan perubahan.
2. Masalah yang diselesaikan.
3. Dampak pada fitur lain (jika ada).
4. Screenshot/GIF untuk perubahan UI.
5. Catatan pengujian manual yang sudah dilakukan.

## Pelaporan Bug

Saat melaporkan bug, sertakan:

1. Langkah reproduksi.
2. Nilai input rangkaian (V, I, R, mode soal, unknown, dsb).
3. Hasil yang keluar.
4. Hasil yang diharapkan.
5. Screenshot jika ada.

## Code of Conduct

Dengan berkontribusi, Anda setuju mengikuti pedoman di `CODE_OF_CONDUCT.md`.