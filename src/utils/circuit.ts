import type { CircuitType, QuestionMode, ResistorValue, SolveTarget, SourceMode } from '../App';

export interface ResistorAnalysis extends ResistorValue {
  current: number | null;
  voltageDrop: number | null;
  power: number | null;
}

export interface CircuitAnalysis {
  isValid: boolean;
  message?: string;
  hasSource: boolean;
  totalResistance: number;
  totalCurrent: number | null;
  totalPower: number | null;
  resistorBreakdown: ResistorAnalysis[];
  knownLines: string[];
  askLines: string[];
  solutionLines: string[];
  verificationLines: string[];
  multipleChoice?: MultipleChoicePackage;
}

export interface MultipleChoiceOption {
  label: 'A' | 'B' | 'C' | 'D';
  valueText: string;
  isCorrect: boolean;
  explanationLines: string[];
}

export interface MultipleChoicePackage {
  question: string;
  options: MultipleChoiceOption[];
  answerKey: 'A' | 'B' | 'C' | 'D';
}

interface AnalyzeInput {
  circuitType: CircuitType;
  sourceMode: SourceMode;
  sourceVoltage: number;
  resistors: ResistorValue[];
  questionMode: QuestionMode;
  solveTarget: SolveTarget;
  knownCurrent: number;
  advancedUnknownMode: boolean;
  isVoltageUnknown: boolean;
  isCurrentUnknown: boolean;
  unknownResistorIds: number[];
  useKnownTotalPower: boolean;
  knownTotalPower: number;
  useKnownBranchVoltage: boolean;
  knownBranchVoltage: number;
  knownBranchVoltageResistorId: number;
  useKnownBranchCurrent: boolean;
  knownBranchCurrent: number;
  knownBranchCurrentResistorId: number;
}

function formatNumber(value: number, fractionDigits = 4): string {
  return Number(value.toFixed(fractionDigits)).toString();
}

function buildInvalidResult(message: string): CircuitAnalysis {
  return {
    isValid: false,
    message,
    hasSource: true,
    totalResistance: 0,
    totalCurrent: null,
    totalPower: null,
    resistorBreakdown: [],
    knownLines: [],
    askLines: [],
    solutionLines: [],
    verificationLines: [],
    multipleChoice: undefined,
  };
}

function buildParallelTotalResistance(resistors: ResistorValue[]): number {
  const sumInverse = resistors.reduce((acc, item) => acc + 1 / item.value, 0);
  return 1 / sumInverse;
}

function buildMultipleChoice(
  circuitType: CircuitType,
  sourceVoltage: number,
  hasSource: boolean,
  resistors: ResistorValue[],
  totalResistance: number,
): MultipleChoicePackage {
  const labels: Array<'A' | 'B' | 'C' | 'D'> = ['A', 'B', 'C', 'D'];
  const sumSeries = resistors.reduce((acc, item) => acc + item.value, 0);
  const avgResistance = sumSeries / resistors.length;
  const smallestResistance = Math.min(...resistors.map((item) => item.value));
  const parallelEquivalent = buildParallelTotalResistance(resistors);

  const candidates =
    circuitType === 'seri'
      ? [
          {
            numeric: totalResistance,
            explanationLines: [
              '-> Untuk seri: R_total = R1 + R2 + ... + Rn',
              `-> R_total = ${resistors.map((item) => formatNumber(item.value)).join(' + ')} = ${formatNumber(totalResistance)} ohm`,
              '-> Ini jawaban yang benar.',
            ],
          },
          {
            numeric: parallelEquivalent,
            explanationLines: [
              '-> Nilai ini berasal dari rumus paralel: 1/R_total = 1/R1 + 1/R2 + ...',
              '-> Karena soal seri, penggunaan rumus ini salah konsep.',
            ],
          },
          {
            numeric: avgResistance,
            explanationLines: [
              '-> Ini adalah rata-rata hambatan, bukan hambatan total seri.',
              '-> Pada seri, semua hambatan harus dijumlahkan langsung.',
            ],
          },
          {
            numeric: smallestResistance,
            explanationLines: [
              '-> Mengambil hambatan terkecil saja tidak mewakili semua komponen.',
              '-> Pada seri, setiap resistor menambah nilai total.',
            ],
          },
        ]
      : [
          {
            numeric: totalResistance,
            explanationLines: [
              '-> Untuk paralel: 1/R_total = 1/R1 + 1/R2 + ... + 1/Rn',
              `-> R_total = ${formatNumber(totalResistance)} ohm`,
              '-> Ini jawaban yang benar.',
            ],
          },
          {
            numeric: sumSeries,
            explanationLines: [
              '-> Nilai ini adalah hasil penjumlahan seri.',
              '-> Pada paralel, R_total harus lebih kecil dari resistor terkecil.',
            ],
          },
          {
            numeric: avgResistance,
            explanationLines: [
              '-> Rata-rata hambatan bukan rumus ekivalen paralel.',
              '-> Gunakan bentuk kebalikan (reciprocal) untuk paralel.',
            ],
          },
          {
            numeric: smallestResistance,
            explanationLines: [
              '-> Pada paralel benar bahwa R_total < R_terkecil, tetapi bukan berarti sama persis.',
              '-> Nilai ini umumnya terlalu besar untuk R_total paralel.',
            ],
          },
        ];

  const adjusted = candidates.map((item, index) => {
    const duplicateWithCorrect =
      index > 0 && Math.abs(item.numeric - candidates[0].numeric) < 1e-9;

    if (!duplicateWithCorrect) {
      return item;
    }

    return {
      ...item,
      numeric: item.numeric + (index + 1) * 0.25,
      explanationLines: [...item.explanationLines, '-> Nilai opsi ini telah digeser agar tidak duplikat secara numerik.'],
    };
  });

  const options: MultipleChoiceOption[] = adjusted.map((item, index) => ({
    label: labels[index],
    valueText: `${formatNumber(item.numeric)} ohm`,
    isCorrect: index === 0,
    explanationLines: item.explanationLines,
  }));

  return {
    question:
      `${hasSource ? `Diketahui V_sumber = ${formatNumber(sourceVoltage)} V dan ` : 'Diketahui '} ${resistors
        .map((item) => `${item.label} = ${formatNumber(item.value)} ohm`)
        .join(', ')}. ` + `Jika disusun ${circuitType}, berapakah nilai R_total?`,
    options,
    answerKey: 'A',
  };
}

export function analyzeCircuit({
  circuitType,
  sourceMode,
  sourceVoltage,
  resistors,
  questionMode,
  solveTarget,
  knownCurrent,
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
}: AnalyzeInput): CircuitAnalysis {
  const unknownResistorId = unknownResistorIds[0] ?? null;
  const totalUnknownCount = Number(isVoltageUnknown) + Number(isCurrentUnknown) + unknownResistorIds.length;
  const hasSource = sourceMode === 'with-source';

  const buildTotalResistance = (items: Array<{ value: number }>): number => {
    return circuitType === 'seri'
      ? items.reduce((acc, item) => acc + item.value, 0)
      : 1 / items.reduce((acc, item) => acc + 1 / item.value, 0);
  };

  const buildBreakdown = (solvedVoltage: number, solvedCurrent: number, solvedResistors: ResistorValue[]): ResistorAnalysis[] => {
    return solvedResistors.map((item) => {
      if (circuitType === 'seri') {
        const voltageDrop = solvedCurrent * item.value;
        return {
          ...item,
          current: solvedCurrent,
          voltageDrop,
          power: solvedCurrent * voltageDrop,
        };
      }

      const branchCurrent = solvedVoltage / item.value;
      return {
        ...item,
        current: branchCurrent,
        voltageDrop: solvedVoltage,
        power: branchCurrent * solvedVoltage,
      };
    });
  };

  function buildUnknownValueAnalysis(): CircuitAnalysis {
    const unknownCount = Number(isVoltageUnknown) + Number(isCurrentUnknown) + Number(unknownResistorId !== null);
    if (unknownCount !== 1) {
      return buildInvalidResult('Mode tanda tanya hanya bisa untuk satu nilai tidak diketahui dalam satu perhitungan.');
    }

    const knownResistors = resistors.filter((item) => item.id !== unknownResistorId);
    const knownSeries = knownResistors.reduce((acc, item) => acc + item.value, 0);
    const knownParallelInverse = knownResistors.reduce((acc, item) => acc + 1 / item.value, 0);
    const knownTotalResistance =
      circuitType === 'seri' ? resistors.reduce((acc, item) => acc + item.value, 0) : buildParallelTotalResistance(resistors);

    if (isVoltageUnknown) {
      if (knownCurrent <= 0) {
        return buildInvalidResult('Untuk mencari tegangan (V = ?), nilai arus harus lebih besar dari 0 A.');
      }

      const solvedVoltage = knownCurrent * knownTotalResistance;
      const resistorBreakdown: ResistorAnalysis[] = resistors.map((item) => {
        if (circuitType === 'seri') {
          const vDrop = knownCurrent * item.value;
          return { ...item, current: knownCurrent, voltageDrop: vDrop, power: knownCurrent * vDrop };
        }

        const branchCurrent = solvedVoltage / item.value;
        return { ...item, current: branchCurrent, voltageDrop: solvedVoltage, power: solvedVoltage * branchCurrent };
      });

      const solutionLines =
        circuitType === 'seri'
          ? [
              '1) Hitung R_total',
              `-> R_total = ${resistors.map((item) => formatNumber(item.value)).join(' + ')} = ${formatNumber(knownTotalResistance)} ohm`,
              '',
              '2) Karena V ditanya, gunakan hukum Ohm',
              '-> V = I x R_total',
              `-> V = ${formatNumber(knownCurrent)} x ${formatNumber(knownTotalResistance)}`,
              `-> V = ${formatNumber(solvedVoltage)} V`,
            ]
          : [
              '1) Hitung R_total paralel',
              `-> 1/R_total = ${resistors.map((item) => `1/${formatNumber(item.value)}`).join(' + ')}`,
              `-> R_total = ${formatNumber(knownTotalResistance)} ohm`,
              '',
              '2) Gunakan hukum Ohm untuk V = ?',
              '-> V = I x R_total',
              `-> V = ${formatNumber(knownCurrent)} x ${formatNumber(knownTotalResistance)}`,
              `-> V = ${formatNumber(solvedVoltage)} V`,
            ];

      return {
        isValid: true,
        hasSource: true,
        totalResistance: knownTotalResistance,
        totalCurrent: knownCurrent,
        totalPower: solvedVoltage * knownCurrent,
        resistorBreakdown,
        knownLines: [
          `- Jenis rangkaian: ${circuitType === 'seri' ? 'Seri' : 'Paralel'}`,
          '- V_sumber = ?',
          `- I_total = ${formatNumber(knownCurrent)} A`,
          ...resistors.map((item) => `- ${item.label} = ${formatNumber(item.value)} ohm`),
        ],
        askLines: ['- Tentukan V_sumber', '- Tampilkan langkah detail', '- Tampilkan besaran tiap resistor'],
        solutionLines,
        verificationLines:
          circuitType === 'seri'
            ? [
                'Cek KVL:',
                `-> jumlah V_drop = ${formatNumber(resistorBreakdown.reduce((acc, item) => acc + (item.voltageDrop ?? 0), 0))} V`,
                `-> sama dengan V_sumber = ${formatNumber(solvedVoltage)} V`,
              ]
            : [
                'Cek KCL:',
                `-> jumlah I_cabang = ${formatNumber(resistorBreakdown.reduce((acc, item) => acc + (item.current ?? 0), 0))} A`,
                `-> sama dengan I_total = ${formatNumber(knownCurrent)} A`,
              ],
        multipleChoice: buildMultipleChoice(circuitType, solvedVoltage, true, resistors, knownTotalResistance),
      };
    }

    if (isCurrentUnknown) {
      if (sourceVoltage <= 0) {
        return buildInvalidResult('Untuk mencari arus (I = ?), nilai tegangan harus lebih besar dari 0 V.');
      }

      const solvedCurrent = sourceVoltage / knownTotalResistance;
      const resistorBreakdown: ResistorAnalysis[] = resistors.map((item) => {
        if (circuitType === 'seri') {
          const vDrop = solvedCurrent * item.value;
          return { ...item, current: solvedCurrent, voltageDrop: vDrop, power: solvedCurrent * vDrop };
        }

        const branchCurrent = sourceVoltage / item.value;
        return { ...item, current: branchCurrent, voltageDrop: sourceVoltage, power: sourceVoltage * branchCurrent };
      });

      const solutionLines =
        circuitType === 'seri'
          ? [
              '1) Hitung R_total',
              `-> R_total = ${resistors.map((item) => formatNumber(item.value)).join(' + ')} = ${formatNumber(knownTotalResistance)} ohm`,
              '',
              '2) Karena I ditanya, gunakan hukum Ohm',
              '-> I = V / R_total',
              `-> I = ${formatNumber(sourceVoltage)} / ${formatNumber(knownTotalResistance)}`,
              `-> I = ${formatNumber(solvedCurrent)} A`,
            ]
          : [
              '1) Hitung R_total paralel',
              `-> 1/R_total = ${resistors.map((item) => `1/${formatNumber(item.value)}`).join(' + ')}`,
              `-> R_total = ${formatNumber(knownTotalResistance)} ohm`,
              '',
              '2) Gunakan hukum Ohm untuk I = ?',
              '-> I = V / R_total',
              `-> I = ${formatNumber(sourceVoltage)} / ${formatNumber(knownTotalResistance)}`,
              `-> I = ${formatNumber(solvedCurrent)} A`,
            ];

      return {
        isValid: true,
        hasSource: true,
        totalResistance: knownTotalResistance,
        totalCurrent: solvedCurrent,
        totalPower: sourceVoltage * solvedCurrent,
        resistorBreakdown,
        knownLines: [
          `- Jenis rangkaian: ${circuitType === 'seri' ? 'Seri' : 'Paralel'}`,
          `- V_sumber = ${formatNumber(sourceVoltage)} V`,
          '- I_total = ?',
          ...resistors.map((item) => `- ${item.label} = ${formatNumber(item.value)} ohm`),
        ],
        askLines: ['- Tentukan I_total', '- Tampilkan langkah detail', '- Tampilkan besaran tiap resistor'],
        solutionLines,
        verificationLines:
          circuitType === 'seri'
            ? [
                'Cek KVL:',
                `-> jumlah V_drop = ${formatNumber(resistorBreakdown.reduce((acc, item) => acc + (item.voltageDrop ?? 0), 0))} V`,
                `-> sama dengan V_sumber = ${formatNumber(sourceVoltage)} V`,
              ]
            : [
                'Cek KCL:',
                `-> jumlah I_cabang = ${formatNumber(resistorBreakdown.reduce((acc, item) => acc + (item.current ?? 0), 0))} A`,
                `-> sama dengan I_total = ${formatNumber(solvedCurrent)} A`,
              ],
        multipleChoice: buildMultipleChoice(circuitType, sourceVoltage, true, resistors, knownTotalResistance),
      };
    }

    if (unknownResistorId === null) {
      return buildInvalidResult('Resistor yang ditandai ? tidak ditemukan.');
    }

    if (sourceVoltage <= 0 || knownCurrent <= 0) {
      return buildInvalidResult('Untuk mencari resistor (R = ?), isi V dan I dengan nilai lebih besar dari 0.');
    }

    const targetResistor = resistors.find((item) => item.id === unknownResistorId);
    if (!targetResistor) {
      return buildInvalidResult('Resistor yang ditandai ? tidak ditemukan.');
    }

    const totalFromOhm = sourceVoltage / knownCurrent;
    let solvedUnknownResistance = 0;

    if (circuitType === 'seri') {
      solvedUnknownResistance = totalFromOhm - knownSeries;
      if (solvedUnknownResistance <= 0) {
        return buildInvalidResult('Data tidak konsisten: hasil R_tanya <= 0 ohm. Periksa nilai V, I, dan resistor diketahui.');
      }
    } else {
      const unknownInverse = 1 / totalFromOhm - knownParallelInverse;
      if (unknownInverse <= 0) {
        return buildInvalidResult('Data tidak konsisten untuk rangkaian paralel (penyebut <= 0).');
      }
      solvedUnknownResistance = 1 / unknownInverse;
    }

    const solvedResistors = resistors.map((item) =>
      item.id === unknownResistorId ? { ...item, value: solvedUnknownResistance } : item,
    );

    const solvedBreakdown: ResistorAnalysis[] = solvedResistors.map((item) => {
      if (circuitType === 'seri') {
        const vDrop = knownCurrent * item.value;
        return { ...item, current: knownCurrent, voltageDrop: vDrop, power: knownCurrent * vDrop };
      }

      const branchCurrent = sourceVoltage / item.value;
      return { ...item, current: branchCurrent, voltageDrop: sourceVoltage, power: sourceVoltage * branchCurrent };
    });

    const solutionLines =
      circuitType === 'seri'
        ? [
            '1) Hitung hambatan total dari data sumber',
            '-> R_total = V / I',
            `-> R_total = ${formatNumber(sourceVoltage)} / ${formatNumber(knownCurrent)} = ${formatNumber(totalFromOhm)} ohm`,
            '',
            `2) Karena ${targetResistor.label} = ?, gunakan seri: R_total = R_diketahui + ${targetResistor.label}`,
            `-> R_diketahui = ${knownResistors.map((item) => formatNumber(item.value)).join(' + ')} = ${formatNumber(knownSeries)} ohm`,
            `-> ${targetResistor.label} = R_total - R_diketahui`,
            `-> ${targetResistor.label} = ${formatNumber(totalFromOhm)} - ${formatNumber(knownSeries)}`,
            `-> ${targetResistor.label} = ${formatNumber(solvedUnknownResistance)} ohm`,
          ]
        : [
            '1) Hitung hambatan total dari data sumber',
            '-> R_total = V / I',
            `-> R_total = ${formatNumber(sourceVoltage)} / ${formatNumber(knownCurrent)} = ${formatNumber(totalFromOhm)} ohm`,
            '',
            `2) Karena ${targetResistor.label} = ?, gunakan paralel`,
            `-> 1/R_total = 1/${targetResistor.label} + jumlah(1/R_diketahui)`,
            `-> jumlah(1/R_diketahui) = ${formatNumber(knownParallelInverse, 6)}`,
            `-> 1/${targetResistor.label} = 1/${formatNumber(totalFromOhm)} - ${formatNumber(knownParallelInverse, 6)}`,
            `-> 1/${targetResistor.label} = ${formatNumber(1 / totalFromOhm, 6)} - ${formatNumber(knownParallelInverse, 6)}`,
            `-> 1/${targetResistor.label} = ${formatNumber(1 / solvedUnknownResistance, 6)}`,
            `-> ${targetResistor.label} = ${formatNumber(solvedUnknownResistance)} ohm`,
          ];

    return {
      isValid: true,
      hasSource: true,
      totalResistance: totalFromOhm,
      totalCurrent: knownCurrent,
      totalPower: sourceVoltage * knownCurrent,
      resistorBreakdown: solvedBreakdown,
      knownLines: [
        `- Jenis rangkaian: ${circuitType === 'seri' ? 'Seri' : 'Paralel'}`,
        `- V_sumber = ${formatNumber(sourceVoltage)} V`,
        `- I_total = ${formatNumber(knownCurrent)} A`,
        ...resistors.map((item) =>
          item.id === unknownResistorId ? `- ${item.label} = ?` : `- ${item.label} = ${formatNumber(item.value)} ohm`,
        ),
      ],
      askLines: [`- Tentukan nilai ${targetResistor.label}`, '- Tampilkan langkah detail', '- Verifikasi hasil'],
      solutionLines,
      verificationLines:
        circuitType === 'seri'
          ? [
              'Cek KVL:',
              `-> jumlah V_drop = ${formatNumber(solvedBreakdown.reduce((acc, item) => acc + (item.voltageDrop ?? 0), 0))} V`,
              `-> sama dengan V_sumber = ${formatNumber(sourceVoltage)} V`,
            ]
          : [
              'Cek KCL:',
              `-> jumlah I_cabang = ${formatNumber(solvedBreakdown.reduce((acc, item) => acc + (item.current ?? 0), 0))} A`,
              `-> sama dengan I_total = ${formatNumber(knownCurrent)} A`,
            ],
      multipleChoice: buildMultipleChoice(circuitType, sourceVoltage, true, solvedResistors, totalFromOhm),
    };
  }

  function buildAdvancedUnknownAnalysis(): CircuitAnalysis {
    if (totalUnknownCount < 1) {
      return buildInvalidResult('Aktifkan minimal satu tanda tanya (?) untuk menggunakan mode lanjutan.');
    }

    if (totalUnknownCount > 3) {
      return buildInvalidResult('Mode lanjutan saat ini mendukung maksimal 3 variabel tidak diketahui sekaligus.');
    }

    const unknownKeys: string[] = [
      ...(isVoltageUnknown ? ['V'] : []),
      ...(isCurrentUnknown ? ['I'] : []),
      ...unknownResistorIds.map((id) => `R${id}`),
    ];

    const fixedResistors = new Map<number, number>(resistors.map((item) => [item.id, item.value]));
    const getResistorValue = (id: number, vars: Record<string, number>): number => {
      const key = `R${id}`;
      if (Object.prototype.hasOwnProperty.call(vars, key)) {
        return vars[key];
      }
      return fixedResistors.get(id) ?? 0;
    };

    const calcTotalResistanceFromVars = (vars: Record<string, number>): number => {
      if (circuitType === 'seri') {
        return resistors.reduce((acc, item) => acc + getResistorValue(item.id, vars), 0);
      }

      const sumInverse = resistors.reduce((acc, item) => acc + 1 / getResistorValue(item.id, vars), 0);
      return 1 / sumInverse;
    };

    const equations: Array<{ label: string; fn: (vars: Record<string, number>) => number }> = [];
    equations.push({
      label: 'Ohm total: V - I x R_total = 0',
      fn: (vars) => {
        const V = isVoltageUnknown ? vars.V : sourceVoltage;
        const I = isCurrentUnknown ? vars.I : knownCurrent;
        const RTotal = calcTotalResistanceFromVars(vars);
        return V - I * RTotal;
      },
    });

    if (useKnownTotalPower) {
      equations.push({
        label: 'Daya total: V x I - P_total = 0',
        fn: (vars) => {
          const V = isVoltageUnknown ? vars.V : sourceVoltage;
          const I = isCurrentUnknown ? vars.I : knownCurrent;
          return V * I - knownTotalPower;
        },
      });
    }

    if (useKnownBranchVoltage) {
      equations.push({
        label: `Tegangan cabang ${knownBranchVoltageResistorId}: persamaan V_cabang`,
        fn: (vars) => {
          if (circuitType === 'seri') {
            const I = isCurrentUnknown ? vars.I : knownCurrent;
            const RBranch = getResistorValue(knownBranchVoltageResistorId, vars);
            return I * RBranch - knownBranchVoltage;
          }

          const V = isVoltageUnknown ? vars.V : sourceVoltage;
          return V - knownBranchVoltage;
        },
      });
    }

    if (useKnownBranchCurrent) {
      equations.push({
        label: `Arus cabang ${knownBranchCurrentResistorId}: persamaan I_cabang`,
        fn: (vars) => {
          if (circuitType === 'seri') {
            const I = isCurrentUnknown ? vars.I : knownCurrent;
            return I - knownBranchCurrent;
          }

          const V = isVoltageUnknown ? vars.V : sourceVoltage;
          const RBranch = getResistorValue(knownBranchCurrentResistorId, vars);
          return V / RBranch - knownBranchCurrent;
        },
      });
    }

    if (equations.length < totalUnknownCount) {
      return buildInvalidResult(
        `Persamaan belum cukup. Unknown = ${totalUnknownCount}, tetapi persamaan aktif hanya ${equations.length}. Aktifkan data tambahan (P_total, V_cabang, atau I_cabang).`,
      );
    }

    const activeEquations = equations.slice(0, totalUnknownCount);
    const vars: Record<string, number> = {};
    unknownKeys.forEach((key) => {
      if (key === 'V') {
        vars[key] = sourceVoltage > 0 ? sourceVoltage : 12;
        return;
      }

      if (key === 'I') {
        vars[key] = knownCurrent > 0 ? knownCurrent : 1;
        return;
      }

      vars[key] = 1;
    });

    const solveLinearSystem = (matrix: number[][], vector: number[]): number[] | null => {
      const n = vector.length;
      const augmented = matrix.map((row, rowIndex) => [...row, vector[rowIndex]]);

      for (let pivotIndex = 0; pivotIndex < n; pivotIndex += 1) {
        let pivotRow = pivotIndex;
        let pivotValue = Math.abs(augmented[pivotIndex][pivotIndex]);

        for (let rowIndex = pivotIndex + 1; rowIndex < n; rowIndex += 1) {
          const candidate = Math.abs(augmented[rowIndex][pivotIndex]);
          if (candidate > pivotValue) {
            pivotValue = candidate;
            pivotRow = rowIndex;
          }
        }

        if (pivotValue < 1e-12) {
          return null;
        }

        if (pivotRow !== pivotIndex) {
          const tmp = augmented[pivotIndex];
          augmented[pivotIndex] = augmented[pivotRow];
          augmented[pivotRow] = tmp;
        }

        const pivot = augmented[pivotIndex][pivotIndex];
        for (let colIndex = pivotIndex; colIndex <= n; colIndex += 1) {
          augmented[pivotIndex][colIndex] /= pivot;
        }

        for (let rowIndex = 0; rowIndex < n; rowIndex += 1) {
          if (rowIndex === pivotIndex) {
            continue;
          }

          const factor = augmented[rowIndex][pivotIndex];
          for (let colIndex = pivotIndex; colIndex <= n; colIndex += 1) {
            augmented[rowIndex][colIndex] -= factor * augmented[pivotIndex][colIndex];
          }
        }
      }

      return augmented.map((row) => row[n]);
    };

    const residualNorm = (values: number[]) => Math.sqrt(values.reduce((acc, value) => acc + value * value, 0));
    const size = totalUnknownCount;
    let converged = false;

    for (let iteration = 0; iteration < 80; iteration += 1) {
      const fValues = activeEquations.map((item) => item.fn(vars));
      if (!fValues.every((value) => Number.isFinite(value))) {
        return buildInvalidResult('Sistem menghasilkan nilai tidak terdefinisi. Ubah data tambahan yang diberikan.');
      }

      if (residualNorm(fValues) < 1e-7) {
        converged = true;
        break;
      }

      const h = 1e-5;
      const jacobian: number[][] = Array.from({ length: size }, () => Array(size).fill(0));

      for (let colIndex = 0; colIndex < size; colIndex += 1) {
        const key = unknownKeys[colIndex];
        const base = vars[key];

        vars[key] = base + h;
        const plus = activeEquations.map((item) => item.fn(vars));
        vars[key] = base - h;
        const minus = activeEquations.map((item) => item.fn(vars));
        vars[key] = base;

        for (let rowIndex = 0; rowIndex < size; rowIndex += 1) {
          jacobian[rowIndex][colIndex] = (plus[rowIndex] - minus[rowIndex]) / (2 * h);
        }
      }

      const delta = solveLinearSystem(
        jacobian,
        fValues.map((value) => -value),
      );

      if (!delta) {
        return buildInvalidResult('Sistem persamaan tidak independen. Ganti kombinasi data tambahannya.');
      }

      let damping = 1;
      let accepted = false;
      const baseResidual = residualNorm(fValues);
      const originalValues = unknownKeys.map((key) => vars[key]);

      // Backtracking sederhana agar iterasi tetap stabil saat multi variabel.
      for (let attempt = 0; attempt < 8; attempt += 1) {
        let invalidCandidate = false;
        for (let index = 0; index < size; index += 1) {
          const key = unknownKeys[index];
          vars[key] = originalValues[index] + damping * delta[index];
          if (!Number.isFinite(vars[key])) {
            invalidCandidate = true;
            break;
          }
        }

        if (!invalidCandidate) {
          const nextResidual = residualNorm(activeEquations.map((item) => item.fn(vars)));
          if (Number.isFinite(nextResidual) && nextResidual < baseResidual) {
            accepted = true;
            break;
          }
        }

        damping *= 0.5;
      }

      if (!accepted) {
        for (let index = 0; index < size; index += 1) {
          const key = unknownKeys[index];
          vars[key] = originalValues[index] + delta[index];
        }
      }
    }

    if (!converged) {
      return buildInvalidResult('Solver belum konvergen. Ubah tebakan atau lengkapi data soal dengan persamaan tambahan.');
    }

    const solvedVoltage = isVoltageUnknown ? vars.V : sourceVoltage;
    const solvedCurrent = isCurrentUnknown ? vars.I : knownCurrent;
    const solvedResistors = resistors.map((item) => {
      const key = `R${item.id}`;
      return unknownResistorIds.includes(item.id) ? { ...item, value: vars[key] } : item;
    });

    if (solvedVoltage <= 0 || solvedCurrent <= 0 || solvedResistors.some((item) => item.value <= 0)) {
      return buildInvalidResult('Hasil perhitungan tidak fisik (ada nilai <= 0). Periksa konsistensi data soal.');
    }

    const solvedTotalResistance = buildTotalResistance(solvedResistors);
    const resistorBreakdown = buildBreakdown(solvedVoltage, solvedCurrent, solvedResistors);

    const askedLabels = unknownKeys.map((key) => (key === 'V' ? 'V_sumber' : key === 'I' ? 'I_total' : key));
    const knownLines = [
      `- Jenis rangkaian: ${circuitType === 'seri' ? 'Seri' : 'Paralel'}`,
      `- V_sumber = ${isVoltageUnknown ? '?' : `${formatNumber(sourceVoltage)} V`}`,
      `- I_total = ${isCurrentUnknown ? '?' : `${formatNumber(knownCurrent)} A`}`,
      ...resistors.map((item) =>
        unknownResistorIds.includes(item.id) ? `- ${item.label} = ?` : `- ${item.label} = ${formatNumber(item.value)} ohm`,
      ),
      ...(useKnownTotalPower ? [`- P_total diketahui = ${formatNumber(knownTotalPower)} W`] : []),
      ...(useKnownBranchVoltage
        ? [`- V pada ${resistors.find((item) => item.id === knownBranchVoltageResistorId)?.label ?? `R${knownBranchVoltageResistorId}`} = ${formatNumber(knownBranchVoltage)} V`]
        : []),
      ...(useKnownBranchCurrent
        ? [`- I pada ${resistors.find((item) => item.id === knownBranchCurrentResistorId)?.label ?? `R${knownBranchCurrentResistorId}`} = ${formatNumber(knownBranchCurrent)} A`]
        : []),
    ];

    const askLines = [`- Tentukan ${askedLabels.join(' dan ')}`, '- Tunjukkan langkah substitusi persamaan', '- Verifikasi hasil dengan hukum Kirchhoff'];
    const solutionLines = [
      '1) Bentuk sistem persamaan dari data soal',
      ...activeEquations.map((item, index) => `-> Persamaan ${index + 1}: ${item.label}`),
      '',
      '2) Selesaikan sistem persamaan numerik (Newton-Raphson multivariabel)',
      ...unknownKeys.map((key) => `-> ${key} = ${formatNumber(vars[key])}`),
      '',
      '3) Turunkan besaran total rangkaian',
      `-> R_total = ${formatNumber(solvedTotalResistance)} ohm`,
      `-> I_total = ${formatNumber(solvedCurrent)} A`,
      `-> V_sumber = ${formatNumber(solvedVoltage)} V`,
      `-> P_total = V x I = ${formatNumber(solvedVoltage * solvedCurrent)} W`,
    ];

    const sumVoltageSeries = resistorBreakdown.reduce((acc, item) => acc + (item.voltageDrop ?? 0), 0);
    const sumCurrentParallel = resistorBreakdown.reduce((acc, item) => acc + (item.current ?? 0), 0);
    const verificationLines =
      circuitType === 'seri'
        ? [
            'Cek KVL:',
            `-> Jumlah V_drop = ${formatNumber(sumVoltageSeries)} V`,
            `-> V_sumber = ${formatNumber(solvedVoltage)} V`,
            `-> Selisih = ${formatNumber(Math.abs(sumVoltageSeries - solvedVoltage), 8)} V`,
          ]
        : [
            'Cek KCL:',
            `-> Jumlah I_cabang = ${formatNumber(sumCurrentParallel)} A`,
            `-> I_total = ${formatNumber(solvedCurrent)} A`,
            `-> Selisih = ${formatNumber(Math.abs(sumCurrentParallel - solvedCurrent), 8)} A`,
          ];

    return {
      isValid: true,
      hasSource: true,
      totalResistance: solvedTotalResistance,
      totalCurrent: solvedCurrent,
      totalPower: solvedVoltage * solvedCurrent,
      resistorBreakdown,
      knownLines,
      askLines,
      solutionLines,
      verificationLines,
      multipleChoice: buildMultipleChoice(circuitType, solvedVoltage, true, solvedResistors, solvedTotalResistance),
    };
  }

  function buildFindValueAnalysis(): CircuitAnalysis {
    if (solveTarget === 'tegangan' && knownCurrent <= 0) {
      return buildInvalidResult('Untuk mencari tegangan, masukkan nilai arus (I) yang lebih besar dari 0 A.');
    }

    if (solveTarget === 'arus' && sourceVoltage <= 0) {
      return buildInvalidResult('Untuk mencari arus, masukkan nilai tegangan (V) yang lebih besar dari 0 V.');
    }

    if (solveTarget === 'resistor' && (sourceVoltage <= 0 || knownCurrent <= 0)) {
      return buildInvalidResult('Untuk mencari resistor, isi tegangan (V) dan arus (I) lebih besar dari 0.');
    }

    const solvedVoltage = solveTarget === 'tegangan' ? knownCurrent * totalResistance : sourceVoltage;
    const solvedCurrent = solveTarget === 'arus' ? sourceVoltage / totalResistance : knownCurrent;
    const solvedResistanceFromOhm = solveTarget === 'resistor' ? sourceVoltage / knownCurrent : totalResistance;
    const totalPower = solvedVoltage * solvedCurrent;

    const knownLines = [
      `- Jenis rangkaian: ${circuitType === 'seri' ? 'Seri' : 'Paralel'}`,
      ...resistors.map((item) => `- ${item.label} = ${formatNumber(item.value)} ohm`),
      ...(solveTarget === 'tegangan' ? [`- I_total diketahui = ${formatNumber(knownCurrent)} A`] : []),
      ...(solveTarget === 'arus' ? [`- V_sumber diketahui = ${formatNumber(sourceVoltage)} V`] : []),
      ...(solveTarget === 'resistor'
        ? [
            `- V_sumber diketahui = ${formatNumber(sourceVoltage)} V`,
            `- I_total diketahui = ${formatNumber(knownCurrent)} A`,
          ]
        : []),
    ];

    const askLines = [
      `- Tentukan nilai ${solveTarget === 'tegangan' ? 'tegangan sumber (V)' : solveTarget === 'arus' ? 'arus total (I)' : 'hambatan total (R_total)'}`,
      '- Tunjukkan langkah hitung detail',
      '- Tampilkan besaran turunan komponen',
    ];

    const solutionLines =
      solveTarget === 'tegangan'
        ? [
            '1) Hitung R_total dari susunan resistor',
            circuitType === 'seri'
              ? `-> R_total = ${resistors.map((item) => formatNumber(item.value)).join(' + ')} = ${formatNumber(totalResistance)} ohm`
              : `-> 1/R_total = ${resistors.map((item) => `1/${formatNumber(item.value)}`).join(' + ')} sehingga R_total = ${formatNumber(totalResistance)} ohm`,
            '',
            '2) Gunakan hukum Ohm untuk mencari tegangan',
            '-> V = I x R_total',
            `-> V = ${formatNumber(knownCurrent)} x ${formatNumber(totalResistance)}`,
            `-> V = ${formatNumber(solvedVoltage)} V`,
          ]
        : solveTarget === 'arus'
          ? [
              '1) Hitung R_total dari susunan resistor',
              circuitType === 'seri'
                ? `-> R_total = ${resistors.map((item) => formatNumber(item.value)).join(' + ')} = ${formatNumber(totalResistance)} ohm`
                : `-> 1/R_total = ${resistors.map((item) => `1/${formatNumber(item.value)}`).join(' + ')} sehingga R_total = ${formatNumber(totalResistance)} ohm`,
              '',
              '2) Gunakan hukum Ohm untuk mencari arus',
              '-> I = V / R_total',
              `-> I = ${formatNumber(sourceVoltage)} / ${formatNumber(totalResistance)}`,
              `-> I = ${formatNumber(solvedCurrent)} A`,
            ]
          : [
              '1) Cari hambatan total dari data soal',
              '-> R_total = V / I',
              `-> R_total = ${formatNumber(sourceVoltage)} / ${formatNumber(knownCurrent)}`,
              `-> R_total = ${formatNumber(solvedResistanceFromOhm)} ohm`,
              '',
              '2) Cek terhadap susunan resistor yang diinput',
              circuitType === 'seri'
                ? `-> R_susunan = ${resistors.map((item) => formatNumber(item.value)).join(' + ')} = ${formatNumber(totalResistance)} ohm`
                : `-> R_susunan (paralel) = ${formatNumber(totalResistance)} ohm`,
              `-> Selisih = ${formatNumber(Math.abs(solvedResistanceFromOhm - totalResistance), 6)} ohm`,
            ];

    const effectiveResistance = solveTarget === 'resistor' ? solvedResistanceFromOhm : totalResistance;
    const effectiveCurrent = solveTarget === 'arus' ? solvedCurrent : knownCurrent;
    const effectiveVoltage = solveTarget === 'tegangan' ? solvedVoltage : sourceVoltage;

    const resistorBreakdown: ResistorAnalysis[] = resistors.map((item) => {
      if (circuitType === 'seri') {
        const current = effectiveCurrent;
        const voltageDrop = current * item.value;
        return {
          ...item,
          current,
          voltageDrop,
          power: current * voltageDrop,
        };
      }

      const voltageDrop = effectiveVoltage;
      const current = voltageDrop / item.value;
      return {
        ...item,
        current,
        voltageDrop,
        power: current * voltageDrop,
      };
    });

    const sumVoltageSeries = resistorBreakdown.reduce((acc, item) => acc + (item.voltageDrop ?? 0), 0);
    const sumCurrentParallel = resistorBreakdown.reduce((acc, item) => acc + (item.current ?? 0), 0);
    const verificationLines =
      circuitType === 'seri'
        ? [
            'Cek KVL (seri):',
            `-> jumlah V_drop = ${resistorBreakdown.map((item) => formatNumber(item.voltageDrop ?? 0)).join(' + ')}`,
            `-> jumlah V_drop = ${formatNumber(sumVoltageSeries)} V`,
            `-> dibanding V_sumber = ${formatNumber(effectiveVoltage)} V`,
          ]
        : [
            'Cek KCL (paralel):',
            `-> jumlah I_cabang = ${resistorBreakdown.map((item) => formatNumber(item.current ?? 0)).join(' + ')}`,
            `-> jumlah I_cabang = ${formatNumber(sumCurrentParallel)} A`,
            `-> dibanding I_total = ${formatNumber(effectiveCurrent)} A`,
          ];

    return {
      isValid: true,
      hasSource: true,
      totalResistance: effectiveResistance,
      totalCurrent: effectiveCurrent,
      totalPower,
      resistorBreakdown,
      knownLines,
      askLines,
      solutionLines,
      verificationLines,
      multipleChoice: buildMultipleChoice(circuitType, effectiveVoltage, true, resistors, effectiveResistance),
    };
  }

  if (resistors.length < 2) {
    return buildInvalidResult('Tambahkan minimal dua resistor agar analisis bermakna.');
  }

  const hasInvalidResistor = resistors.some((item) => !unknownResistorIds.includes(item.id) && item.value <= 0);
  if (hasInvalidResistor) {
    return buildInvalidResult('Semua nilai resistor harus lebih besar dari 0 ohm.');
  }

  if (advancedUnknownMode && totalUnknownCount > 0) {
    return buildAdvancedUnknownAnalysis();
  }

  if (isVoltageUnknown || isCurrentUnknown || unknownResistorIds.length > 0) {
    return buildUnknownValueAnalysis();
  }

  const totalResistance =
    circuitType === 'seri'
      ? resistors.reduce((acc, item) => acc + item.value, 0)
      : buildParallelTotalResistance(resistors);

  if (questionMode === 'cari-nilai') {
    return buildFindValueAnalysis();
  }

  if (hasSource && sourceVoltage <= 0) {
    return buildInvalidResult('Tegangan sumber harus lebih besar dari 0 V.');
  }

  const knownLines = [
    `- Jenis rangkaian: ${circuitType === 'seri' ? 'Seri' : 'Paralel'}`,
    hasSource ? `- V_sumber = ${formatNumber(sourceVoltage)} V` : '- Tidak ada sumber tegangan pada soal',
    ...resistors.map((item) => `- ${item.label} = ${formatNumber(item.value)} ohm`),
  ];

  const askLines = hasSource
    ? [
        '- Tentukan R_total',
        '- Tentukan I_total',
        '- Tentukan V dan I tiap resistor',
        '- Verifikasi dengan hukum Kirchhoff',
      ]
    : [
        '- Tentukan R_total',
        '- Turunkan bentuk rumus I_total (simbolik)',
        '- Turunkan bentuk rumus V/I tiap resistor (simbolik)',
        '- Jelaskan apa yang belum bisa dihitung tanpa sumber',
      ];

  if (circuitType === 'seri') {
    const totalCurrent = hasSource ? sourceVoltage / totalResistance : null;
    const totalPower = hasSource && totalCurrent !== null ? sourceVoltage * totalCurrent : null;

    const resistorBreakdown: ResistorAnalysis[] = resistors.map((item) => {
      const voltageDrop = totalCurrent !== null ? totalCurrent * item.value : null;
      const power = totalCurrent !== null ? totalCurrent * totalCurrent * item.value : null;
      return {
        ...item,
        current: totalCurrent,
        voltageDrop,
        power,
      };
    });

    const totalVoltageDrop = resistorBreakdown.reduce((acc, item) => acc + (item.voltageDrop ?? 0), 0);

    const solutionLines = hasSource
      ? [
          '1) Hitung hambatan pengganti (R_total)',
          `-> R_total = ${resistors.map((item) => item.label).join(' + ')}`,
          `-> R_total = ${resistors.map((item) => formatNumber(item.value)).join(' + ')}`,
          `-> R_total = ${formatNumber(totalResistance)} ohm`,
          '',
          '2) Hitung arus total (I_total) menggunakan hukum Ohm',
          '-> I_total = V_sumber / R_total',
          `-> I_total = ${formatNumber(sourceVoltage)} / ${formatNumber(totalResistance)}`,
          `-> I_total = ${formatNumber(totalCurrent ?? 0)} A`,
          '',
          '3) Hitung tegangan tiap resistor (Vn = I_total x Rn)',
          ...resistorBreakdown.flatMap((item) => [
            `-> V_${item.label} = I_total x ${item.label}`,
            `-> V_${item.label} = ${formatNumber(totalCurrent ?? 0)} x ${formatNumber(item.value)}`,
            `-> V_${item.label} = ${formatNumber(item.voltageDrop ?? 0)} V`,
          ]),
          '',
          '4) Hitung daya total',
          '-> P_total = V_sumber x I_total',
          `-> P_total = ${formatNumber(sourceVoltage)} x ${formatNumber(totalCurrent ?? 0)}`,
          `-> P_total = ${formatNumber(totalPower ?? 0)} W`,
        ]
      : [
          '1) Hitung hambatan pengganti (R_total)',
          `-> R_total = ${resistors.map((item) => item.label).join(' + ')}`,
          `-> R_total = ${resistors.map((item) => formatNumber(item.value)).join(' + ')}`,
          `-> R_total = ${formatNumber(totalResistance)} ohm`,
          '',
          '2) Karena tidak ada V_sumber numerik, arus hanya bisa ditulis simbolik',
          '-> I_total = V_sumber / R_total',
          `-> I_total = V_sumber / ${formatNumber(totalResistance)}`,
          '',
          '3) Tegangan tiap resistor juga simbolik',
          ...resistors.flatMap((item) => [
            `-> V_${item.label} = I_total x ${item.label}`,
            `-> V_${item.label} = I_total x ${formatNumber(item.value)}`,
          ]),
          '',
          '4) Daya total menunggu nilai sumber',
          '-> P_total = V_sumber x I_total (belum bisa dinilai numerik)',
        ];

    const verificationLines = hasSource
      ? [
          'Cek KVL (Kirchhoff Tegangan):',
          `-> Jumlah V_drop = ${resistorBreakdown.map((item) => formatNumber(item.voltageDrop ?? 0)).join(' + ')}`,
          `-> Jumlah V_drop = ${formatNumber(totalVoltageDrop)} V`,
          `-> ${formatNumber(totalVoltageDrop)} V ${Math.abs(totalVoltageDrop - sourceVoltage) < 1e-9 ? '=' : '~='} ${formatNumber(sourceVoltage)} V (sesuai)`,
        ]
      : [
          'Cek KVL (Kirchhoff Tegangan):',
          '-> Struktur persamaan tetap: V_sumber = jumlah V_drop semua resistor.',
          '-> Tanpa nilai V_sumber, verifikasi numerik belum bisa dilakukan.',
        ];

    return {
      isValid: true,
      hasSource,
      totalResistance,
      totalCurrent,
      totalPower,
      resistorBreakdown,
      knownLines,
      askLines,
      solutionLines,
      verificationLines,
      multipleChoice: buildMultipleChoice(circuitType, sourceVoltage, hasSource, resistors, totalResistance),
    };
  }

  const inverseTerms = resistors.map((item) => 1 / item.value);
  const sumInverse = inverseTerms.reduce((acc, term) => acc + term, 0);
  const totalCurrent = hasSource ? sourceVoltage / totalResistance : null;
  const totalPower = hasSource && totalCurrent !== null ? sourceVoltage * totalCurrent : null;

  const resistorBreakdown: ResistorAnalysis[] = resistors.map((item) => {
    const current = hasSource ? sourceVoltage / item.value : null;
    const power = hasSource && current !== null ? sourceVoltage * current : null;
    return {
      ...item,
      current,
      voltageDrop: hasSource ? sourceVoltage : null,
      power,
    };
  });

  const sumBranchCurrent = resistorBreakdown.reduce((acc, item) => acc + (item.current ?? 0), 0);
  const solutionLines = hasSource
    ? [
        '1) Hitung hambatan pengganti paralel',
        `-> 1 / R_total = ${resistors.map((item) => `1/${item.label}`).join(' + ')}`,
        `-> 1 / R_total = ${resistors.map((item) => `1/${formatNumber(item.value)}`).join(' + ')}`,
        `-> 1 / R_total = ${inverseTerms.map((term) => formatNumber(term, 6)).join(' + ')}`,
        `-> 1 / R_total = ${formatNumber(sumInverse, 6)}`,
        `-> R_total = ${formatNumber(totalResistance)} ohm`,
        '',
        '2) Hitung arus total',
        '-> I_total = V_sumber / R_total',
        `-> I_total = ${formatNumber(sourceVoltage)} / ${formatNumber(totalResistance)}`,
        `-> I_total = ${formatNumber(totalCurrent ?? 0)} A`,
        '',
        '3) Hitung arus tiap cabang (In = V / Rn)',
        ...resistorBreakdown.flatMap((item) => [
          `-> I_${item.label} = V_sumber / ${item.label}`,
          `-> I_${item.label} = ${formatNumber(sourceVoltage)} / ${formatNumber(item.value)}`,
          `-> I_${item.label} = ${formatNumber(item.current ?? 0)} A`,
        ]),
        '',
        '4) Tegangan cabang',
        '-> Pada rangkaian paralel, semua tegangan cabang sama dengan V_sumber',
        ...resistorBreakdown.map((item) => `-> V_${item.label} = ${formatNumber(item.voltageDrop ?? 0)} V`),
        '',
        '5) Hitung daya total',
        `-> P_total = ${formatNumber(sourceVoltage)} x ${formatNumber(totalCurrent ?? 0)} = ${formatNumber(totalPower ?? 0)} W`,
      ]
    : [
        '1) Hitung hambatan pengganti paralel',
        `-> 1 / R_total = ${resistors.map((item) => `1/${item.label}`).join(' + ')}`,
        `-> 1 / R_total = ${resistors.map((item) => `1/${formatNumber(item.value)}`).join(' + ')}`,
        `-> 1 / R_total = ${inverseTerms.map((term) => formatNumber(term, 6)).join(' + ')}`,
        `-> 1 / R_total = ${formatNumber(sumInverse, 6)}`,
        `-> R_total = ${formatNumber(totalResistance)} ohm`,
        '',
        '2) Arus total masih simbolik',
        '-> I_total = V_sumber / R_total',
        `-> I_total = V_sumber / ${formatNumber(totalResistance)}`,
        '',
        '3) Arus tiap cabang masih simbolik',
        ...resistors.flatMap((item) => [
          `-> I_${item.label} = V_sumber / ${formatNumber(item.value)}`,
        ]),
        '',
        '4) Tegangan cabang masih simbolik',
        ...resistors.map((item) => `-> V_${item.label} = V_sumber`),
        '',
        '5) Daya total menunggu nilai sumber',
        '-> P_total = V_sumber x I_total (belum bisa dinilai numerik)',
      ];

  const verificationLines = hasSource
    ? [
        'Cek KCL (Kirchhoff Arus):',
        `-> Jumlah arus cabang = ${resistorBreakdown.map((item) => formatNumber(item.current ?? 0)).join(' + ')}`,
        `-> Jumlah arus cabang = ${formatNumber(sumBranchCurrent)} A`,
        `-> ${formatNumber(sumBranchCurrent)} A ${Math.abs(sumBranchCurrent - (totalCurrent ?? 0)) < 1e-9 ? '=' : '~='} ${formatNumber(totalCurrent ?? 0)} A (sesuai)`,
      ]
    : [
        'Cek KCL (Kirchhoff Arus):',
        '-> Struktur persamaan tetap: I_total = jumlah arus semua cabang.',
        '-> Tanpa nilai V_sumber, verifikasi numerik belum bisa dilakukan.',
      ];

  return {
    isValid: true,
    hasSource,
    totalResistance,
    totalCurrent,
    totalPower,
    resistorBreakdown,
    knownLines,
    askLines,
    solutionLines,
    verificationLines,
    multipleChoice: buildMultipleChoice(circuitType, sourceVoltage, hasSource, resistors, totalResistance),
  };
}