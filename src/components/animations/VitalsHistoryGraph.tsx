import React, { useState } from 'react';
import {
  Activity,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export interface VitalsHistoryPoint {
  timeLabel: string;
  stageLabel: string;
  hr: number;
  spo2: number;
  rr: number;
  sbp: number;
  outcome: 'baseline' | 'improved' | 'deteriorated';
}

interface VitalsHistoryGraphProps {
  history: VitalsHistoryPoint[];
  conditionName: string;
}

type GraphViewMode = 'all' | 'cardio' | 'respiratory';

export const VitalsHistoryGraph: React.FC<VitalsHistoryGraphProps> = ({
  history,
  conditionName,
}) => {
  const [viewMode, setViewMode] = useState<GraphViewMode>('all');

  const first = history[0];
  const latest = history[history.length - 1];
  const hrDelta = latest && first ? latest.hr - first.hr : 0;
  const spo2Delta = latest && first ? latest.spo2 - first.spo2 : 0;
  const rrDelta = latest && first ? latest.rr - first.rr : 0;

  return (
    <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Patient Vitals Trend History · {conditionName}
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Track physiological shifts from admission baseline across every nursing intervention stage.
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-0.5 text-xs font-semibold self-start sm:self-auto">
          {(
            [
              ['all', 'All Trends'],
              ['cardio', 'HR & SBP'],
              ['respiratory', 'SpO2 & RR'],
            ] as [GraphViewMode, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setViewMode(id)}
              className={`px-2.5 py-1 rounded-md transition-colors whitespace-nowrap ${
                viewMode === id
                  ? 'bg-teal-700 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Physiological Shift Summary Strip (Zero-pill clean tabular metrics) */}
      <div className="grid grid-cols-3 gap-3 py-2.5 px-3.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs">
        <div className="space-y-0.5">
          <p className="text-slate-500 dark:text-slate-400">Heart Rate Shift</p>
          <p className="font-mono font-bold text-slate-900 dark:text-slate-100 tabular-nums flex items-center gap-1">
            <span>{latest?.hr ?? '—'} bpm</span>
            {hrDelta !== 0 && (
              <span
                className={`inline-flex items-center text-[11px] ${
                  hrDelta < 0
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-rose-700 dark:text-rose-400'
                }`}
              >
                {hrDelta > 0 ? (
                  <TrendingUp className="w-3 h-3 mr-0.5" />
                ) : (
                  <TrendingDown className="w-3 h-3 mr-0.5" />
                )}
                {hrDelta > 0 ? `+${hrDelta}` : hrDelta}
              </span>
            )}
          </p>
        </div>

        <div className="space-y-0.5">
          <p className="text-slate-500 dark:text-slate-400">Oxygenation (SpO2)</p>
          <p className="font-mono font-bold text-slate-900 dark:text-slate-100 tabular-nums flex items-center gap-1">
            <span>{latest?.spo2 ?? '—'}%</span>
            {spo2Delta !== 0 && (
              <span
                className={`inline-flex items-center text-[11px] ${
                  spo2Delta > 0
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-rose-700 dark:text-rose-400'
                }`}
              >
                {spo2Delta > 0 ? `+${spo2Delta}%` : `${spo2Delta}%`}
              </span>
            )}
          </p>
        </div>

        <div className="space-y-0.5">
          <p className="text-slate-500 dark:text-slate-400">Respiratory Rate</p>
          <p className="font-mono font-bold text-slate-900 dark:text-slate-100 tabular-nums flex items-center gap-1">
            <span>{latest?.rr ?? '—'} /min</span>
            {rrDelta !== 0 && (
              <span
                className={`inline-flex items-center text-[11px] ${
                  rrDelta < 0
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-amber-700 dark:text-amber-400'
                }`}
              >
                {rrDelta > 0 ? `+${rrDelta}` : rrDelta}
              </span>
            )}
          </p>
        </div>
      </div>

      {/* Recharts Multi-Series Physiological Trend Chart */}
      <div className="h-64 w-full rounded-xl bg-slate-950 border border-slate-800 p-3">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={history} margin={{ top: 10, right: 14, left: -12, bottom: 2 }}>
            <defs>
              <linearGradient id="spo2TrendArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.32} />
                <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
            <XAxis
              dataKey="timeLabel"
              tick={{ fill: '#94a3b8', fontSize: 11, fontFamily: 'monospace' }}
              axisLine={{ stroke: '#334155' }}
              tickLine={{ stroke: '#334155' }}
            />
            <YAxis
              yAxisId="left"
              domain={viewMode === 'respiratory' ? [75, 102] : [45, 185]}
              tick={{ fill: '#94a3b8', fontSize: 11, fontFamily: 'monospace' }}
              axisLine={{ stroke: '#334155' }}
              tickLine={{ stroke: '#334155' }}
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              domain={[6, 44]}
              hide={viewMode === 'cardio'}
              tick={{ fill: '#5eead4', fontSize: 11, fontFamily: 'monospace' }}
              axisLine={{ stroke: '#334155' }}
              tickLine={{ stroke: '#334155' }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#020617',
                border: '1px solid #334155',
                borderRadius: '10px',
                fontSize: '12px',
                fontFamily: 'monospace',
                color: '#f8fafc',
              }}
              labelFormatter={(label, payload) => {
                const entry = payload?.[0]?.payload as VitalsHistoryPoint | undefined;
                return entry ? `${label} · ${entry.stageLabel}` : String(label ?? '');
              }}
              formatter={(value, name) => {
                const v = value ?? '—';
                if (name === 'Heart Rate (bpm)') return [`${v} bpm`, name];
                if (name === 'SpO2 (%)') return [`${v}%`, name];
                if (name === 'Systolic BP (mmHg)') return [`${v} mmHg`, name];
                if (name === 'Resp Rate (/min)') return [`${v} /min`, name];
                return [String(v), String(name ?? '')];
              }}
            />
            <Legend
              wrapperStyle={{ fontSize: '11px', fontFamily: 'monospace', paddingTop: '6px' }}
            />

            {viewMode !== 'cardio' && (
              <ReferenceLine
                yAxisId="left"
                y={94}
                stroke="#38bdf8"
                strokeDasharray="4 4"
                strokeOpacity={0.5}
              />
            )}
            {viewMode !== 'respiratory' && (
              <ReferenceLine
                yAxisId="left"
                y={100}
                stroke="#f59e0b"
                strokeDasharray="4 4"
                strokeOpacity={0.45}
              />
            )}

            {(viewMode === 'all' || viewMode === 'respiratory') && (
              <Area
                yAxisId="left"
                type="monotone"
                dataKey="spo2"
                name="SpO2 (%)"
                stroke="#38bdf8"
                strokeWidth={2.2}
                fill="url(#spo2TrendArea)"
                dot={{ r: 4, fill: '#38bdf8', strokeWidth: 1.5, stroke: '#020617' }}
                activeDot={{ r: 6 }}
              />
            )}

            {(viewMode === 'all' || viewMode === 'cardio') && (
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="hr"
                name="Heart Rate (bpm)"
                stroke="#10b981"
                strokeWidth={2.4}
                dot={{ r: 4, fill: '#10b981', strokeWidth: 1.5, stroke: '#020617' }}
                activeDot={{ r: 6 }}
              />
            )}

            {viewMode === 'cardio' && (
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="sbp"
                name="Systolic BP (mmHg)"
                stroke="#f59e0b"
                strokeWidth={2.2}
                strokeDasharray="5 3"
                dot={{ r: 4, fill: '#f59e0b', strokeWidth: 1.5, stroke: '#020617' }}
                activeDot={{ r: 6 }}
              />
            )}

            {(viewMode === 'all' || viewMode === 'respiratory') && (
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="rr"
                name="Resp Rate (/min)"
                stroke="#2dd4bf"
                strokeWidth={2}
                dot={{ r: 3.5, fill: '#2dd4bf', strokeWidth: 1.5, stroke: '#020617' }}
                activeDot={{ r: 5.5 }}
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <p className="text-[11px] text-slate-500 dark:text-slate-400">
        Dashed reference lines mark SpO2 94% minimum oxygenation target and HR 100 bpm adult tachycardia threshold. Complete clinical stages below to plot live patient response points.
      </p>
    </section>
  );
};
