interface TutorialModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function TutorialModal({ isOpen, onClose }: TutorialModalProps) {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm">
      <div className="mx-auto flex h-full max-w-5xl flex-col p-4">
        <div className="mb-3 flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/90 px-4 py-3">
          <div>
            <h2 className="text-base font-semibold text-cyan-300">Tutorial Lengkap Penggunaan Circuit Solver</h2>
            <p className="text-xs text-slate-400">Panduan dari input dasar sampai mode multi tanda tanya.</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 transition hover:border-cyan-500/60"
          >
            Tutup
          </button>
        </div>

        <div className="overflow-y-auto rounded-lg border border-slate-800 bg-slate-950/90 p-5 text-sm text-slate-200">
          <section className="mb-5">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">1. Tujuan Aplikasi</h3>
            <p className="leading-6">
              Aplikasi ini digunakan untuk menyelesaikan soal rangkaian resistor seri dan paralel dengan format pembahasan
              langkah demi langkah seperti buku pembahasan fisika. Kamu bisa menghitung hasil langsung, membuat mode
              pilihan ganda, sampai menyelesaikan variabel yang tidak diketahui dengan tanda tanya.
            </p>
          </section>

          <section className="mb-5">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">2. Alur Dasar Pemakaian</h3>
            <ol className="list-decimal space-y-1 pl-5 leading-6">
              <li>Pilih jenis rangkaian: Seri atau Paralel.</li>
              <li>Pilih mode soal: Ada Sumber atau Tanpa Sumber.</li>
              <li>Isi nilai tegangan, arus, dan resistor yang diketahui.</li>
              <li>Klik tombol Hitung Rangkaian.</li>
              <li>Baca hasil di panel kanan: Diketahui, Ditanya, Jawab, Kirchhoff, dan tabel resistor.</li>
            </ol>
          </section>

          <section className="mb-5">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">3. Mode Cari Nilai</h3>
            <p className="mb-2 leading-6">Pakai mode ini jika soal menanyakan satu target tertentu.</p>
            <ol className="list-decimal space-y-1 pl-5 leading-6">
              <li>Pilih Jenis Soal: Cari Nilai.</li>
              <li>Pilih Target Ditanya: Tegangan, Arus, atau Resistor.</li>
              <li>Masukkan data yang diketahui sesuai target.</li>
              <li>Klik Hitung Rangkaian.</li>
            </ol>
          </section>

          <section className="mb-5">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">4. Mode Tanda Tanya (?)</h3>
            <p className="mb-2 leading-6">Gunakan tombol ? untuk menandai variabel yang ditanya langsung dari input.</p>
            <ol className="list-decimal space-y-1 pl-5 leading-6">
              <li>Klik ? di V jika ingin mencari tegangan sumber.</li>
              <li>Klik ? di I jika ingin mencari arus total.</li>
              <li>Klik ? pada resistor tertentu (misal R2) jika mencari nilai resistor itu.</li>
              <li>Mode normal mendukung 1 tanda ?, mode lanjutan mendukung hingga 3 tanda ?.</li>
            </ol>
          </section>

          <section className="mb-5">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">5. Mode Lanjutan (Multi Unknown)</h3>
            <p className="mb-2 leading-6">
              Jika lebih dari satu variabel ditanya, aktifkan mode lanjutan lalu tambah persamaan tambahan agar sistem bisa
              diselesaikan.
            </p>
            <p className="mb-2 text-xs text-slate-400">Persamaan tambahan yang tersedia:</p>
            <ol className="list-decimal space-y-1 pl-5 leading-6">
              <li>P_total diketahui.</li>
              <li>V cabang resistor diketahui.</li>
              <li>I cabang resistor diketahui.</li>
            </ol>
            <p className="mt-2 rounded-md border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
              Aturan penting: jumlah persamaan aktif harus minimal sama dengan jumlah tanda tanya.
            </p>
          </section>

          <section className="mb-5">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">6. Mode Jawaban</h3>
            <ol className="list-decimal space-y-1 pl-5 leading-6">
              <li>Pembahasan: format detail langkah hitung dan verifikasi.</li>
              <li>Pilihan Ganda: soal otomatis A-D, kunci jawaban, dan pembahasan per opsi.</li>
              <li>Tampilan Jawaban: bisa Mode Normal atau Full Layar.</li>
            </ol>
          </section>

          <section>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">7. Template Soal Otomatis</h3>
            <p className="mb-2 leading-6">
              Jika ingin setup cepat untuk guru atau siswa, gunakan fitur Template Soal Otomatis di panel kiri.
            </p>
            <ol className="list-decimal space-y-1 pl-5 leading-6">
              <li>Pilih template pada dropdown Template Soal Otomatis.</li>
              <li>Klik Terapkan Template, semua nilai input akan terisi otomatis.</li>
              <li>Klik Hitung Rangkaian untuk melihat pembahasan penuh.</li>
              <li>Jika perlu, ubah angka lalu hitung ulang untuk membuat variasi soal baru.</li>
            </ol>
          </section>

          <section className="mt-5">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">8. Contoh Cepat</h3>
            <p className="leading-6">
              Contoh: diketahui I = 2 A, R1 = 2 ohm, R2 = 6 ohm, R3 = 3 ohm, ditanya V. Caranya: pilih rangkaian seri,
              tandai V dengan ?, isi I dan resistor, lalu klik Hitung Rangkaian. Hasil akan menampilkan langkah lengkap
              sampai verifikasi.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}