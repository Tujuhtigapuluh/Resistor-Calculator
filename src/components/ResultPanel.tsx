import type { AnswerViewMode, CircuitType, QuestionMode, ResistorValue, SolveMode, SolveTarget, SourceMode } from '../App';
import type { CircuitAnalysis } from '../utils/circuit';

interface ResultPanelProps {
  analysis: CircuitAnalysis | null;
  circuitType: CircuitType;
  solveMode: SolveMode;
  voltage: number;
  sourceMode: SourceMode;
  resistors: ResistorValue[];
  questionMode: QuestionMode;
  knownCurrent: number;
  solveTarget: SolveTarget;
  onCalculate: () => void;
  viewMode: AnswerViewMode;
  onChangeViewMode: (mode: AnswerViewMode) => void;
}

function formatFixed(value: number | null): string {
  if (value === null) {
    return '-';
  }

  return Number(value.toFixed(6)).toString();
}

export default function ResultPanel({
  analysis,
  circuitType,
  solveMode,
  voltage,
  sourceMode,
  resistors,
  questionMode,
  knownCurrent,
  solveTarget,
  onCalculate,
  viewMode,
  onChangeViewMode,
}: ResultPanelProps) {
  const containerClass =
    viewMode === 'full'
      ? 'w-full h-full border-l-0 bg-slate-950/90 overflow-y-auto p-6 animate-fade-in-up'
      : 'w-[460px] border-l border-slate-800/80 bg-slate-950/70 overflow-y-auto p-4 animate-fade-in-up';

  if (!analysis) {
    return (
      <aside className={containerClass}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold tracking-wide text-slate-100">Struktur Jawaban Detail</h2>
          <button
            onClick={() => onChangeViewMode(viewMode === 'normal' ? 'full' : 'normal')}
            className="rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-cyan-300"
          >
            {viewMode === 'normal' ? 'Full Layar' : 'Mode Normal'}
          </button>
        </div>
        <p className="mb-4 text-sm text-slate-400">
          Klik tombol <span className="font-semibold text-cyan-300">Hitung Rangkaian</span> untuk menampilkan pembahasan
          lengkap seperti format pembahasan soal.
        </p>
        <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3 text-xs text-slate-300">
          <p className="mb-2 font-semibold text-slate-200">Preview data saat ini</p>
          <p>Jenis: {circuitType === 'seri' ? 'Seri' : 'Paralel'}</p>
          <p>Sumber: {sourceMode === 'with-source' ? 'Ada sumber tegangan' : 'Tanpa sumber tegangan'}</p>
          <p>Jenis soal: {questionMode === 'analisis' ? 'Analisis lengkap' : `Cari nilai ${solveTarget}`}</p>
          <p>V_sumber: {sourceMode === 'with-source' ? `${formatFixed(voltage)} V` : '-'}</p>
          <p>I_diketahui: {formatFixed(knownCurrent)} A</p>
          <p>{resistors.map((item) => `${item.label}=${formatFixed(item.value)}ohm`).join(', ')}</p>
        </div>
      </aside>
    );
  }

  if (!analysis.isValid) {
    return (
      <aside className={containerClass}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-100">Validasi Input</h2>
          <button
            onClick={() => onChangeViewMode(viewMode === 'normal' ? 'full' : 'normal')}
            className="rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-cyan-300"
          >
            {viewMode === 'normal' ? 'Full Layar' : 'Mode Normal'}
          </button>
        </div>
        <p className="mb-4 text-sm text-red-300">{analysis.message}</p>
        <button
          onClick={onCalculate}
          className="rounded-md bg-cyan-500 px-3 py-2 text-xs font-semibold text-slate-950 transition hover:bg-cyan-400"
        >
          Coba Hitung Lagi
        </button>
      </aside>
    );
  }

  return (
    <aside className={containerClass}>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-100">Pembahasan Soal Detail</h2>
        <button
          onClick={() => onChangeViewMode(viewMode === 'normal' ? 'full' : 'normal')}
          className="rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-cyan-300"
        >
          {viewMode === 'normal' ? 'Full Layar' : 'Mode Normal'}
        </button>
      </div>
      <p className="mb-4 text-sm text-slate-400">Format jawaban disusun seperti langkah pembahasan soal fisika.</p>

      {solveMode === 'pilihan-ganda' && analysis.multipleChoice ? (
        <section className="mb-4 animate-fade-in-up">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">Mode Pilihan Ganda</h3>
          <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3 text-sm text-slate-100">
            <p className="mb-3 leading-6">{analysis.multipleChoice.question}</p>
            <div className="space-y-2">
              {analysis.multipleChoice.options.map((option) => (
                <p key={option.label} className="rounded-md border border-slate-800 bg-slate-950/60 px-2 py-1.5 font-mono">
                  {option.label}. {option.valueText}
                </p>
              ))}
            </div>
          </div>

          <div className="mt-3 rounded-lg border border-emerald-700/30 bg-emerald-500/10 p-3 text-sm text-emerald-100">
            <p className="font-semibold">Kunci Jawaban: {analysis.multipleChoice.answerKey}</p>
          </div>

          <div className="mt-3 rounded-lg border border-slate-800 bg-slate-900/60 p-3">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">Pembahasan Per Opsi</p>
            {analysis.multipleChoice.options.map((option) => (
              <div key={`exp-${option.label}`} className="mb-3 last:mb-0">
                <p className={`mb-1 text-sm font-semibold ${option.isCorrect ? 'text-emerald-300' : 'text-amber-300'}`}>
                  Opsi {option.label} {option.isCorrect ? '(Benar)' : '(Salah)'}
                </p>
                <pre className="whitespace-pre-wrap rounded-md border border-slate-800 bg-slate-950/60 p-2 text-xs leading-5 text-slate-200 font-mono">
                  {option.explanationLines.join('\n')}
                </pre>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <div className="mb-4 rounded-lg border border-slate-800 bg-slate-900/60 p-3 text-xs text-slate-200">
        <p className="mb-2 font-semibold text-cyan-300">Ringkasan Hasil</p>
        <p>Mode: {circuitType === 'seri' ? 'Seri' : 'Paralel'}</p>
        <p>Sumber: {analysis.hasSource ? 'Dengan sumber tegangan' : 'Tanpa sumber tegangan'}</p>
        <p>R_total = {formatFixed(analysis.totalResistance)} ohm</p>
        <p>I_total = {analysis.totalCurrent === null ? '-' : `${formatFixed(analysis.totalCurrent)} A`}</p>
        <p>P_total = {analysis.totalPower === null ? '-' : `${formatFixed(analysis.totalPower)} W`}</p>
      </div>

      <section className="mb-4">
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate-300">Diketahui</h3>
        <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3">
          {analysis.knownLines.map((line, idx) => (
            <p key={idx} className="text-sm text-slate-200">
              {line}
            </p>
          ))}
        </div>
      </section>

      <section className="mb-4">
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate-300">Ditanya</h3>
        <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3">
          {analysis.askLines.map((line, idx) => (
            <p key={idx} className="text-sm text-slate-200">
              {line}
            </p>
          ))}
        </div>
      </section>

      <section className="mb-4">
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate-300">Jawab</h3>
        <pre className="rounded-lg border border-slate-800 bg-slate-900/60 p-3 text-sm leading-6 text-slate-100 whitespace-pre-wrap font-mono">
          {analysis.solutionLines.join('\n')}
        </pre>
      </section>

      <section className="mb-4">
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">Cek Hukum Kirchhoff</h3>
        <pre className="rounded-lg border border-emerald-700/30 bg-emerald-500/10 p-3 text-sm leading-6 text-emerald-100 whitespace-pre-wrap font-mono">
          {analysis.verificationLines.join('\n')}
        </pre>
      </section>

      <section>
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">Tabel Tiap Resistor</h3>
        <div className="overflow-hidden rounded-lg border border-slate-800">
          <table className="w-full border-collapse text-xs">
            <thead className="bg-slate-900/70 text-slate-300">
              <tr>
                <th className="px-2 py-2 text-left">Resistor</th>
                <th className="px-2 py-2 text-left">R (ohm)</th>
                <th className="px-2 py-2 text-left">I (A)</th>
                <th className="px-2 py-2 text-left">V (V)</th>
                <th className="px-2 py-2 text-left">P (W)</th>
              </tr>
            </thead>
            <tbody className="bg-slate-950/40 text-slate-100">
              {analysis.resistorBreakdown.map((item) => (
                <tr key={item.id} className="border-t border-slate-800">
                  <td className="px-2 py-2 font-semibold text-cyan-300">{item.label}</td>
                  <td className="px-2 py-2">{formatFixed(item.value)}</td>
                  <td className="px-2 py-2">{item.current === null ? '-' : formatFixed(item.current)}</td>
                  <td className="px-2 py-2">{item.voltageDrop === null ? '-' : formatFixed(item.voltageDrop)}</td>
                  <td className="px-2 py-2">{item.power === null ? '-' : formatFixed(item.power)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </aside>
  );
}
