import React, { useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, Pill, ScanLine, ShieldAlert, Sparkles } from 'lucide-react';

const MED_ORDERS = [
  { drug: 'Ceftriaxone 600 mg IV', concentration: '250 mg / mL', targetMl: 2.4 },
  { drug: 'Ondansetron 6 mg IV', concentration: '2 mg / mL', targetMl: 3.0 },
  { drug: 'Ketorolac 30 mg IM', concentration: '30 mg / mL', targetMl: 1.0 },
];

const MED_RIGHTS = [
  'Right Patient (2 Identifiers)',
  'Right Medication (3 Label Checks)',
  'Right Dose (Math Verified)',
  'Right Route (IV / IM / PO)',
  'Right Time & Frequency',
  'Right Documentation (After Giving)',
];

export const MedicationRightsVisualizer: React.FC = () => {
  const [orderIdx, setOrderIdx] = useState(0);
  const [drawnMl, setDrawnMl] = useState(1.2);
  const [bubblesCleared, setBubblesCleared] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [verifiedRights, setVerifiedRights] = useState<number[]>([0, 1]);

  const order = MED_ORDERS[orderIdx];
  const doseAccurate = Math.abs(drawnMl - order.targetMl) <= 0.1;

  const handleScanBarcode = () => {
    setScanning(true);
    window.setTimeout(() => {
      setScanning(false);
      setVerifiedRights([0, 1, 2, 3, 4, 5]);
    }, 1100);
  };

  const toggleRight = (idx: number) => {
    setVerifiedRights((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const fillWidthPct = (drawnMl / 5) * 100;
  const targetMarkerPct = (order.targetMl / 5) * 100;

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/90 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Pill className="w-4 h-4 text-teal-600 dark:text-teal-400" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100">
            Animated Syringe Aspiration &amp; Barcode MAR Safety Visualizer
          </h3>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {MED_ORDERS.map((o, idx) => (
            <button
              key={o.drug}
              type="button"
              onClick={() => {
                setOrderIdx(idx);
                setDrawnMl(0.8);
                setBubblesCleared(false);
              }}
              className={`px-2.5 py-1 rounded text-[11px] font-semibold border transition-colors ${
                orderIdx === idx
                  ? 'bg-teal-700 border-teal-700 text-white'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              {o.drug.split(' ')[0]} ({o.targetMl} mL)
            </button>
          ))}
        </div>
      </div>

      <div className="p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Animated Syringe Barrel & Meniscus Draw */}
        <div className="lg:col-span-7 space-y-4">
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-4 text-slate-100">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <span className="text-teal-300 font-bold">
                ORDER: {order.drug} ({order.concentration})
              </span>
              <span
                className={`font-bold tabular-nums ${
                  doseAccurate ? 'text-emerald-400' : 'text-amber-300'
                }`}
              >
                Target: {order.targetMl.toFixed(1)} mL · Drawn: {drawnMl.toFixed(1)} mL
              </span>
            </div>

            {/* Interactive Graduated 5 mL Syringe Visual */}
            <div className="relative pt-5 pb-2">
              {/* Target Marker Pin */}
              <div
                className="absolute top-0 -translate-x-1/2 flex flex-col items-center pointer-events-none"
                style={{ left: `${targetMarkerPct}%` }}
              >
                <span className="text-[10px] font-mono font-bold text-emerald-400 whitespace-nowrap">
                  ▼ {order.targetMl.toFixed(1)} mL
                </span>
              </div>

              <div className="h-14 rounded-lg border-2 border-slate-500 bg-slate-900 relative overflow-hidden flex items-center">
                {/* Animated Liquid Fill */}
                <motion.div
                  className="h-full bg-teal-500/45 relative border-r-[6px] border-slate-200"
                  animate={{ width: `${fillWidthPct}%` }}
                  transition={{ type: 'spring', stiffness: 150, damping: 18 }}
                >
                  {/* Floating Air Bubbles (disappear when user taps Expel Air) */}
                  {!bubblesCleared && drawnMl > 0.4 && (
                    <>
                      {[20, 48, 72].map((leftPct, i) => (
                        <motion.span
                          key={i}
                          className="absolute top-2 w-2.5 h-2.5 rounded-full bg-white/75 border border-sky-200"
                          style={{ left: `${leftPct}%` }}
                          animate={{ y: [0, 6, 0], x: [0, 3, 0] }}
                          transition={{ duration: 1.4 + i * 0.3, repeat: Infinity }}
                        />
                      ))}
                    </>
                  )}
                </motion.div>

                {/* Graduation Tick Marks */}
                <div className="absolute inset-0 flex justify-between px-3 items-end pb-1 pointer-events-none text-[10px] font-mono text-slate-300">
                  {[0, 1, 2, 3, 4, 5].map((n) => (
                    <span key={n}>{n} mL</span>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="flex-1 min-w-[180px] space-y-1 text-xs">
                <span className="text-slate-400 font-mono block">
                  Pull Plunger to Eye-Level Meniscus ({drawnMl.toFixed(1)} mL)
                </span>
                <input
                  type="range"
                  min={0.2}
                  max={5}
                  step={0.1}
                  value={drawnMl}
                  onChange={(e) => setDrawnMl(Number(e.target.value))}
                  className="w-full accent-teal-400"
                />
              </label>

              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={() => setBubblesCleared(true)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                  bubblesCleared
                    ? 'border-emerald-500/60 bg-emerald-950/60 text-emerald-300'
                    : 'border-sky-500 bg-sky-600 hover:bg-sky-500 text-white'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                {bubblesCleared ? '✓ Air Bubbles Expelled' : 'Tap Barrel & Expel Air'}
              </motion.button>
            </div>

            <div
              className={`p-2.5 rounded-lg text-xs font-medium flex items-center gap-2 ${
                doseAccurate && bubblesCleared
                  ? 'bg-emerald-950/60 border border-emerald-500/50 text-emerald-200'
                  : 'bg-slate-900 border border-slate-800 text-slate-300'
              }`}
            >
              {doseAccurate && bubblesCleared ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>
                    Syringe verified: {drawnMl.toFixed(1)} mL aligned flush at meniscus with zero air pockets.
                  </span>
                </>
              ) : (
                <>
                  <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>
                    {!doseAccurate
                      ? `Adjust plunger to ${order.targetMl.toFixed(1)} mL (±0.1 mL tolerance).`
                      : 'Tap syringe barrel to dislodge and expel air bubbles before administration.'}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right: Animated Barcode MAR Laser Scan & Rights Checklist */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
              Barcode MAR &amp; 6 Rights
            </span>
            <button
              type="button"
              onClick={handleScanBarcode}
              disabled={scanning}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-teal-700 hover:bg-teal-800 text-white disabled:opacity-60"
            >
              <ScanLine className="w-3.5 h-3.5" />
              {scanning ? 'Scanning...' : 'Scan Wristband + Vial'}
            </button>
          </div>

          {/* Animated Barcode Laser Sweep Box */}
          <div className="relative h-12 rounded-lg bg-slate-950 border border-slate-800 overflow-hidden flex items-center justify-center px-3">
            <div className="flex items-center gap-1 opacity-75">
              {[2, 4, 1, 3, 2, 1, 4, 2, 3, 1, 2, 4, 2, 1, 3, 2, 4].map((w, i) => (
                <span key={i} className="h-7 bg-slate-200 inline-block" style={{ width: `${w * 2}px` }} />
              ))}
            </div>
            {scanning && (
              <motion.div
                className="absolute inset-y-0 w-1 bg-rose-500 shadow-[0_0_12px_#f43f5e]"
                initial={{ left: '5%' }}
                animate={{ left: ['5%', '95%', '5%'] }}
                transition={{ duration: 0.9, ease: 'easeInOut' }}
              />
            )}
          </div>

          <div className="space-y-1.5">
            {MED_RIGHTS.map((label, idx) => {
              const checked = verifiedRights.includes(idx);
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => toggleRight(idx)}
                  className={`w-full text-left px-3 py-1.5 rounded-lg border text-xs flex items-center justify-between transition-colors ${
                    checked
                      ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200 font-medium'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <span>{label}</span>
                  <CheckCircle2
                    className={`w-3.5 h-3.5 ${checked ? 'text-emerald-600' : 'text-slate-300 dark:text-slate-700'}`}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
