import { useState } from 'react';
import { Ruler } from 'lucide-react';
import { PDH_SIZE_CHART, PDH_SIZE_COLUMNS, PDH_SIZE_NOTE } from '../data/konveksiCatalog';
import { Button } from './ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './ui/dialog';

function PdhMeasureDiagram() {
  return (
    <svg
      viewBox="0 0 360 220"
      className="h-auto w-full text-ink/70"
      role="img"
      aria-label="Panduan titik ukur PDH A sampai F"
    >
      <path
        d="M122 30 L96 24 L58 50 L42 92 L76 106 L92 88 L92 198 L268 198 L268 88 L284 106 L318 92 L302 50 L264 24 L238 30 L180 42 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />

      {/* A — Lebar Bahu */}
      <path d="M122 31 H238" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
      <text x="180" y="23" textAnchor="middle" fontSize="11" fontWeight="600" fill="currentColor">
        A
      </text>

      {/* B — Lebar Badan */}
      <path d="M94 82 H266" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
      <text x="180" y="96" textAnchor="middle" fontSize="11" fontWeight="600" fill="currentColor">
        B
      </text>

      {/* C — Lebar Pinggul */}
      <path d="M94 168 H266" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
      <text x="180" y="182" textAnchor="middle" fontSize="11" fontWeight="600" fill="currentColor">
        C
      </text>

      {/* D — Panjang Bahu */}
      <path d="M280 72 V198" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
      <text x="288" y="140" fontSize="11" fontWeight="600" fill="currentColor">
        D
      </text>

      {/* E — Panjang Lengan */}
      <path d="M58 52 L78 98" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
      <text x="44" y="82" fontSize="11" fontWeight="600" fill="currentColor">
        E
      </text>

      {/* F — Lebar Manset */}
      <path d="M42 92 L76 106" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
      <text x="26" y="112" fontSize="11" fontWeight="600" fill="currentColor">
        F
      </text>
    </svg>
  );
}

export default function SizeChartDialog({
  className,
  triggerLabel = 'Lihat Size Chart PDH',
}) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button" variant="outline" size="sm" className={className}>
          <Ruler size={16} strokeWidth={1.75} aria-hidden="true" />
          {triggerLabel}
        </Button>
      </DialogTrigger>
      <DialogContent className="w-[min(100%-2rem,46rem)]">
        <DialogHeader>
          <DialogTitle>Size Chart PDH</DialogTitle>
          <DialogDescription>
            Panduan titik ukur A–F dalam sentimeter (cm). Toleransi jahit ±1–2 cm.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] sm:items-start">
          <div className="rounded-xl border border-hairline bg-canvas p-3">
            <PdhMeasureDiagram />
            <ul className="mt-2 grid list-none grid-cols-2 gap-x-3 gap-y-1 p-0 text-[0.75rem] leading-snug text-quiet">
              {PDH_SIZE_CHART.map((row) => (
                <li key={row.key} className="min-w-0">
                  <span className="font-mono font-medium">[{row.key}]</span> {row.label}
                </li>
              ))}
            </ul>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[25rem] border-collapse text-sm">
              <thead>
                <tr className="border-b border-hairline text-left text-xs uppercase tracking-wide text-quiet">
                  <th className="py-2 pr-3 font-medium">Titik Ukur</th>
                  {PDH_SIZE_COLUMNS.map((size) => (
                    <th key={size} className="px-2 py-2 text-center font-mono font-medium">
                      {size}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {PDH_SIZE_CHART.map((row) => (
                  <tr key={row.key} className="border-b border-hairline last:border-0">
                    <th scope="row" className="whitespace-nowrap py-2 pr-3 text-left font-medium">
                      <span className="font-mono text-quiet">[{row.key}]</span> {row.label}
                    </th>
                    {PDH_SIZE_COLUMNS.map((size) => (
                      <td
                        key={size}
                        className="px-2 py-2 text-center font-mono tabular-nums text-muted"
                      >
                        {row.values[size]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <p className="text-[0.8125rem] leading-relaxed text-quiet" role="note">
          {PDH_SIZE_NOTE}
        </p>
      </DialogContent>
    </Dialog>
  );
}
