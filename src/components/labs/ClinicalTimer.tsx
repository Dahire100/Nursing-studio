import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  CheckCircle2,
  Clock,
  Flag,
  Pause,
  Play,
  RotateCcw,
  Timer,
} from 'lucide-react';

export interface ClinicalTimerPreset {
  label: string;
  seconds: number;
  purpose: string;
}

const DEFAULT_PRESETS: ClinicalTimerPreset[] = [
  { label: '15s', seconds: 15, purpose: 'Pulse / Drip Count (×4)' },
  { label: '30s', seconds: 30, purpose: 'WHO Hand Rub / Pulse (×2)' },
  { label: '60s', seconds: 60, purpose: 'Full Apical Pulse & Resp Rate' },
  { label: '2m', seconds: 120, purpose: 'CPR Cycle / Reassessment' },
];

export interface ClinicalTimerProps {
  procedureLabel?: string;
  defaultPresetSeconds?: number;
  presets?: ClinicalTimerPreset[];
  onComplete?: () => void;
  compact?: boolean;
}

function formatClinicalTime(totalMs: number): string {
  const clamped = Math.max(0, totalMs);
  const totalSeconds = Math.floor(clamped / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const tenths = Math.floor((clamped % 1000) / 100);
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${tenths}`;
}

export const ClinicalTimer: React.FC<ClinicalTimerProps> = ({
  procedureLabel = 'Timed Bedside Procedure',
  defaultPresetSeconds = 60,
  presets = DEFAULT_PRESETS,
  onComplete,
  compact = false,
}) => {
  const [mode, setMode] = useState<'countdown' | 'stopwatch'>('countdown');
  const [targetSeconds, setTargetSeconds] = useState<number>(defaultPresetSeconds);
  const [elapsedMs, setElapsedMs] = useState<number>(0);
  const [status, setStatus] = useState<'idle' | 'running' | 'paused' | 'completed'>('idle');
  const [checkpoints, setCheckpoints] = useState<{ id: number; timeLabel: string; note: string }[]>([]);

  const lastTickRef = useRef<number | null>(null);
  const completedNotifiedRef = useRef<boolean>(false);

  // Sync preset when switching between labs
  useEffect(() => {
    setTargetSeconds(defaultPresetSeconds);
    setElapsedMs(0);
    setStatus('idle');
    setCheckpoints([]);
    completedNotifiedRef.current = false;
  }, [defaultPresetSeconds, procedureLabel]);

  useEffect(() => {
    if (status !== 'running') {
      lastTickRef.current = null;
      return;
    }

    lastTickRef.current = performance.now();
    const intervalId = window.setInterval(() => {
      const now = performance.now();
      const delta = lastTickRef.current !== null ? now - lastTickRef.current : 100;
      lastTickRef.current = now;

      setElapsedMs((prev) => {
        const next = prev + delta;
        if (mode === 'countdown' && next >= targetSeconds * 1000) {
          setStatus('completed');
          if (!completedNotifiedRef.current) {
            completedNotifiedRef.current = true;
            onComplete?.();
          }
          return targetSeconds * 1000;
        }
        return next;
      });
    }, 100);

    return () => window.clearInterval(intervalId);
  }, [status, mode, targetSeconds, onComplete]);

  const handleStartOrResume = () => {
    if (status === 'completed') {
      setElapsedMs(0);
      completedNotifiedRef.current = false;
    }
    setStatus('running');
  };

  const handlePause = () => {
    if (status === 'running') {
      setStatus('paused');
    }
  };

  const handleReset = () => {
    setStatus('idle');
    setElapsedMs(0);
    setCheckpoints([]);
    completedNotifiedRef.current = false;
  };

  const handleSelectPreset = (seconds: number) => {
    setMode('countdown');
    setTargetSeconds(seconds);
    setElapsedMs(0);
    setStatus('idle');
    setCheckpoints([]);
    completedNotifiedRef.current = false;
  };

  const handleSwitchMode = (nextMode: 'countdown' | 'stopwatch') => {
    setMode(nextMode);
    setElapsedMs(0);
    setStatus('idle');
    setCheckpoints([]);
    completedNotifiedRef.current = false;
  };

  const handleRecordCheckpoint = () => {
    const timeLabel = formatClinicalTime(elapsedMs);
    const stepNum = checkpoints.length + 1;
    setCheckpoints((prev) => [
      { id: Date.now(), timeLabel, note: `Checkpoint ${stepNum}` },
      ...prev.slice(0, 4),
    ]);
  };

  const remainingMs = Math.max(0, targetSeconds * 1000 - elapsedMs);
  const displayMs = mode === 'countdown' ? remainingMs : elapsedMs;
  const progressPct =
    mode === 'countdown'
      ? Math.min(100, Math.round((elapsedMs / Math.max(1, targetSeconds * 1000)) * 100))
      : Math.min(100, Math.round(((elapsedMs % 60000) / 60000) * 100));

  const activePreset = presets.find((p) => p.seconds === targetSeconds);

  const statusText =
    status === 'running'
      ? 'Timing Active'
      : status === 'paused'
      ? 'Paused'
      : status === 'completed'
      ? 'Interval Complete'
      : 'Ready';

  return (
    <div
      className={`rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 ${
        compact ? 'p-3.5 space-y-3' : 'p-4 sm:p-5 space-y-4'
      }`}
    >
      {/* Top Row: Procedure Title & Mode Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Timer className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
              Clinical Procedure Timer · {procedureLabel}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {mode === 'countdown'
                ? activePreset
                  ? `${activePreset.purpose} (${targetSeconds}s)`
                  : `Countdown (${targetSeconds}s)`
                : 'Continuous procedure stopwatch'}
            </p>
          </div>
        </div>

        <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-0.5 text-[11px] font-semibold">
          <button
            type="button"
            onClick={() => handleSwitchMode('countdown')}
            className={`px-2.5 py-1 rounded-md transition-colors whitespace-nowrap ${
              mode === 'countdown'
                ? 'bg-teal-700 text-white'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Countdown
          </button>
          <button
            type="button"
            onClick={() => handleSwitchMode('stopwatch')}
            className={`px-2.5 py-1 rounded-md transition-colors whitespace-nowrap ${
              mode === 'stopwatch'
                ? 'bg-teal-700 text-white'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Stopwatch
          </button>
        </div>
      </div>

      {/* Main Digital Readout + Primary Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-baseline gap-3">
          <span
            className={`font-mono font-bold tracking-tight tabular-nums ${
              compact ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-4xl'
            } ${
              status === 'completed'
                ? 'text-emerald-700 dark:text-emerald-400'
                : status === 'running'
                ? 'text-teal-700 dark:text-teal-300'
                : 'text-slate-900 dark:text-slate-50'
            }`}
          >
            {formatClinicalTime(displayMs)}
          </span>
          <span
            className={`text-xs font-medium inline-flex items-center gap-1 ${
              status === 'completed'
                ? 'text-emerald-700 dark:text-emerald-400'
                : status === 'running'
                ? 'text-teal-700 dark:text-teal-400'
                : status === 'paused'
                ? 'text-amber-700 dark:text-amber-400'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            {status === 'completed' ? (
              <CheckCircle2 className="w-3.5 h-3.5" />
            ) : (
              <Clock className="w-3.5 h-3.5" />
            )}
            {statusText}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {status === 'running' ? (
            <button
              type="button"
              onClick={handlePause}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-amber-600 hover:bg-amber-700 text-white transition-colors whitespace-nowrap"
            >
              <Pause className="w-3.5 h-3.5" />
              Pause
            </button>
          ) : (
            <button
              type="button"
              onClick={handleStartOrResume}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-teal-700 hover:bg-teal-800 text-white transition-colors whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              {status === 'paused' ? 'Resume' : status === 'completed' ? 'Restart' : 'Start'}
            </button>
          )}

          <button
            type="button"
            onClick={handleRecordCheckpoint}
            disabled={elapsedMs === 0}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-teal-500 disabled:opacity-40 transition-colors whitespace-nowrap"
          >
            <Flag className="w-3.5 h-3.5" />
            Mark Time
          </button>

          <button
            type="button"
            onClick={handleReset}
            disabled={elapsedMs === 0 && status === 'idle'}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Smooth Progress Strip */}
      <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
        <motion.div
          className={`h-full origin-left ${
            status === 'completed'
              ? 'bg-emerald-600 dark:bg-emerald-500'
              : status === 'paused'
              ? 'bg-amber-500'
              : 'bg-teal-600 dark:bg-teal-400'
          }`}
          initial={false}
          animate={{ scaleX: progressPct / 100 }}
          transition={{ duration: 0.12, ease: 'linear' }}
        />
      </div>

      {/* Clinical Interval Presets & Checkpoints */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
        {mode === 'countdown' ? (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-slate-500 dark:text-slate-400 mr-1">
              Intervals:
            </span>
            {presets.map((preset) => (
              <button
                key={preset.seconds}
                type="button"
                onClick={() => handleSelectPreset(preset.seconds)}
                title={preset.purpose}
                className={`px-2.5 py-1 rounded-md text-xs font-mono font-semibold border transition-colors whitespace-nowrap ${
                  targetSeconds === preset.seconds
                    ? 'bg-slate-900 dark:bg-slate-100 border-slate-900 dark:border-slate-100 text-white dark:text-slate-900'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-teal-500'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        ) : (
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Track total duration for multi-step aseptic or bedside procedures.
          </span>
        )}

        {checkpoints.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-slate-600 dark:text-slate-300 tabular-nums">
            {checkpoints.slice(0, 3).map((cp) => (
              <span key={cp.id}>
                {cp.note}: {cp.timeLabel}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
