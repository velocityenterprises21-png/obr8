'use client';
import { useState } from 'react';
import { convertChart } from '@/lib/size-charts';
import type { SizeChart as Chart } from '@/lib/types';
import { Panel } from './Panel';

export function SizeChart({ chart, open, onClose }: { chart: Chart; open: boolean; onClose: () => void }) {
  const [unit, setUnit] = useState<'cm' | 'in'>(chart.unit ?? 'cm');
  const { columns, rows } = convertChart(chart, unit);

  return (
    <Panel open={open} onClose={onClose} title="Size chart" side="center">
      <div className="overflow-y-auto px-6 pb-8">
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <p className="max-w-md text-sm">Garment measurements. Compare them with a piece you own, laid flat.</p>
          {chart.unit && (
            <div role="group" aria-label="Unit" className="flex">
              {(['cm', 'in'] as const).map((u) => (
                <button
                  key={u}
                  type="button"
                  aria-pressed={unit === u}
                  onClick={() => setUnit(u)}
                  className="h-10 w-14 border border-ink text-sm font-semibold uppercase first:rounded-l last:rounded-r last:border-l-0 aria-pressed:bg-ink aria-pressed:text-canvas"
                >
                  {u}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-left text-sm tabular-nums">
            <thead>
              <tr className="border-b-2 border-ink">
                {columns.map((c) => <th key={c} scope="col" className="whitespace-nowrap py-3 pr-6 font-semibold">{c}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map(([size, ...cells]) => (
                <tr key={size} className="border-b border-surface">
                  <th scope="row" className="py-3 pr-6 font-semibold">{size}</th>
                  {cells.map((cell, i) => <td key={i} className="py-3 pr-6">{cell}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Panel>
  );
}
