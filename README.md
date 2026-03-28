# Kalkulator Rangkaian Listrik (Seri-Paralel)

Web app interaktif untuk belajar dan menyelesaikan soal rangkaian listrik DC, khususnya rangkaian seri dan paralel. Aplikasi ini dirancang untuk penggunaan belajar mandiri, latihan kelas, dan demonstrasi guru.

## Gambaran Proyek

Fokus utama aplikasi ini:

1. Membantu pengguna menghitung parameter dasar rangkaian: tegangan (V), arus (I), dan hambatan (R).
2. Menyajikan pembahasan langkah demi langkah seperti format jawaban soal fisika.
3. Menyediakan mode lanjutan untuk menyelesaikan variabel tidak diketahui dengan tanda tanya (?).
4. Menyediakan tampilan canvas rangkaian agar pengguna memahami konteks visual, bukan hanya angka.

## Fitur Utama

1. Dukungan rangkaian Seri dan Paralel.
2. Mode dengan sumber tegangan atau tanpa sumber tegangan.
3. Mode jawaban:
1. Pembahasan detail.
2. Pilihan ganda (opsi + kunci + pembahasan).
4. Mode pencarian nilai:
1. Cari Tegangan.
2. Cari Arus.
3. Cari Resistor.
5. Unknown berbasis tanda tanya (? ) untuk V, I, dan resistor tertentu.
6. Mode lanjutan hingga 3 unknown dengan persamaan tambahan.
7. Template soal otomatis untuk mempercepat latihan.
8. Tampilan jawaban normal dan full layar.

## Tutorial Penggunaan

## 1) Alur Dasar

1. Pilih jenis rangkaian: Seri atau Paralel.
2. Isi nilai resistor pada panel input.
3. Tentukan sumber tegangan (aktif/nonaktif sesuai soal).
4. Klik tombol hitung untuk menampilkan hasil.

## 2) Memilih Mode Soal

1. Mode Analisis:
Langsung menghitung semua nilai yang bisa dihitung dari data yang tersedia.
2. Mode Cari Nilai:
Digunakan saat soal menanyakan satu nilai spesifik (V, I, atau R).

## 3) Menggunakan Tanda Tanya (?)

1. Klik tombol `?` pada variabel yang ingin dicari.
2. Variabel yang ditandai `?` akan dianggap unknown.
3. Isi variabel lain sebagai data diketahui.
4. Jalankan hitung untuk mendapatkan nilai unknown beserta langkahnya.

Catatan:
1. Mode biasa mendukung 1 unknown.
2. Mode lanjutan mendukung sampai 3 unknown.

## 4) Mode Lanjutan (Multi Unknown)

1. Aktifkan mode lanjutan.
2. Tandai hingga 3 variabel dengan `?`.
3. Tambahkan informasi bantu jika diperlukan:
1. Daya total diketahui.
2. Tegangan cabang diketahui.
3. Arus cabang diketahui.
4. Jalankan hitung. Sistem akan menyusun dan menyelesaikan persamaan.

## 5) Template Soal Otomatis

1. Buka bagian Template Soal Otomatis.
2. Pilih skenario dari daftar.
3. Klik Terapkan Template.
4. Sesuaikan angka jika ingin variasi soal.
5. Klik hitung untuk melihat pembahasan.

## 6) Membaca Hasil Pembahasan

Hasil disusun dalam format:

1. Diketahui.
2. Ditanya.
3. Jawab (langkah substitusi rumus).
4. Verifikasi (Kirchhoff jika relevan).
5. Tabel ringkasan komponen.

## 7) Mode Tampilan Jawaban

1. Mode Normal:
Panel hasil berada di layout utama untuk operasi cepat.
2. Mode Full Layar:
Panel hasil diperluas agar nyaman dibaca saat pembahasan panjang.

## 8) Kapan Menggunakan Tanpa Sumber Tegangan

Gunakan saat soal hanya meminta analisis struktur hambatan (misalnya R_total) tanpa data tegangan/arus sumber. Pada kondisi ini, aplikasi akan menampilkan hasil simbolik untuk bagian yang belum bisa dinyatakan numerik.

## Dokumen Terkait

1. Panduan kontribusi, setup, dan alur pengembangan: lihat `CONTRIBUTING.md`.
2. Aturan perilaku komunitas: lihat `CODE_OF_CONDUCT.md`.
3. Lisensi penggunaan proyek: lihat `LICENSE`.