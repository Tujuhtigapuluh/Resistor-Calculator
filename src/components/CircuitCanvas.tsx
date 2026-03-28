import { CircuitType, ResistorValue, SourceMode } from '../App';

interface CircuitCanvasProps {
  circuitType: CircuitType;
  sourceMode: SourceMode;
  resistors: ResistorValue[];
  voltage: number;
  isVoltageUnknown: boolean;
  unknownResistorIds: number[];
}

function ResistorSymbol({ x, y, label, value }: { x: number; y: number; label: string; value: number | '?' }) {
  const isUnknown = value === '?';

  return (
    <g>
      {/* Lead wire */}
      <line x1={x - 46} y1={y} x2={x - 34} y2={y} stroke="#d1d5db" strokeWidth="2" />
      <line x1={x + 34} y1={y} x2={x + 46} y2={y} stroke="#d1d5db" strokeWidth="2" />

      {/* Resistor body */}
      <rect
        x={x - 34}
        y={y - 10}
        width={68}
        height={20}
        rx={4}
        fill={isUnknown ? 'rgba(245, 158, 11, 0.2)' : 'rgba(15, 23, 42, 0.9)'}
        stroke={isUnknown ? '#f59e0b' : '#22d3ee'}
        strokeWidth="1.5"
      />

      {/* Zigzag resistor symbol */}
      <path
        d={`M ${x - 26} ${y} l 6 -7 l 8 14 l 8 -14 l 8 14 l 8 -14 l 8 14 l 6 -7`}
        fill="none"
        stroke={isUnknown ? '#fbbf24' : '#e2e8f0'}
        strokeWidth="1.8"
      />

      {/* Label */}
      <text x={x} y={y - 20} textAnchor="middle" fill="#67e8f9" fontSize="12" fontFamily="monospace" fontWeight="bold">
        {label}
      </text>

      {/* Value */}
      <text x={x} y={y + 24} textAnchor="middle" fill={isUnknown ? '#fbbf24' : '#cbd5e1'} fontSize="10" fontFamily="monospace" fontWeight="bold">
        {value === '?' ? '? ohm' : `${value} ohm`}
      </text>
    </g>
  );
}

function CanvasLegend() {
  return (
    <div className="absolute right-3 top-3 rounded border border-slate-700 bg-slate-950/80 px-3 py-2 text-[10px] leading-4 text-slate-300">
      <p className="mb-1 font-semibold text-slate-100">Keterangan</p>
      <p>R1..Rn: Resistor</p>
      <p>I: Arah arus</p>
      <p>V: Voltmeter</p>
      <p>Titik cyan: node</p>
    </div>
  );
}

function VoltageSource({ x, y, voltage }: { x: number; y: number; voltage: number | '?' }) {
  return (
    <g>
      {/* Circle */}
      <circle cx={x} cy={y} r="20" fill="none" stroke="white" strokeWidth="2" />
      {/* Plus */}
      <line x1={x - 6} y1={y - 6} x2={x + 6} y2={y - 6} stroke="#22d3ee" strokeWidth="2" />
      <line x1={x} y1={y - 12} x2={x} y2={y} stroke="#22d3ee" strokeWidth="2" />
      {/* Minus */}
      <line x1={x - 6} y1={y + 6} x2={x + 6} y2={y + 6} stroke="#f87171" strokeWidth="2" />
      {/* V label */}
      <text x={x} y={y + 38} textAnchor="middle" fill="#fbbf24" fontSize="11" fontFamily="monospace" fontWeight="bold">
        V = {voltage}V
      </text>
    </g>
  );
}

function VoltmeterSymbol({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r="16" fill="none" stroke="white" strokeWidth="1.5" />
      <text x={x} y={y + 4} textAnchor="middle" fill="white" fontSize="12" fontFamily="monospace" fontWeight="bold">
        V
      </text>
      {/* Red dot */}
      <circle cx={x - 8} cy={y - 12} r="3" fill="#ef4444" />
    </g>
  );
}

function SeriesCircuit({
  resistors,
  voltage,
  hasSource,
  isVoltageUnknown,
  unknownResistorIds,
}: {
  resistors: ResistorValue[];
  voltage: number;
  hasSource: boolean;
  isVoltageUnknown: boolean;
  unknownResistorIds: number[];
}) {
  const centerX = 400;
  const topY = 120;
  const bottomY = 280;
  const startX = centerX - (resistors.length * 60);
  const endX = centerX + (resistors.length * 60);

  return (
    <g>
      {/* Top wire */}
      <line x1={100} y1={topY} x2={endX} y2={topY} stroke="#d1d5db" strokeWidth="2" />
      
      {/* Right wire going down */}
      <line x1={endX} y1={topY} x2={endX} y2={bottomY} stroke="#d1d5db" strokeWidth="2" />
      
      {/* Bottom wire */}
      <line x1={100} y1={bottomY} x2={endX} y2={bottomY} stroke="#d1d5db" strokeWidth="2" />
      
      {/* Left wire going up to voltage source */}
      <line x1={100} y1={topY} x2={100} y2={bottomY - 50} stroke="#d1d5db" strokeWidth="2" />
      <line x1={100} y1={bottomY + 0} x2={100} y2={bottomY - 0} stroke="#d1d5db" strokeWidth="2" />
      
      {/* Source or terminal pair */}
      {hasSource ? (
        <>
          <VoltageSource x={100} y={(topY + bottomY) / 2} voltage={isVoltageUnknown ? '?' : voltage} />
          <line x1={100} y1={topY} x2={100} y2={(topY + bottomY) / 2 - 20} stroke="#d1d5db" strokeWidth="2" />
          <line x1={100} y1={(topY + bottomY) / 2 + 20} x2={100} y2={bottomY} stroke="#d1d5db" strokeWidth="2" />
        </>
      ) : (
        <>
          <circle cx={100} cy={topY + 24} r="7" fill="none" stroke="#22d3ee" strokeWidth="2" />
          <circle cx={100} cy={bottomY - 24} r="7" fill="none" stroke="#22d3ee" strokeWidth="2" />
          <text x={116} y={topY + 28} fill="#22d3ee" fontSize="10" fontFamily="monospace">A</text>
          <text x={116} y={bottomY - 20} fill="#22d3ee" fontSize="10" fontFamily="monospace">B</text>
        </>
      )}

      {/* Resistors on top wire */}
      {resistors.map((r, i) => {
        const rx = startX + 80 + i * 120;
        return (
          <g key={r.id}>
            <ResistorSymbol x={rx} y={topY} label={r.label} value={unknownResistorIds.includes(r.id) ? '?' : r.value} />
          </g>
        );
      })}

      {/* Voltmeter */}
      <VoltmeterSymbol x={centerX} y={bottomY + 50} />
      <line x1={centerX - 16} y1={bottomY + 50} x2={startX + 80} y2={bottomY + 50} stroke="#cbd5e1" strokeWidth="1" strokeDasharray="4" />
      <line x1={centerX + 16} y1={bottomY + 50} x2={endX - 40} y2={bottomY + 50} stroke="#cbd5e1" strokeWidth="1" strokeDasharray="4" />

      {/* Current direction arrow */}
      <g>
        <line x1={startX + 30} y1={topY - 20} x2={startX + 60} y2={topY - 20} stroke="#22d3ee" strokeWidth="1.5" />
        <polygon points={`${startX + 60},${topY - 20} ${startX + 55},${topY - 24} ${startX + 55},${topY - 16}`} fill="#22d3ee" />
        <text x={startX + 45} y={topY - 26} textAnchor="middle" fill="#22d3ee" fontSize="10" fontFamily="monospace">I</text>
      </g>

      {/* Ground symbol */}
      <g>
        <line x1={endX} y1={bottomY} x2={endX} y2={bottomY + 10} stroke="white" strokeWidth="2" />
        <line x1={endX - 12} y1={bottomY + 10} x2={endX + 12} y2={bottomY + 10} stroke="white" strokeWidth="2" />
        <line x1={endX - 8} y1={bottomY + 15} x2={endX + 8} y2={bottomY + 15} stroke="white" strokeWidth="1.5" />
        <line x1={endX - 4} y1={bottomY + 20} x2={endX + 4} y2={bottomY + 20} stroke="white" strokeWidth="1" />
      </g>

      {/* Node dots */}
      <circle cx={100} cy={topY} r="3" fill="#22d3ee" />
      <circle cx={100} cy={bottomY} r="3" fill="#22d3ee" />
      <circle cx={endX} cy={topY} r="3" fill="#22d3ee" />
      <circle cx={endX} cy={bottomY} r="3" fill="#22d3ee" />
      {resistors.map((r, i) => {
        const rx = startX + 80 + i * 120;
        return (
          <g key={`dot-${r.id}`}>
            <circle cx={rx - 46} cy={topY} r="2" fill="#22d3ee" />
            <circle cx={rx + 46} cy={topY} r="2" fill="#22d3ee" />
          </g>
        );
      })}
    </g>
  );
}

function ParallelCircuit({
  resistors,
  voltage,
  hasSource,
  isVoltageUnknown,
  unknownResistorIds,
}: {
  resistors: ResistorValue[];
  voltage: number;
  hasSource: boolean;
  isVoltageUnknown: boolean;
  unknownResistorIds: number[];
}) {
  const centerX = 400;
  const leftX = 150;
  const rightX = 650;
  const topY = 80;
  const spacing = 60;
  const totalHeight = (resistors.length - 1) * spacing;
  const startY = 200 - totalHeight / 2;

  return (
    <g>
      {/* Left vertical wire */}
      <line x1={leftX} y1={topY} x2={leftX} y2={startY + totalHeight + 60} stroke="#d1d5db" strokeWidth="2" />
      
      {/* Right vertical wire */}
      <line x1={rightX} y1={topY} x2={rightX} y2={startY + totalHeight + 60} stroke="#d1d5db" strokeWidth="2" />

      {/* Top node source or open terminals */}
      {hasSource ? (
        <>
          <line x1={leftX} y1={topY} x2={centerX - 20} y2={topY} stroke="#d1d5db" strokeWidth="2" />
          <line x1={centerX + 20} y1={topY} x2={rightX} y2={topY} stroke="#d1d5db" strokeWidth="2" />
          <VoltageSource x={centerX} y={topY} voltage={isVoltageUnknown ? '?' : voltage} />
        </>
      ) : (
        <>
          <line x1={leftX} y1={topY} x2={rightX} y2={topY} stroke="#d1d5db" strokeWidth="2" />
          <circle cx={centerX - 80} cy={topY} r="7" fill="none" stroke="#22d3ee" strokeWidth="2" />
          <circle cx={centerX + 80} cy={topY} r="7" fill="none" stroke="#22d3ee" strokeWidth="2" />
          <text x={centerX - 95} y={topY - 10} fill="#22d3ee" fontSize="10" fontFamily="monospace">A</text>
          <text x={centerX + 67} y={topY - 10} fill="#22d3ee" fontSize="10" fontFamily="monospace">B</text>
        </>
      )}

      {/* Parallel resistors */}
      {resistors.map((r, i) => {
        const ry = startY + i * spacing;
        const rx = centerX;
        return (
          <g key={r.id}>
            {/* Left horizontal wire to resistor */}
             <line x1={leftX} y1={ry} x2={rx - 46} y2={ry} stroke="#d1d5db" strokeWidth="2" />
            {/* Right horizontal wire from resistor */}
             <line x1={rx + 46} y1={ry} x2={rightX} y2={ry} stroke="#d1d5db" strokeWidth="2" />
            {/* Resistor */}
            <ResistorSymbol x={rx} y={ry} label={r.label} value={unknownResistorIds.includes(r.id) ? '?' : r.value} />
            {/* Node dots */}
            <circle cx={leftX} cy={ry} r="3" fill="#22d3ee" />
            <circle cx={rightX} cy={ry} r="3" fill="#22d3ee" />
          </g>
        );
      })}

      {/* Bottom wire */}
      <line x1={leftX} y1={startY + totalHeight + 60} x2={rightX} y2={startY + totalHeight + 60} stroke="#d1d5db" strokeWidth="2" />

      {/* Current direction arrows for each branch */}
      {resistors.map((r, i) => {
        const ry = startY + i * spacing;
        return (
          <g key={`arrow-${r.id}`}>
            <polygon points={`${centerX - 50},${ry - 20} ${centerX - 45},${ry - 24} ${centerX - 45},${ry - 16}`} fill="#22d3ee" />
            <text x={centerX - 50} y={ry - 26} textAnchor="middle" fill="#22d3ee" fontSize="9" fontFamily="monospace">
              I{i + 1}
            </text>
          </g>
        );
      })}

      {/* Ground symbol */}
      <g>
        <line x1={centerX} y1={startY + totalHeight + 60} x2={centerX} y2={startY + totalHeight + 70} stroke="white" strokeWidth="2" />
        <line x1={centerX - 12} y1={startY + totalHeight + 70} x2={centerX + 12} y2={startY + totalHeight + 70} stroke="white" strokeWidth="2" />
        <line x1={centerX - 8} y1={startY + totalHeight + 75} x2={centerX + 8} y2={startY + totalHeight + 75} stroke="white" strokeWidth="1.5" />
        <line x1={centerX - 4} y1={startY + totalHeight + 80} x2={centerX + 4} y2={startY + totalHeight + 80} stroke="white" strokeWidth="1" />
      </g>

      {/* Main node dots */}
      <circle cx={leftX} cy={topY} r="3" fill="#22d3ee" />
      <circle cx={rightX} cy={topY} r="3" fill="#22d3ee" />
    </g>
  );
}

export default function CircuitCanvas({
  circuitType,
  sourceMode,
  resistors,
  voltage,
  isVoltageUnknown,
  unknownResistorIds,
}: CircuitCanvasProps) {
  const hasSource = sourceMode === 'with-source';

  return (
    <div className="flex-1 bg-black px-6 py-5">
      <div className="mx-auto flex h-full max-w-[1040px] items-center justify-center border border-slate-900 bg-black">
        <div className="relative h-[82%] w-[82%] border border-slate-700 bg-[#1a1e20] shadow-[0_0_50px_rgba(0,0,0,0.6)] animate-fade-in-up">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: `
                linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px),
                linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)
              `,
              backgroundSize: '16px 16px',
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: `
                linear-gradient(rgba(255,255,255,0.07) 1px, transparent 1px),
                linear-gradient(90deg, rgba(255,255,255,0.07) 1px, transparent 1px)
              `,
              backgroundSize: '80px 80px',
            }}
          />

          <CanvasLegend />

          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 800 400" preserveAspectRatio="xMidYMid meet">
            {circuitType === 'seri' ? (
            <SeriesCircuit
              resistors={resistors}
              voltage={voltage}
              hasSource={hasSource}
              isVoltageUnknown={isVoltageUnknown}
              unknownResistorIds={unknownResistorIds}
            />
            ) : (
            <ParallelCircuit
              resistors={resistors}
              voltage={voltage}
              hasSource={hasSource}
              isVoltageUnknown={isVoltageUnknown}
              unknownResistorIds={unknownResistorIds}
            />
            )}
          </svg>

          <div className="absolute left-3 top-3 border border-slate-700 bg-slate-900/70 px-2 py-1 text-[10px] text-slate-300">
            editor
          </div>
          <div className="absolute bottom-3 right-3 border border-slate-700 bg-slate-900/70 px-2 py-1 text-[10px] text-emerald-300">
            {hasSource ? `V=${voltage}V` : 'No Source'}
          </div>
        </div>
      </div>
    </div>
  );
}
