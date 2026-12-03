import React, { useEffect, useRef } from 'react';
import { Activity, AlertTriangle, CheckCircle2 } from 'lucide-react';

export type MonitorRhythm = 'NSR' | 'AFIB' | 'VT' | 'VF' | 'ASYSTOLE' | 'STEMI';

interface LiveBedsideMonitorProps {
  hr: number;
  rr: number;
  spo2: number;
  bp: string;
  temp: string;
  rhythm?: MonitorRhythm;
  statusLabel?: string;
  statusTone?: 'nominal' | 'caution' | 'alert';
  compact?: boolean;
  running?: boolean;
}

function sampleEcg(phase: number, rhythm: MonitorRhythm, tSec: number): number {
  if (rhythm === 'ASYSTOLE') {
    return Math.sin(tSec * 2.1) * 0.03;
  }
  if (rhythm === 'VF') {
    return (
      Math.sin(tSec * 28) * 0.35 +
      Math.sin(tSec * 43 + 1.2) * 0.28 +
      Math.cos(tSec * 19 + 0.5) * 0.22
    );
  }
  if (rhythm === 'VT') {
    const p = (phase * 2.1) % 1;
    return Math.sin(p * Math.PI * 2) * 0.78 + Math.sin(p * Math.PI * 4) * 0.16;
  }

  // P-QRS-T complex
  const p = phase;
  let val = 0;

  if (rhythm === 'AFIB') {
    // Fibrillatory baseline, no distinct P wave
    val += Math.sin(tSec * 37) * 0.06 + Math.cos(tSec * 53) * 0.04;
  } else {
    // P wave
    if (p > 0.1 && p < 0.2) {
      val += Math.sin(((p - 0.1) / 0.1) * Math.PI) * 0.14;
    }
  }

  // Q dip
  if (p >= 0.24 && p < 0.27) {
    val -= Math.sin(((p - 0.24) / 0.03) * Math.PI) * 0.16;
  }
  // R spike
  if (p >= 0.27 && p < 0.32) {
    val += Math.sin(((p - 0.27) / 0.05) * Math.PI) * 0.96;
  }
  // S dip
  if (p >= 0.32 && p < 0.36) {
    val -= Math.sin(((p - 0.32) / 0.04) * Math.PI) * 0.24;
  }
  // ST elevation for STEMI
  if (rhythm === 'STEMI' && p >= 0.36 && p < 0.52) {
    val += 0.32;
  }
  // T wave
  if (p >= 0.44 && p < 0.64) {
    val += Math.sin(((p - 0.44) / 0.2) * Math.PI) * (rhythm === 'STEMI' ? 0.42 : 0.26);
  }
  return val;
}

function samplePleth(phase: number, rhythm: MonitorRhythm): number {
  if (rhythm === 'ASYSTOLE' || rhythm === 'VF') return 0;
  // Systolic upstroke + dicrotic notch
  const shifted = (phase + 0.72) % 1;
  if (shifted < 0.28) {
    return Math.sin((shifted / 0.28) * Math.PI * 0.5) * 0.85;
  }
  if (shifted < 0.48) {
    return 0.85 - ((shifted - 0.28) / 0.2) * 0.42;
  }
  if (shifted < 0.62) {
    return 0.43 + Math.sin(((shifted - 0.48) / 0.14) * Math.PI) * 0.14;
  }
  return Math.max(0, 0.43 * (1 - (shifted - 0.62) / 0.38));
}

export const LiveBedsideMonitor: React.FC<LiveBedsideMonitorProps> = ({
  hr,
  rr,
  spo2,
  bp,
  temp,
  rhythm = 'NSR',
  statusLabel = 'Live Telemetry Active',
  statusTone = 'nominal',
  compact = false,
  running = true,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({ hr, rr, spo2, rhythm, running });
  stateRef.current = { hr, rr, spo2, rhythm, running };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const width = 560;
    const height = compact ? 128 : 168;
    const ecgBuf = new Float32Array(width);
    const plethBuf = new Float32Array(width);
    const respBuf = new Float32Array(width);

    let cursorX = 0;
    let beatPhase = 0;
    let respPhase = 0;
    let lastTime = performance.now();

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const { hr: curHr, rr: curRr, rhythm: curRhythm, running: isRunning } = stateRef.current;

      if (isRunning) {
        const pixelsToAdvance = Math.max(1, Math.round(dt * 115));
        const effectiveHr =
          curRhythm === 'ASYSTOLE'
            ? 0
            : curRhythm === 'VT'
            ? Math.max(150, curHr)
            : Math.max(35, Math.min(200, curHr));
        const effectiveRr = Math.max(6, Math.min(48, curRr));

        for (let step = 0; step < pixelsToAdvance; step++) {
          const stepDt = dt / pixelsToAdvance;
          const jitter =
            curRhythm === 'AFIB' ? 0.72 + Math.sin(now * 0.004 + cursorX * 0.05) * 0.35 : 1;
          beatPhase = (beatPhase + (effectiveHr / 60) * stepDt * jitter) % 1;
          respPhase = (respPhase + (effectiveRr / 60) * stepDt) % 1;

          const tSec = now / 1000 + step * stepDt;
          ecgBuf[cursorX] = sampleEcg(beatPhase, curRhythm, tSec);
          plethBuf[cursorX] = samplePleth(beatPhase, curRhythm);
          respBuf[cursorX] = Math.sin(respPhase * Math.PI * 2) * 0.6;
          cursorX = (cursorX + 1) % width;
        }
      }

      // Draw Monitor Background + Grid
      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, width, height);

      ctx.strokeStyle = 'rgba(30, 41, 59, 0.75)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < width; gx += 28) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, height);
        ctx.stroke();
      }
      for (let gy = 0; gy < height; gy += 28) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(width, gy);
        ctx.stroke();
      }

      const drawTrace = (
        buf: Float32Array,
        baselineY: number,
        amp: number,
        color: string,
        label: string
      ) => {
        ctx.fillStyle = color;
        ctx.font = '600 10px "IBM Plex Mono", monospace';
        ctx.fillText(label, 8, baselineY - amp * 0.55);

        ctx.strokeStyle = color;
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        let started = false;
        const gapWidth = 16;

        for (let x = 0; x < width; x++) {
          const distAhead = (x - cursorX + width) % width;
          if (distAhead < gapWidth) {
            started = false;
            continue;
          }
          const y = baselineY - buf[x] * amp;
          if (!started) {
            ctx.moveTo(x, y);
            started = true;
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.stroke();

        // Bright sweep head dot
        const headX = (cursorX - 1 + width) % width;
        const headY = baselineY - buf[headX] * amp;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(headX, headY, 2.4, 0, Math.PI * 2);
        ctx.fill();
      };

      if (compact) {
        drawTrace(ecgBuf, 44, 30, '#34d399', `II · ${curRhythm}`);
        drawTrace(plethBuf, 106, 26, '#38bdf8', 'PLETH');
      } else {
        drawTrace(ecgBuf, 46, 32, '#34d399', `LEAD II · ${curRhythm}`);
        drawTrace(plethBuf, 104, 24, '#38bdf8', 'SpO2 PLETH');
        drawTrace(respBuf, 146, 15, '#facc15', 'RESP');
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);
    return () => window.cancelAnimationFrame(rafId);
  }, [compact]);

  const toneStyle =
    statusTone === 'alert'
      ? 'text-rose-300 border-rose-500/50 bg-rose-950/60'
      : statusTone === 'caution'
      ? 'text-amber-200 border-amber-500/50 bg-amber-950/50'
      : 'text-emerald-300 border-emerald-500/40 bg-emerald-950/40';

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950 text-slate-100 overflow-hidden shadow-sm">
      <div className="px-4 py-2.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-900/90">
        <div className="flex items-center gap-2 text-xs font-mono text-slate-300">
          <Activity className="w-3.5 h-3.5 text-emerald-400" />
          <span>PATIENT TELEMETRY MONITOR</span>
          <span className="text-slate-500">·</span>
          <span className="text-slate-400">25 mm/s</span>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded border text-[11px] font-mono font-semibold ${toneStyle}`}
        >
          {statusTone === 'alert' || statusTone === 'caution' ? (
            <AlertTriangle className="w-3 h-3" />
          ) : (
            <CheckCircle2 className="w-3 h-3" />
          )}
          {statusLabel}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Live Canvas Waveforms */}
        <div className="lg:col-span-8 p-2.5 bg-slate-950 flex items-center">
          <canvas
            ref={canvasRef}
            width={560}
            height={compact ? 128 : 168}
            className="w-full h-auto rounded-lg border border-slate-800/80"
          />
        </div>

        {/* Live Numeric Vital Readouts */}
        <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-slate-800 p-3 grid grid-cols-3 lg:grid-cols-2 gap-2 font-mono bg-slate-900/40">
          <div className="p-2 rounded-lg bg-slate-900 border border-slate-800">
            <p className="text-[10px] text-slate-400">HR (bpm)</p>
            <p className="text-xl font-bold text-emerald-400 tabular-nums">
              {rhythm === 'ASYSTOLE' || rhythm === 'VF' ? '0' : Math.round(hr)}
            </p>
          </div>
          <div className="p-2 rounded-lg bg-slate-900 border border-slate-800">
            <p className="text-[10px] text-slate-400">SpO2 (%)</p>
            <p className="text-xl font-bold text-sky-300 tabular-nums">{Math.round(spo2)}%</p>
          </div>
          <div className="p-2 rounded-lg bg-slate-900 border border-slate-800">
            <p className="text-[10px] text-slate-400">RR (/min)</p>
            <p className="text-xl font-bold text-amber-300 tabular-nums">{Math.round(rr)}</p>
          </div>
          <div className="p-2 rounded-lg bg-slate-900 border border-slate-800">
            <p className="text-[10px] text-slate-400">NIBP</p>
            <p className="text-sm sm:text-base font-bold text-rose-400 tabular-nums mt-0.5">{bp}</p>
          </div>
          <div className="col-span-2 lg:col-span-2 p-2 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between">
            <span className="text-[10px] text-slate-400">TEMP</span>
            <span className="text-sm font-bold text-orange-300 tabular-nums">{temp}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
