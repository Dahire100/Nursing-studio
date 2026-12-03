import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  HeartPulse,
  Pause,
  Play,
  Wind,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  YAxis,
} from 'recharts';
import { MonitorRhythm } from './LiveBedsideMonitor';

export interface VitalSignsDisplayProps {
  hr: number;
  rr: number;
  spo2: number;
  bp: string;
  temp: string;
  rhythm?: MonitorRhythm;
  statusLabel?: string;
  statusTone?: 'nominal' | 'caution' | 'alert';
  patientName?: string;
}

interface TelemetryPoint {
  sample: number;
  timeSec: string;
  ecgMv: number;
  pleth: number;
}

const BUFFER_LEN = 72;

/**
 * Generates an anatomically faithful ECG Lead II voltage (mV) for a normalized
 * cardiac cycle phase in [0, 1), including P wave, Q dip, R spike, S dip, ST segment, and T wave.
 */
function sampleEcgWaveform(phase: number, rhythm: MonitorRhythm, tSec: number): number {
  if (rhythm === 'ASYSTOLE') {
    return Math.sin(tSec * 2.1) * 0.03;
  }
  if (rhythm === 'VF') {
    return (
      Math.sin(tSec * 27) * 0.48 +
      Math.cos(tSec * 41) * 0.34 +
      Math.sin(tSec * 16) * 0.22
    );
  }
  if (rhythm === 'VT') {
    return Math.sin(phase * Math.PI * 2) * 1.15 - Math.sin(phase * Math.PI * 4) * 0.28;
  }

  let mv = 0;

  // P-wave (atrial depolarization) — absent in AFIB (replaced by fibrillatory baseline)
  if (rhythm === 'AFIB') {
    mv += Math.sin(tSec * 32) * 0.06 + Math.cos(tSec * 47) * 0.04;
  } else {
    const pDist = (phase - 0.14) / 0.042;
    mv += 0.18 * Math.exp(-0.5 * pDist * pDist);
  }

  // Q wave
  const qDist = (phase - 0.255) / 0.011;
  mv -= 0.16 * Math.exp(-0.5 * qDist * qDist);

  // R wave (sharp ventricular depolarization)
  const rDist = (phase - 0.28) / 0.014;
  mv += 1.45 * Math.exp(-0.5 * rDist * rDist);

  // S wave
  const sDist = (phase - 0.308) / 0.012;
  mv -= 0.34 * Math.exp(-0.5 * sDist * sDist);

  // ST elevation for STEMI
  if (rhythm === 'STEMI' && phase > 0.32 && phase < 0.56) {
    const stBlend = Math.sin(((phase - 0.32) / 0.24) * Math.PI);
    mv += 0.42 * stBlend;
  }

  // T wave (ventricular repolarization)
  const tDist = (phase - 0.54) / 0.068;
  mv += 0.34 * Math.exp(-0.5 * tDist * tDist);

  return Number(mv.toFixed(3));
}

/**
 * Generates a realistic finger photoplethysmograph (SpO2) arterial pulse wave
 * with rapid systolic upstroke, systolic peak, dicrotic notch, and elastic diastolic runoff.
 */
function sampleSpo2PlethWaveform(
  phase: number,
  spo2: number,
  rhythm: MonitorRhythm
): number {
  if (rhythm === 'VF' || rhythm === 'ASYSTOLE') {
    return 4;
  }

  // Mechanical pulse lags ECG R-wave by ~0.18 of cardiac cycle (pulse transit time)
  const p = (phase + 0.82) % 1;
  const perfusionScale = Math.max(0.38, Math.min(1, (spo2 - 72) / 28));

  // Primary systolic upstroke & peak
  const sysPeak = Math.exp(-Math.pow((p - 0.22) / 0.11, 2)) * 78;
  // Reflected arterial wave creating the physiological dicrotic notch around p = 0.48
  const dicroticWave = Math.exp(-Math.pow((p - 0.54) / 0.16, 2)) * 34;
  // Gentle baseline floor
  const val = 10 + (sysPeak + dicroticWave) * perfusionScale;

  return Number(Math.min(100, Math.max(4, val)).toFixed(1));
}

export const VitalSignsDisplay: React.FC<VitalSignsDisplayProps> = ({
  hr,
  rr,
  spo2,
  bp,
  temp,
  rhythm = 'NSR',
  statusLabel = 'Live Clinical Telemetry',
  statusTone = 'nominal',
  patientName,
}) => {
  const [isStreaming, setIsStreaming] = useState(true);
  const [sweepRate, setSweepRate] = useState<'25' | '50'>('25');

  const safeHr = Math.max(35, Math.min(200, Number.isFinite(hr) ? hr : 78));
  const safeSpo2 = Math.max(70, Math.min(100, Number.isFinite(spo2) ? spo2 : 98));
  const safeRr = Math.max(6, Math.min(48, Number.isFinite(rr) ? rr : 16));

  const timeRef = useRef<number>(0);
  const sampleCounterRef = useRef<number>(BUFFER_LEN);

  // Initialize a full realistic waveform buffer immediately on mount so there is zero empty chart delay
  const initialBuffer = useMemo<TelemetryPoint[]>(() => {
    const pts: TelemetryPoint[] = [];
    const beatsPerSec = safeHr / 60;
    const dt = 0.055;
    for (let i = 0; i < BUFFER_LEN; i++) {
      const t = i * dt;
      const phase = (t * beatsPerSec) % 1;
      pts.push({
        sample: i,
        timeSec: `${t.toFixed(1)}s`,
        ecgMv: sampleEcgWaveform(phase, rhythm, t),
        pleth: sampleSpo2PlethWaveform(phase, safeSpo2, rhythm),
      });
    }
    return pts;
  }, []);

  const [waveData, setWaveData] = useState<TelemetryPoint[]>(initialBuffer);

  useEffect(() => {
    if (!isStreaming) return;

    const tickMs = sweepRate === '50' ? 55 : 80;
    const dtSec = sweepRate === '50' ? 0.042 : 0.058;

    const timer = window.setInterval(() => {
      timeRef.current += dtSec;
      sampleCounterRef.current += 1;

      const t = timeRef.current;
      const beatsPerSec = safeHr / 60;
      // Add tiny natural RR-interval sinus arrhythmia variability (or irregularity in AFIB)
      const jitter =
        rhythm === 'AFIB'
          ? Math.sin(t * 5.3) * 0.14
          : Math.sin(t * (safeRr / 60) * Math.PI * 2) * 0.015;
      const phase = ((t * beatsPerSec + jitter) % 1 + 1) % 1;

      const nextPoint: TelemetryPoint = {
        sample: sampleCounterRef.current,
        timeSec: `${t.toFixed(1)}s`,
        ecgMv: sampleEcgWaveform(phase, rhythm, t),
        pleth: sampleSpo2PlethWaveform(phase, safeSpo2, rhythm),
      };

      setWaveData((prev) => {
        const sliced = prev.length >= BUFFER_LEN ? prev.slice(prev.length - BUFFER_LEN + 1) : prev;
        return [...sliced, nextPoint];
      });
    }, tickMs);

    return () => window.clearInterval(timer);
  }, [isStreaming, safeHr, safeSpo2, safeRr, rhythm, sweepRate]);

  const beatDurationSec = 60 / safeHr;
  const breathDurationSec = 60 / safeRr;

  const toneText =
    statusTone === 'alert'
      ? 'text-rose-400'
      : statusTone === 'caution'
      ? 'text-amber-300'
      : 'text-emerald-400';

  const perfusionIndex =
    rhythm === 'VF' || rhythm === 'ASYSTOLE'
      ? '0.2%'
      : safeSpo2 < 90
      ? '1.4%'
      : safeSpo2 < 95
      ? '2.8%'
      : '4.6%';

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950 text-slate-100 overflow-hidden">
      {/* Telemetry Header Strip */}
      <div className="px-4 py-2.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-900/70">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className={`inline-flex items-center gap-1.5 text-xs font-mono font-semibold ${toneText}`}>
            {statusTone === 'alert' ? (
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            ) : statusTone === 'caution' ? (
              <Activity className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            )}
            <span className="truncate">{statusLabel}</span>
          </span>
          {patientName && (
            <span className="hidden sm:inline text-xs text-slate-400 truncate">
              · {patientName}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-md border border-slate-700 bg-slate-950 p-0.5 text-[11px] font-mono">
            {(['25', '50'] as const).map((rate) => (
              <button
                key={rate}
                type="button"
                onClick={() => setSweepRate(rate)}
                className={`px-2 py-0.5 rounded transition-colors ${
                  sweepRate === rate ? 'bg-teal-700 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {rate} mm/s
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setIsStreaming((v) => !v)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-700 bg-slate-900 hover:bg-slate-800 text-[11px] font-semibold text-slate-200 transition-colors"
          >
            {isStreaming ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            {isStreaming ? 'Freeze Strip' : 'Resume Live'}
          </button>
        </div>
      </div>

      {/* Two Recharts Live Telemetry Channels + Vital Signs Numeric Column */}
      <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-800">
        {/* Left 8 Columns: Recharts Waveforms */}
        <div className="lg:col-span-8 p-4 space-y-4">
          {/* Channel 1: Live Pulse / ECG Lead II Waveform (Recharts LineChart) */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] font-mono">
              <span className="text-emerald-400 font-semibold">
                LEAD II · ARTERIAL PULSE / ECG ({rhythm})
              </span>
              <span className="text-slate-400">1.0 mV / div · Hover when frozen to inspect</span>
            </div>

            <div className="h-28 w-full rounded-lg bg-slate-900/70 border border-slate-800/90 px-1 py-1">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={waveData} margin={{ top: 8, right: 6, left: 6, bottom: 4 }}>
                  <YAxis domain={[-0.7, 1.75]} hide />
                  <ReferenceLine y={0} stroke="#1e293b" strokeDasharray="3 3" />
                  <ReferenceLine y={1} stroke="#1e293b" strokeDasharray="2 4" />
                  <Tooltip
                    cursor={{ stroke: '#334155', strokeDasharray: '3 3' }}
                    contentStyle={{
                      backgroundColor: '#020617',
                      border: '1px solid #334155',
                      borderRadius: '8px',
                      fontSize: '11px',
                      fontFamily: 'monospace',
                    }}
                    formatter={(value) => [`${value ?? '—'} mV`, 'ECG Lead II']}
                    labelFormatter={() => 'Cardiac Sample'}
                  />
                  <Line
                    type="monotone"
                    dataKey="ecgMv"
                    stroke={statusTone === 'alert' ? '#fb7185' : '#10b981'}
                    strokeWidth={2.2}
                    dot={false}
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Channel 2: Live SpO2 Plethysmograph Waveform (Recharts AreaChart) */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] font-mono">
              <span className="text-sky-400 font-semibold">
                PLETH · SpO2 OXYGEN SATURATION WAVE
              </span>
              <span className="text-slate-400 tabular-nums">
                Perfusion Index (PI): {perfusionIndex}
              </span>
            </div>

            <div className="h-24 w-full rounded-lg bg-slate-900/70 border border-slate-800/90 px-1 py-1">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={waveData} margin={{ top: 6, right: 6, left: 6, bottom: 4 }}>
                  <defs>
                    <linearGradient id="plethFillGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.42} />
                      <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <YAxis domain={[0, 105]} hide />
                  <ReferenceLine y={50} stroke="#1e293b" strokeDasharray="3 3" />
                  <Tooltip
                    cursor={{ stroke: '#334155', strokeDasharray: '3 3' }}
                    contentStyle={{
                      backgroundColor: '#020617',
                      border: '1px solid #334155',
                      borderRadius: '8px',
                      fontSize: '11px',
                      fontFamily: 'monospace',
                    }}
                    formatter={(value) => [`${value ?? '—'}%`, 'Pleth Amplitude']}
                    labelFormatter={() => 'SpO2 Sample'}
                  />
                  <Area
                    type="monotone"
                    dataKey="pleth"
                    stroke={safeSpo2 < 92 ? '#f59e0b' : '#38bdf8'}
                    strokeWidth={2.2}
                    fill="url(#plethFillGrad)"
                    dot={false}
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right 4 Columns: Synchronized Vital Sign Numerics */}
        <div className="lg:col-span-4 p-4 grid grid-cols-2 lg:grid-cols-1 gap-3 content-between bg-slate-950">
          {/* Heart Rate */}
          <div className="flex items-center justify-between pb-2.5 border-b border-slate-800/80">
            <div>
              <p className="text-[11px] font-mono text-emerald-400 font-semibold">HR · PULSE</p>
              <p className="text-3xl font-mono font-bold text-emerald-300 tabular-nums leading-tight">
                {rhythm === 'ASYSTOLE' || rhythm === 'VF' ? '---' : safeHr}
                <span className="text-xs font-normal text-slate-400 ml-1">bpm</span>
              </p>
            </div>
            <motion.div
              animate={
                isStreaming && rhythm !== 'ASYSTOLE'
                  ? { scale: [1, 1.24, 0.96, 1] }
                  : { scale: 1 }
              }
              transition={{
                duration: beatDurationSec,
                times: [0, 0.16, 0.34, 1],
                repeat: Infinity,
                ease: 'easeOut',
              }}
            >
              <HeartPulse
                className={`w-6 h-6 ${
                  safeHr > 110 || safeHr < 55 ? 'text-rose-400' : 'text-emerald-400'
                }`}
              />
            </motion.div>
          </div>

          {/* SpO2 */}
          <div className="flex items-center justify-between pb-2.5 border-b border-slate-800/80">
            <div>
              <p className="text-[11px] font-mono text-sky-400 font-semibold">SpO2 · OXYGEN</p>
              <p
                className={`text-3xl font-mono font-bold tabular-nums leading-tight ${
                  safeSpo2 < 92 ? 'text-amber-300' : 'text-sky-300'
                }`}
              >
                {safeSpo2}
                <span className="text-xs font-normal text-slate-400 ml-1">%</span>
              </p>
            </div>
            <span
              className={`text-[11px] font-mono font-semibold ${
                safeSpo2 < 92 ? 'text-amber-300' : 'text-sky-300'
              }`}
            >
              {safeSpo2 < 92 ? 'LOW O2' : 'NORMAL'}
            </span>
          </div>

          {/* Respiration */}
          <div className="flex items-center justify-between pb-2.5 border-b border-slate-800/80">
            <div>
              <p className="text-[11px] font-mono text-teal-400 font-semibold">RESP RATE</p>
              <p className="text-2xl font-mono font-bold text-teal-200 tabular-nums leading-tight">
                {safeRr}
                <span className="text-xs font-normal text-slate-400 ml-1">/min</span>
              </p>
            </div>
            <motion.div
              animate={isStreaming ? { scale: [0.92, 1.12, 0.92] } : { scale: 1 }}
              transition={{ duration: breathDurationSec, repeat: Infinity, ease: 'easeInOut' }}
            >
              <Wind className="w-5 h-5 text-teal-400" />
            </motion.div>
          </div>

          {/* NIBP & Temp */}
          <div className="grid grid-cols-2 gap-2 pt-0.5">
            <div>
              <p className="text-[11px] font-mono text-amber-300 font-semibold">NIBP</p>
              <p className="text-sm font-mono font-bold text-amber-100 tabular-nums">{bp}</p>
            </div>
            <div>
              <p className="text-[11px] font-mono text-slate-400 font-semibold">TEMP</p>
              <p className="text-sm font-mono font-bold text-slate-100 tabular-nums">{temp}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
