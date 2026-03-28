import { useCallback, useMemo, useState } from 'react';
import CircuitCanvas from './components/CircuitCanvas';
import InputPanel from './components/InputPanel';
import ResultPanel from './components/ResultPanel';
import TutorialModal from './components/TutorialModal';
import Toolbar from './components/Toolbar';
import { analyzeCircuit, type CircuitAnalysis } from './utils/circuit';

export type CircuitType = 'seri' | 'paralel';
export type SolveMode = 'pembahasan' | 'pilihan-ganda';
export type SourceMode = 'with-source' | 'without-source';
export type AnswerViewMode = 'normal' | 'full';
export type QuestionMode = 'analisis' | 'cari-nilai';
export type SolveTarget = 'tegangan' | 'arus' | 'resistor';

export interface QuestionTemplateOption {
  id: string;
  title: string;
  summary: string;
}

export interface ResistorValue {
  id: number;
  label: string;
  value: number;
}

export default function App() {
  const templateOptions: QuestionTemplateOption[] = [
    {
      id: 'template-v-dari-i-r',
      title: 'Cari V dari I dan R',
      summary: 'Diketahui arus total dan semua resistor, ditanya tegangan sumber.',
    },
    {
      id: 'template-i-dari-v-r',
      title: 'Cari I dari V dan R',
      summary: 'Diketahui tegangan sumber dan semua resistor, ditanya arus total.',
    },
    {
      id: 'template-r2-seri',
      title: 'Cari R tertentu (seri)',
      summary: 'Diketahui V, I, dan resistor lain, ditanya salah satu resistor.',
    },
    {
      id: 'template-v-i-dari-p',
      title: 'Cari V dan I dari P_total',
      summary: 'Dua unknown sekaligus dengan bantuan persamaan daya total.',
    },
    {
      id: 'template-v-r2-branch',
      title: 'Cari V dan R dari V cabang',
      summary: 'Unknown campuran dengan data tambahan tegangan cabang.',
    },
    {
      id: 'template-i-r3-paralel',
      title: 'Cari I dan R cabang (paralel)',
      summary: 'Unknown arus total dan resistor cabang memakai data arus cabang.',
    },
    {
      id: 'template-3-unknown',
      title: 'Cari 3 Unknown Sekaligus',
      summary: 'Contoh lanjutan V, I, dan R tidak diketahui dengan 3 persamaan.',
    },
    {
      id: 'template-tanpa-sumber',
      title: 'Analisis Tanpa Sumber',
      summary: 'Struktur soal yang hanya meminta R_total dan bentuk simbolik.',
    },
  ];

  const [circuitType, setCircuitType] = useState<CircuitType>('seri');
  const [resistors, setResistors] = useState<ResistorValue[]>([
    { id: 1, label: 'R1', value: 2 },
    { id: 2, label: 'R2', value: 6 },
    { id: 3, label: 'R3', value: 3 },
  ]);
  const [voltage, setVoltage] = useState(12);
  const [analysis, setAnalysis] = useState<CircuitAnalysis | null>(null);
  const [solveMode, setSolveMode] = useState<SolveMode>('pembahasan');
  const [sourceMode, setSourceMode] = useState<SourceMode>('with-source');
  const [answerViewMode, setAnswerViewMode] = useState<AnswerViewMode>('normal');
  const [questionMode, setQuestionMode] = useState<QuestionMode>('analisis');
  const [knownCurrent, setKnownCurrent] = useState(2);
  const [solveTarget, setSolveTarget] = useState<SolveTarget>('tegangan');
  const [advancedUnknownMode, setAdvancedUnknownMode] = useState(false);
  const [isVoltageUnknown, setIsVoltageUnknown] = useState(false);
  const [isCurrentUnknown, setIsCurrentUnknown] = useState(false);
  const [unknownResistorIds, setUnknownResistorIds] = useState<number[]>([]);
  const [useKnownTotalPower, setUseKnownTotalPower] = useState(false);
  const [knownTotalPower, setKnownTotalPower] = useState(24);
  const [useKnownBranchVoltage, setUseKnownBranchVoltage] = useState(false);
  const [knownBranchVoltage, setKnownBranchVoltage] = useState(6);
  const [knownBranchVoltageResistorId, setKnownBranchVoltageResistorId] = useState(1);
  const [useKnownBranchCurrent, setUseKnownBranchCurrent] = useState(false);
  const [knownBranchCurrent, setKnownBranchCurrent] = useState(1);
  const [knownBranchCurrentResistorId, setKnownBranchCurrentResistorId] = useState(1);
  const [isTutorialOpen, setIsTutorialOpen] = useState(false);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(templateOptions[0].id);

  const maxUnknownCount = advancedUnknownMode ? 3 : 1;
  const currentUnknownCount = Number(isVoltageUnknown) + Number(isCurrentUnknown) + unknownResistorIds.length;

  const setUnknownTarget = useCallback((target: 'none' | 'tegangan' | 'arus' | 'resistor', resistorId?: number) => {
    if (target === 'none') {
      setIsVoltageUnknown(false);
      setIsCurrentUnknown(false);
      setUnknownResistorIds([]);
      return;
    }

    if (target === 'tegangan') {
      const willEnable = !isVoltageUnknown;
      if (willEnable && currentUnknownCount >= maxUnknownCount) {
        return;
      }

      setIsVoltageUnknown((prev) => !prev);
      if (!advancedUnknownMode) {
        setIsCurrentUnknown(false);
        setUnknownResistorIds([]);
      }
    }

    if (target === 'arus') {
      const willEnable = !isCurrentUnknown;
      if (willEnable && currentUnknownCount >= maxUnknownCount) {
        return;
      }

      setIsCurrentUnknown((prev) => !prev);
      if (!advancedUnknownMode) {
        setIsVoltageUnknown(false);
        setUnknownResistorIds([]);
      }
    }

    if (target === 'resistor') {
      const id = resistorId ?? null;
      if (id === null) {
        return;
      }

      const alreadyUnknown = unknownResistorIds.includes(id);
      if (!alreadyUnknown && currentUnknownCount >= maxUnknownCount) {
        return;
      }

      setUnknownResistorIds((prev) =>
        prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
      );

      if (!advancedUnknownMode) {
        setIsVoltageUnknown(false);
        setIsCurrentUnknown(false);
      }
    }

    setQuestionMode('cari-nilai');
    setSolveTarget(target === 'resistor' ? 'resistor' : target);
  }, [
    advancedUnknownMode,
    currentUnknownCount,
    isCurrentUnknown,
    isVoltageUnknown,
    maxUnknownCount,
    unknownResistorIds,
  ]);

  const quickScenario = useMemo(() => {
    if (circuitType === 'seri') {
      return 'Contoh cepat: V = 12V, R1 = 2Ω, R2 = 6Ω, R3 = 3Ω';
    }

    return 'Contoh cepat: V = 12V, R1 = 4Ω, R2 = 6Ω, R3 = 12Ω';
  }, [circuitType]);

  const addResistor = useCallback(() => {
    setResistors((prev) => {
      const nextId = prev.length > 0 ? Math.max(...prev.map((item) => item.id)) + 1 : 1;
      return [...prev, { id: nextId, label: `R${nextId}`, value: 1 }];
    });
  }, []);

  const removeResistor = useCallback((id: number) => {
    setResistors((prev) => {
      if (prev.length <= 2) {
        return prev;
      }

      const next = prev.filter((item) => item.id !== id);
      const fallbackId = next[0]?.id ?? 1;
      setKnownBranchVoltageResistorId((currentId) => (currentId === id ? fallbackId : currentId));
      setKnownBranchCurrentResistorId((currentId) => (currentId === id ? fallbackId : currentId));
      return next;
    });
    setUnknownResistorIds((prev) => prev.filter((item) => item !== id));
  }, []);

  const updateResistor = useCallback((id: number, value: number) => {
    setResistors((prev) => prev.map((item) => (item.id === id ? { ...item, value } : item)));
  }, []);

  const applyExample = useCallback(() => {
    setUnknownTarget('none');
    setUseKnownTotalPower(false);
    setUseKnownBranchVoltage(false);
    setUseKnownBranchCurrent(false);

    if (circuitType === 'seri') {
      setVoltage(12);
      setKnownCurrent(2);
      setResistors([
        { id: 1, label: 'R1', value: 2 },
        { id: 2, label: 'R2', value: 6 },
        { id: 3, label: 'R3', value: 3 },
      ]);
      setKnownBranchVoltageResistorId(1);
      setKnownBranchCurrentResistorId(1);
      setAnalysis(null);
      return;
    }

    setVoltage(12);
    setKnownCurrent(2);
    setResistors([
      { id: 1, label: 'R1', value: 4 },
      { id: 2, label: 'R2', value: 6 },
      { id: 3, label: 'R3', value: 12 },
    ]);
    setKnownBranchVoltageResistorId(1);
    setKnownBranchCurrentResistorId(1);
    setAnalysis(null);
  }, [circuitType, setUnknownTarget]);

  const applyQuestionTemplate = useCallback((templateId: string) => {
    const resetAdvancedData = () => {
      setAnalysis(null);
      setAdvancedUnknownMode(false);
      setIsVoltageUnknown(false);
      setIsCurrentUnknown(false);
      setUnknownResistorIds([]);
      setUseKnownTotalPower(false);
      setUseKnownBranchVoltage(false);
      setUseKnownBranchCurrent(false);
      setKnownTotalPower(24);
      setKnownBranchVoltage(6);
      setKnownBranchCurrent(1);
      setKnownBranchVoltageResistorId(1);
      setKnownBranchCurrentResistorId(1);
    };

    resetAdvancedData();

    if (templateId === 'template-v-dari-i-r') {
      setCircuitType('seri');
      setSourceMode('with-source');
      setQuestionMode('cari-nilai');
      setSolveTarget('tegangan');
      setResistors([
        { id: 1, label: 'R1', value: 2 },
        { id: 2, label: 'R2', value: 6 },
        { id: 3, label: 'R3', value: 3 },
      ]);
      setVoltage(12);
      setKnownCurrent(2);
      setIsVoltageUnknown(true);
      return;
    }

    if (templateId === 'template-i-dari-v-r') {
      setCircuitType('seri');
      setSourceMode('with-source');
      setQuestionMode('cari-nilai');
      setSolveTarget('arus');
      setResistors([
        { id: 1, label: 'R1', value: 2 },
        { id: 2, label: 'R2', value: 6 },
        { id: 3, label: 'R3', value: 3 },
      ]);
      setVoltage(12);
      setKnownCurrent(1);
      setIsCurrentUnknown(true);
      return;
    }

    if (templateId === 'template-r2-seri') {
      setCircuitType('seri');
      setSourceMode('with-source');
      setQuestionMode('cari-nilai');
      setSolveTarget('resistor');
      setResistors([
        { id: 1, label: 'R1', value: 2 },
        { id: 2, label: 'R2', value: 1 },
        { id: 3, label: 'R3', value: 3 },
      ]);
      setVoltage(12);
      setKnownCurrent(2);
      setUnknownResistorIds([2]);
      return;
    }

    if (templateId === 'template-v-i-dari-p') {
      setCircuitType('seri');
      setSourceMode('with-source');
      setQuestionMode('cari-nilai');
      setSolveTarget('tegangan');
      setAdvancedUnknownMode(true);
      setResistors([
        { id: 1, label: 'R1', value: 2 },
        { id: 2, label: 'R2', value: 4 },
      ]);
      setVoltage(12);
      setKnownCurrent(1);
      setIsVoltageUnknown(true);
      setIsCurrentUnknown(true);
      setUseKnownTotalPower(true);
      setKnownTotalPower(24);
      return;
    }

    if (templateId === 'template-v-r2-branch') {
      setCircuitType('seri');
      setSourceMode('with-source');
      setQuestionMode('cari-nilai');
      setSolveTarget('tegangan');
      setAdvancedUnknownMode(true);
      setResistors([
        { id: 1, label: 'R1', value: 2 },
        { id: 2, label: 'R2', value: 1 },
        { id: 3, label: 'R3', value: 4 },
      ]);
      setVoltage(12);
      setKnownCurrent(2);
      setIsVoltageUnknown(true);
      setUnknownResistorIds([2]);
      setUseKnownBranchVoltage(true);
      setKnownBranchVoltageResistorId(2);
      setKnownBranchVoltage(6);
      return;
    }

    if (templateId === 'template-i-r3-paralel') {
      setCircuitType('paralel');
      setSourceMode('with-source');
      setQuestionMode('cari-nilai');
      setSolveTarget('arus');
      setAdvancedUnknownMode(true);
      setResistors([
        { id: 1, label: 'R1', value: 4 },
        { id: 2, label: 'R2', value: 12 },
        { id: 3, label: 'R3', value: 1 },
      ]);
      setVoltage(12);
      setKnownCurrent(1);
      setIsCurrentUnknown(true);
      setUnknownResistorIds([3]);
      setUseKnownBranchCurrent(true);
      setKnownBranchCurrentResistorId(3);
      setKnownBranchCurrent(2);
      return;
    }

    if (templateId === 'template-3-unknown') {
      setCircuitType('seri');
      setSourceMode('with-source');
      setQuestionMode('cari-nilai');
      setSolveTarget('tegangan');
      setAdvancedUnknownMode(true);
      setResistors([
        { id: 1, label: 'R1', value: 2 },
        { id: 2, label: 'R2', value: 1 },
        { id: 3, label: 'R3', value: 4 },
      ]);
      setVoltage(12);
      setKnownCurrent(1);
      setIsVoltageUnknown(true);
      setIsCurrentUnknown(true);
      setUnknownResistorIds([2]);
      setUseKnownTotalPower(true);
      setKnownTotalPower(24);
      setUseKnownBranchVoltage(true);
      setKnownBranchVoltageResistorId(2);
      setKnownBranchVoltage(6);
      return;
    }

    if (templateId === 'template-tanpa-sumber') {
      setCircuitType('paralel');
      setSourceMode('without-source');
      setQuestionMode('analisis');
      setSolveTarget('resistor');
      setResistors([
        { id: 1, label: 'R1', value: 4 },
        { id: 2, label: 'R2', value: 6 },
        { id: 3, label: 'R3', value: 12 },
      ]);
      setVoltage(12);
      setKnownCurrent(1);
    }
  }, []);

  const toggleAdvancedUnknownMode = useCallback(() => {
    setAdvancedUnknownMode((prev) => {
      const next = !prev;

      if (!next) {
        const unknownCandidates: Array<'tegangan' | 'arus' | number> = [];
        if (isVoltageUnknown) {
          unknownCandidates.push('tegangan');
        }
        if (isCurrentUnknown) {
          unknownCandidates.push('arus');
        }
        unknownCandidates.push(...unknownResistorIds);

        if (unknownCandidates.length > 1) {
          const keeper = unknownCandidates[0];
          setIsVoltageUnknown(keeper === 'tegangan');
          setIsCurrentUnknown(keeper === 'arus');
          setUnknownResistorIds(typeof keeper === 'number' ? [keeper] : []);
        }
      }

      return next;
    });
  }, [isCurrentUnknown, isVoltageUnknown, unknownResistorIds]);

  const handleCalculate = useCallback(() => {
    const result = analyzeCircuit({
      circuitType,
      sourceMode,
      resistors,
      sourceVoltage: voltage,
      questionMode,
      knownCurrent,
      solveTarget,
      advancedUnknownMode,
      isVoltageUnknown,
      isCurrentUnknown,
      unknownResistorIds,
      useKnownTotalPower,
      knownTotalPower,
      useKnownBranchVoltage,
      knownBranchVoltage,
      knownBranchVoltageResistorId,
      useKnownBranchCurrent,
      knownBranchCurrent,
      knownBranchCurrentResistorId,
    });

    setAnalysis(result);
  }, [
    circuitType,
    sourceMode,
    resistors,
    voltage,
    questionMode,
    knownCurrent,
    solveTarget,
    advancedUnknownMode,
    isVoltageUnknown,
    isCurrentUnknown,
    unknownResistorIds,
    useKnownTotalPower,
    knownTotalPower,
    useKnownBranchVoltage,
    knownBranchVoltage,
    knownBranchVoltageResistorId,
    useKnownBranchCurrent,
    knownBranchCurrent,
    knownBranchCurrentResistorId,
  ]);

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#05070a] text-slate-100">
      <header className="shrink-0 border-b border-slate-800/80 bg-slate-950/80 px-5 py-3 backdrop-blur-sm">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-cyan-300">Circuit Solver</h1>
            <p className="text-xs text-slate-400">Simulasi rangkaian seri dan paralel dengan pembahasan detail</p>
            <p className="mt-1 text-xs text-slate-500">Contoh cepat: {quickScenario}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsTutorialOpen(true)}
              className="rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 transition hover:border-cyan-500/60 hover:text-cyan-300"
            >
              Tutorial
            </button>
            <button
              onClick={() => setAnswerViewMode((prev) => (prev === 'normal' ? 'full' : 'normal'))}
              className="rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-cyan-300 transition hover:border-cyan-500/60"
            >
              {answerViewMode === 'normal' ? 'Jawaban Full Layar' : 'Jawaban Mode Normal'}
            </button>
          </div>
        </div>
      </header>

      <main className="flex min-h-0 flex-1 overflow-hidden">
        {answerViewMode === 'normal' ? (
          <>
            <InputPanel
              circuitType={circuitType}
              setCircuitType={setCircuitType}
              solveMode={solveMode}
              setSolveMode={setSolveMode}
              sourceMode={sourceMode}
              setSourceMode={setSourceMode}
              questionMode={questionMode}
              setQuestionMode={setQuestionMode}
              solveTarget={solveTarget}
              setSolveTarget={setSolveTarget}
              advancedUnknownMode={advancedUnknownMode}
              setAdvancedUnknownMode={toggleAdvancedUnknownMode}
              resistors={resistors}
              voltage={voltage}
              setVoltage={setVoltage}
              knownCurrent={knownCurrent}
              setKnownCurrent={setKnownCurrent}
              useKnownTotalPower={useKnownTotalPower}
              setUseKnownTotalPower={setUseKnownTotalPower}
              knownTotalPower={knownTotalPower}
              setKnownTotalPower={setKnownTotalPower}
              useKnownBranchVoltage={useKnownBranchVoltage}
              setUseKnownBranchVoltage={setUseKnownBranchVoltage}
              knownBranchVoltage={knownBranchVoltage}
              setKnownBranchVoltage={setKnownBranchVoltage}
              knownBranchVoltageResistorId={knownBranchVoltageResistorId}
              setKnownBranchVoltageResistorId={setKnownBranchVoltageResistorId}
              useKnownBranchCurrent={useKnownBranchCurrent}
              setUseKnownBranchCurrent={setUseKnownBranchCurrent}
              knownBranchCurrent={knownBranchCurrent}
              setKnownBranchCurrent={setKnownBranchCurrent}
              knownBranchCurrentResistorId={knownBranchCurrentResistorId}
              setKnownBranchCurrentResistorId={setKnownBranchCurrentResistorId}
                isVoltageUnknown={isVoltageUnknown}
                isCurrentUnknown={isCurrentUnknown}
                unknownResistorIds={unknownResistorIds}
                onToggleVoltageUnknown={() => setUnknownTarget(isVoltageUnknown ? 'none' : 'tegangan')}
                onToggleCurrentUnknown={() => setUnknownTarget(isCurrentUnknown ? 'none' : 'arus')}
                onToggleResistorUnknown={(id) =>
                  setUnknownTarget(unknownResistorIds.includes(id) ? 'none' : 'resistor', id)
                }
              addResistor={addResistor}
              removeResistor={removeResistor}
              updateResistor={updateResistor}
              onCalculate={handleCalculate}
              onApplyExample={applyExample}
              templateOptions={templateOptions}
              selectedTemplateId={selectedTemplateId}
              onSelectTemplate={setSelectedTemplateId}
              onApplyTemplate={applyQuestionTemplate}
            />

            <section className="flex flex-1 flex-col overflow-hidden">
              <Toolbar circuitType={circuitType} />
              <CircuitCanvas
                circuitType={circuitType}
                sourceMode={sourceMode}
                resistors={resistors}
                voltage={voltage}
                isVoltageUnknown={isVoltageUnknown}
                unknownResistorIds={unknownResistorIds}
              />
              <div className="border-t border-slate-800/80 bg-slate-950/70 px-4 py-2 text-xs text-slate-500">
                Mode aktif: {circuitType === 'seri' ? 'Seri' : 'Paralel'} | Sumber:{' '}
                {sourceMode === 'with-source' ? 'Dengan Tegangan' : 'Tanpa Tegangan'} | Format jawaban:{' '}
                {solveMode === 'pembahasan' ? 'Pembahasan Detail' : 'Pilihan Ganda'} | Jenis soal:{' '}
                {questionMode === 'analisis' ? 'Analisis Lengkap' : `Cari ${solveTarget}`} | Tanda tanya:{' '}
                {[
                  ...(isVoltageUnknown ? ['V'] : []),
                  ...(isCurrentUnknown ? ['I'] : []),
                  ...unknownResistorIds.map((id) => `R${id}`),
                ].join(', ') || 'Tidak ada'}{' '}
                | Jumlah resistor: {resistors.length}
              </div>
            </section>

            <ResultPanel
              analysis={analysis}
              circuitType={circuitType}
              solveMode={solveMode}
              voltage={voltage}
              sourceMode={sourceMode}
              resistors={resistors}
              questionMode={questionMode}
              knownCurrent={knownCurrent}
              solveTarget={solveTarget}
              onCalculate={handleCalculate}
              viewMode={answerViewMode}
              onChangeViewMode={setAnswerViewMode}
            />
          </>
        ) : (
          <ResultPanel
            analysis={analysis}
            circuitType={circuitType}
            solveMode={solveMode}
            voltage={voltage}
            sourceMode={sourceMode}
            resistors={resistors}
            questionMode={questionMode}
            knownCurrent={knownCurrent}
            solveTarget={solveTarget}
            onCalculate={handleCalculate}
            viewMode={answerViewMode}
            onChangeViewMode={setAnswerViewMode}
          />
        )}
      </main>

      <TutorialModal isOpen={isTutorialOpen} onClose={() => setIsTutorialOpen(false)} />
    </div>
  );
}
