import { CircuitType } from '../App';

interface ToolbarProps {
  circuitType: CircuitType;
}

export default function Toolbar({ circuitType }: ToolbarProps) {
  return (
    <div className="flex items-center gap-3 border-b border-slate-800/80 bg-slate-950/80 px-4 py-2">
      <p className="text-xs text-slate-400">Canvas rangkaian aktif</p>
      <div className="flex items-center gap-2 text-xs">
        <span
          className={`rounded px-2 py-1 ${
            circuitType === 'seri' ? 'bg-cyan-500 text-slate-950' : 'bg-slate-900 text-slate-400'
          }`}
        >
          Seri
        </span>
        <span
          className={`rounded px-2 py-1 ${
            circuitType === 'paralel' ? 'bg-cyan-500 text-slate-950' : 'bg-slate-900 text-slate-400'
          }`}
        >
          Paralel
        </span>
      </div>

      <div className="ml-auto flex items-center gap-2 rounded border border-slate-800 bg-slate-900/60 px-2 py-1 text-[11px] text-slate-300">
        <span className="font-semibold text-cyan-300">Tips:</span>
        <span>klik tombol ? untuk menandai variabel yang dicari</span>
      </div>
    </div>
  );
}
