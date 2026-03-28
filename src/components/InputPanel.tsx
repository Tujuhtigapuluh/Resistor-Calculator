import { CircuitType, QuestionMode, QuestionTemplateOption, ResistorValue, SolveMode, SolveTarget, SourceMode } from '../App';

interface InputPanelProps {
  circuitType: CircuitType;
  setCircuitType: (type: CircuitType) => void;
  solveMode: SolveMode;
  setSolveMode: (mode: SolveMode) => void;
  sourceMode: SourceMode;
  setSourceMode: (mode: SourceMode) => void;
  questionMode: QuestionMode;
  setQuestionMode: (mode: QuestionMode) => void;
  solveTarget: SolveTarget;
  setSolveTarget: (target: SolveTarget) => void;
  advancedUnknownMode: boolean;
  setAdvancedUnknownMode: () => void;
  resistors: ResistorValue[];
  voltage: number;
  setVoltage: (v: number) => void;
  knownCurrent: number;
  setKnownCurrent: (v: number) => void;
  useKnownTotalPower: boolean;
  setUseKnownTotalPower: (value: boolean) => void;
  knownTotalPower: number;
  setKnownTotalPower: (value: number) => void;
  useKnownBranchVoltage: boolean;
  setUseKnownBranchVoltage: (value: boolean) => void;
  knownBranchVoltage: number;
  setKnownBranchVoltage: (value: number) => void;
  knownBranchVoltageResistorId: number;
  setKnownBranchVoltageResistorId: (id: number) => void;
  useKnownBranchCurrent: boolean;
  setUseKnownBranchCurrent: (value: boolean) => void;
  knownBranchCurrent: number;
  setKnownBranchCurrent: (value: number) => void;
  knownBranchCurrentResistorId: number;
  setKnownBranchCurrentResistorId: (id: number) => void;
  isVoltageUnknown: boolean;
  isCurrentUnknown: boolean;
  unknownResistorIds: number[];
  onToggleVoltageUnknown: () => void;
  onToggleCurrentUnknown: () => void;
  onToggleResistorUnknown: (id: number) => void;
  addResistor: () => void;
  removeResistor: (id: number) => void;
  updateResistor: (id: number, value: number) => void;
  onCalculate: () => void;
  onApplyExample: () => void;
  templateOptions: QuestionTemplateOption[];
  selectedTemplateId: string;
  onSelectTemplate: (templateId: string) => void;
  onApplyTemplate: (templateId: string) => void;
}

export default function InputPanel({
  circuitType,
  setCircuitType,
  solveMode,
  setSolveMode,
  sourceMode,
  setSourceMode,
  questionMode,
  setQuestionMode,
  solveTarget,
  setSolveTarget,
  advancedUnknownMode,
  setAdvancedUnknownMode,
  resistors,
  voltage,
  setVoltage,
  knownCurrent,
  setKnownCurrent,
  useKnownTotalPower,
  setUseKnownTotalPower,
  knownTotalPower,
  setKnownTotalPower,
  useKnownBranchVoltage,
  setUseKnownBranchVoltage,
  knownBranchVoltage,
  setKnownBranchVoltage,
  knownBranchVoltageResistorId,
  setKnownBranchVoltageResistorId,
  useKnownBranchCurrent,
  setUseKnownBranchCurrent,
  knownBranchCurrent,
  setKnownBranchCurrent,
  knownBranchCurrentResistorId,
  setKnownBranchCurrentResistorId,
  isVoltageUnknown,
  isCurrentUnknown,
  unknownResistorIds,
  onToggleVoltageUnknown,
  onToggleCurrentUnknown,
  onToggleResistorUnknown,
  addResistor,
  removeResistor,
  updateResistor,
  onCalculate,
  onApplyExample,
  templateOptions,
  selectedTemplateId,
  onSelectTemplate,
  onApplyTemplate,
}: InputPanelProps) {
  const unknownCount = Number(isVoltageUnknown) + Number(isCurrentUnknown) + unknownResistorIds.length;
  const maxUnknownCount = advancedUnknownMode ? 3 : 1;

  return (
    <aside className="w-[360px] border-r border-slate-800/80 bg-slate-950/70 p-4 overflow-y-auto">
      <div className="mb-5 rounded-lg border border-cyan-900/50 bg-cyan-500/5 p-3 text-xs text-slate-200">
        <p className="font-semibold text-cyan-300">Alur cepat pakai aplikasi</p>
        <p className="mt-1 leading-5 text-slate-300">1) Pilih template atau isi data manual. 2) Tandai variabel ditanya dengan tombol ?. 3) Klik Hitung Rangkaian.</p>
      </div>

      <div className="mb-5">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">1. Template Soal Otomatis</h2>
        <div className="space-y-2 rounded-lg border border-slate-800 bg-slate-900/50 p-3">
          <select
            value={selectedTemplateId}
            onChange={(e) => onSelectTemplate(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-2 text-xs text-slate-100"
          >
            {templateOptions.map((item) => (
              <option key={item.id} value={item.id}>
                {item.title}
              </option>
            ))}
          </select>
          <p className="text-[11px] leading-5 text-slate-400">
            {templateOptions.find((item) => item.id === selectedTemplateId)?.summary}
          </p>
          <button
            onClick={() => onApplyTemplate(selectedTemplateId)}
            className="w-full rounded-lg border border-cyan-500/60 bg-cyan-500/10 px-3 py-2 text-xs font-semibold text-cyan-300 transition hover:bg-cyan-500/20"
          >
            Terapkan Template
          </button>
        </div>
      </div>

      <div className="mb-5">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">
          2. Jenis Rangkaian
        </h2>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => setCircuitType('seri')}
            className={`px-4 py-3 rounded-lg text-sm font-medium transition-all ${
              circuitType === 'seri'
                ? 'bg-cyan-500 text-slate-950'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
            }`}
          >
            Seri
          </button>
          <button
            onClick={() => setCircuitType('paralel')}
            className={`px-4 py-3 rounded-lg text-sm font-medium transition-all ${
              circuitType === 'paralel'
                ? 'bg-cyan-500 text-slate-950'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
            }`}
          >
            Paralel
          </button>
        </div>
        <button
          onClick={setAdvancedUnknownMode}
          className={`mt-2 w-full rounded-lg px-3 py-2 text-xs font-medium transition ${
            advancedUnknownMode
              ? 'bg-cyan-500 text-slate-950'
              : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
          }`}
        >
          {advancedUnknownMode ? 'Mode Lanjutan Aktif (max 3 tanda ?)' : 'Aktifkan Mode Lanjutan (max 3 tanda ?)'}
        </button>
        <p className="mt-2 text-[11px] text-slate-500">
          Tanda tanya aktif: {unknownCount}/{maxUnknownCount}
        </p>
      </div>

      <div className="mb-5">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">3. Jenis Soal</h2>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => setQuestionMode('analisis')}
            className={`px-3 py-2 rounded-lg text-xs font-medium transition-all ${
              questionMode === 'analisis'
                ? 'bg-cyan-500 text-slate-950'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
            }`}
          >
            Analisis
          </button>
          <button
            onClick={() => setQuestionMode('cari-nilai')}
            className={`px-3 py-2 rounded-lg text-xs font-medium transition-all ${
              questionMode === 'cari-nilai'
                ? 'bg-cyan-500 text-slate-950'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
            }`}
          >
            Cari Nilai
          </button>
        </div>
      </div>

      {questionMode === 'cari-nilai' ? (
        <div className="mb-5">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">4. Target Ditanya</h2>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => setSolveTarget('tegangan')}
              className={`px-2 py-2 rounded-lg text-xs font-medium transition-all ${
                solveTarget === 'tegangan'
                  ? 'bg-cyan-500 text-slate-950'
                  : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
              }`}
            >
              Tegangan
            </button>
            <button
              onClick={() => setSolveTarget('arus')}
              className={`px-2 py-2 rounded-lg text-xs font-medium transition-all ${
                solveTarget === 'arus'
                  ? 'bg-cyan-500 text-slate-950'
                  : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
              }`}
            >
              Arus
            </button>
            <button
              onClick={() => setSolveTarget('resistor')}
              className={`px-2 py-2 rounded-lg text-xs font-medium transition-all ${
                solveTarget === 'resistor'
                  ? 'bg-cyan-500 text-slate-950'
                  : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
              }`}
            >
              Resistor
            </button>
          </div>
        </div>
      ) : null}

      <div className="mb-5">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">5. Mode Jawaban</h2>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => setSolveMode('pembahasan')}
            className={`px-3 py-2 rounded-lg text-xs font-medium transition-all ${
              solveMode === 'pembahasan'
                ? 'bg-cyan-500 text-slate-950'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
            }`}
          >
            Pembahasan
          </button>
          <button
            onClick={() => setSolveMode('pilihan-ganda')}
            className={`px-3 py-2 rounded-lg text-xs font-medium transition-all ${
              solveMode === 'pilihan-ganda'
                ? 'bg-cyan-500 text-slate-950'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
            }`}
          >
            Pilihan Ganda
          </button>
        </div>
      </div>

      <div className="mb-5">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">6. Mode Sumber</h2>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => setSourceMode('with-source')}
            className={`px-3 py-2 rounded-lg text-xs font-medium transition-all ${
              sourceMode === 'with-source'
                ? 'bg-cyan-500 text-slate-950'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
            }`}
          >
            Ada Sumber
          </button>
          <button
            onClick={() => setSourceMode('without-source')}
            className={`px-3 py-2 rounded-lg text-xs font-medium transition-all ${
              sourceMode === 'without-source'
                ? 'bg-cyan-500 text-slate-950'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
            }`}
          >
            Tanpa Sumber
          </button>
        </div>
      </div>

      <div className="mb-5">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">
          7. Sumber Tegangan
        </h2>
        <div className="flex items-center gap-2">
          <div className="flex-1 relative">
            <input
              type="number"
              value={isVoltageUnknown ? '' : voltage}
              onChange={(e) => setVoltage(Number(e.target.value))}
              disabled={sourceMode === 'without-source' || isVoltageUnknown}
              placeholder={isVoltageUnknown ? '?' : undefined}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none disabled:cursor-not-allowed disabled:opacity-40"
              min="0"
              step="0.1"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-slate-500">V</span>
          </div>
          <button
            onClick={onToggleVoltageUnknown}
            className={`h-10 w-10 rounded-lg border text-sm font-semibold transition ${
              isVoltageUnknown
                ? 'border-cyan-400 bg-cyan-500 text-slate-950'
                : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-cyan-500/60'
            }`}
            title="Tandai tegangan sebagai ?"
          >
            ?
          </button>
          <div className="h-10 w-10 rounded-lg border border-slate-700 bg-slate-900 flex items-center justify-center">
            <span className="text-xs text-cyan-300">{sourceMode === 'with-source' ? 'DC' : '-'}</span>
          </div>
        </div>
        {sourceMode === 'without-source' ? (
          <p className="mt-2 text-xs text-amber-300">Mode tanpa sumber: aplikasi fokus ke R_total dan turunan rumus simbolik.</p>
        ) : null}
      </div>

      <div className="mb-5">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">8. Arus Total</h2>
        <div className="relative">
          <input
            type="number"
            value={isCurrentUnknown ? '' : knownCurrent}
            onChange={(e) => setKnownCurrent(Number(e.target.value))}
            disabled={isCurrentUnknown}
            placeholder={isCurrentUnknown ? '?' : undefined}
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 pr-16 text-sm text-white focus:border-cyan-400 focus:outline-none disabled:cursor-not-allowed disabled:opacity-40"
            min="0.01"
            step="0.1"
          />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-slate-500">A</span>
          <button
            onClick={onToggleCurrentUnknown}
            className={`absolute right-9 top-1/2 h-6 w-6 -translate-y-1/2 rounded border text-xs font-semibold transition ${
              isCurrentUnknown
                ? 'border-cyan-400 bg-cyan-500 text-slate-950'
                : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-cyan-500/60'
            }`}
            title="Tandai arus sebagai ?"
          >
            ?
          </button>
        </div>
        <p className="mt-2 text-xs text-slate-500">Gunakan tanda ? pada I jika soal menanyakan arus total.</p>
      </div>

      <div className="mb-5 rounded-lg border border-slate-800 bg-slate-900/50 p-3">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">9. Persamaan Tambahan</h2>
        <div className="space-y-3 text-xs">
          <label className="flex items-center gap-2 text-slate-300">
            <input
              type="checkbox"
              checked={useKnownTotalPower}
              onChange={(e) => setUseKnownTotalPower(e.target.checked)}
            />
            Diketahui P_total
          </label>
          {useKnownTotalPower ? (
            <div className="relative">
              <input
                type="number"
                min="0.01"
                step="0.1"
                value={knownTotalPower}
                onChange={(e) => setKnownTotalPower(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 pr-10 text-sm"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500">W</span>
            </div>
          ) : null}

          <label className="flex items-center gap-2 text-slate-300">
            <input
              type="checkbox"
              checked={useKnownBranchVoltage}
              onChange={(e) => setUseKnownBranchVoltage(e.target.checked)}
            />
            Diketahui V cabang resistor
          </label>
          {useKnownBranchVoltage ? (
            <div className="grid grid-cols-[1fr_1fr] gap-2">
              <select
                value={knownBranchVoltageResistorId}
                onChange={(e) => setKnownBranchVoltageResistorId(Number(e.target.value))}
                className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-2 text-sm"
              >
                {resistors.map((item) => (
                  <option key={`v-branch-${item.id}`} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
              <div className="relative">
                <input
                  type="number"
                  min="0.01"
                  step="0.1"
                  value={knownBranchVoltage}
                  onChange={(e) => setKnownBranchVoltage(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 pr-10 text-sm"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500">V</span>
              </div>
            </div>
          ) : null}

          <label className="flex items-center gap-2 text-slate-300">
            <input
              type="checkbox"
              checked={useKnownBranchCurrent}
              onChange={(e) => setUseKnownBranchCurrent(e.target.checked)}
            />
            Diketahui I cabang resistor
          </label>
          {useKnownBranchCurrent ? (
            <div className="grid grid-cols-[1fr_1fr] gap-2">
              <select
                value={knownBranchCurrentResistorId}
                onChange={(e) => setKnownBranchCurrentResistorId(Number(e.target.value))}
                className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-2 text-sm"
              >
                {resistors.map((item) => (
                  <option key={`i-branch-${item.id}`} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
              <div className="relative">
                <input
                  type="number"
                  min="0.01"
                  step="0.1"
                  value={knownBranchCurrent}
                  onChange={(e) => setKnownBranchCurrent(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 pr-10 text-sm"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500">A</span>
              </div>
            </div>
          ) : null}

          <p className="text-[11px] leading-5 text-slate-500">
            Gunakan persamaan tambahan saat ada lebih dari 1 nilai bertanda ? agar sistem bisa menyelesaikan semua variabel.
          </p>
        </div>
      </div>

      <div className="mb-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">
            10. Resistor
          </h2>
          <button
            onClick={addResistor}
            className="h-7 w-7 rounded-md bg-cyan-500 text-slate-950 transition hover:bg-cyan-400"
          >
            +
          </button>
        </div>
        <div className="space-y-2 max-h-[280px] overflow-y-auto pr-1">
          {resistors.map((r) => (
            <div key={r.id} className="group flex items-center gap-2">
              <div className="h-10 w-10 shrink-0 rounded-lg border border-slate-700 bg-slate-900 flex items-center justify-center text-xs font-mono font-bold text-cyan-300">
                {r.label}
              </div>
              <div className="flex-1 relative">
                {unknownResistorIds.includes(r.id) ? (
                  <div className="flex h-10 items-center rounded-lg border border-amber-400 bg-amber-500/10 px-3 text-sm font-semibold text-amber-300">
                    ?
                  </div>
                ) : (
                <input
                  type="number"
                  value={r.value}
                  onChange={(e) => updateResistor(r.id, Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
                  min="0.1"
                  step="0.1"
                />
                )}
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-slate-500">Ω</span>
              </div>
              <button
                onClick={() => onToggleResistorUnknown(r.id)}
                className={`h-8 w-8 shrink-0 rounded-md border text-sm font-semibold transition ${
                  unknownResistorIds.includes(r.id)
                    ? 'border-cyan-400 bg-cyan-500 text-slate-950'
                    : 'border-slate-700 text-slate-300 hover:border-cyan-500/60'
                }`}
                title={`Tandai ${r.label} sebagai ?`}
              >
                ?
              </button>
              <button
                onClick={() => removeResistor(r.id)}
                className="h-8 w-8 shrink-0 rounded-md border border-red-400/40 text-red-300 opacity-0 transition group-hover:opacity-100"
              >
                x
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="sticky bottom-0 space-y-2 border-t border-slate-800 bg-slate-950/90 pt-3">
        <button
          onClick={onApplyExample}
          className="w-full rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-200 transition hover:bg-slate-900"
        >
          Gunakan Data Contoh
        </button>
        <button
          onClick={onCalculate}
          className="w-full rounded-lg bg-cyan-500 px-3 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 animate-soft-pulse"
        >
          Hitung Rangkaian
        </button>

        <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3">
          <p className="mb-1 text-xs text-slate-500">Rumus {circuitType === 'seri' ? 'seri' : 'paralel'}:</p>
          {circuitType === 'seri' ? (
            <p className="text-xs font-mono text-cyan-300">R_total = R1 + R2 + R3 + ...</p>
          ) : (
            <p className="text-xs font-mono text-cyan-300">1 / R_total = 1 / R1 + 1 / R2 + ...</p>
          )}
        </div>
      </div>
    </aside>
  );
}
