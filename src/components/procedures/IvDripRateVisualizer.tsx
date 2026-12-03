import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { AlertTriangle, CheckCircle2, ChevronLeft, ChevronRight, Droplets, Pause, Play, RotateCcw, Timer } from 'lucide-react';
import { Stage3DWrapper } from '../animations/Stage3DWrapper';

type IvSiteState = 'patent' | 'infiltration' | 'phlebitis';

interface PresetOrder {
  label: string;
  volumeMl: number;
  hours: number;
  dropFactor: 10 | 15 | 20 | 60;
}

const PRESET_ORDERS: PresetOrder[] = [
  { label: '1,000 mL NS / 8h (15 gtt/mL)', volumeMl: 1000, hours: 8, dropFactor: 15 },
  { label: '500 mL RL / 4h (20 gtt/mL)', volumeMl: 500, hours: 4, dropFactor: 20 },
  { label: '100 mL Abx / 1h (10 gtt/mL)', volumeMl: 100, hours: 1, dropFactor: 10 },
  { label: 'Pediatric 250 mL / 6h (60 micro)', volumeMl: 250, hours: 6, dropFactor: 60 },
];

export const IvDripRateVisualizer: React.FC = () => {
  const [volumeMl, setVolumeMl] = useState<number>(1000);
  const [hours, setHours] = useState<number>(8);
  const [dropFactor, setDropFactor] = useState<10 | 15 | 20 | 60>(15);
  const [playing, setPlaying] = useState<boolean>(true);
  const [siteState, setSiteState] = useState<IvSiteState>('patent');

  // Bedside 15-second drop counter trainer
  const [countingActive, setCountingActive] = useState(false);
  const [countdownSec, setCountdownSec] = useState(15);
  const [dropsCounted, setDropsCounted] = useState(0);
  const [dropCycleKey, setDropCycleKey] = useState(0);

  const totalMinutes = Math.max(15, hours * 60);
  const exactGttPerMin = (volumeMl * dropFactor) / totalMinutes;
  const roundedGttPerMin = Math.max(1, Math.round(exactGttPerMin));
  const mlPerHour = Math.round((volumeMl / hours) * 10) / 10;

  // Cap visual fall speed cleanly for smooth 60fps legibility while remaining proportional
  const effectiveGtt = siteState === 'infiltration' ? Math.max(6, Math.round(roundedGttPerMin * 0.35)) : roundedGttPerMin;
  const dropDurationSec = Math.max(0.28, Math.min(2.4, 60 / Math.max(10, effectiveGtt)));
  const clampOpenRatio = Math.min(1, Math.max(0.15, effectiveGtt / 90));

  useEffect(() => {
    if (!playing) return;
    const interval = window.setInterval(() => {
      setDropCycleKey((k) => k + 1);
      if (countingActive) {
        setDropsCounted((c) => c + 1);
      }
    }, Math.round(dropDurationSec * 1000));
    return () => window.clearInterval(interval);
  }, [playing, dropDurationSec, countingActive]);

  useEffect(() => {
    if (!countingActive) return;
    if (countdownSec <= 0) {
      setCountingActive(false);
      return;
    }
    const t = window.setTimeout(() => setCountdownSec((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [countingActive, countdownSec]);

  const startDropCountCheck = () => {
    setDropsCounted(0);
    setCountdownSec(15);
    setPlaying(true);
    setCountingActive(true);
  };

  const applyPreset = (p: PresetOrder) => {
    setVolumeMl(p.volumeMl);
    setHours(p.hours);
    setDropFactor(p.dropFactor);
    setSiteState('patent');
  };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 overflow-hidden">
      {/* Header Bar */}
      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/90 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Droplets className="w-4 h-4 text-sky-600 dark:text-sky-400" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100">
            Interactive IV Drip Rate &amp; Infusion Set Visualizer
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-teal-700 hover:bg-teal-800 text-white"
          >
            {playing ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3 fill-current" />}
            {playing ? 'Pause Flow' : 'Resume Flow'}
          </button>
          <button
            type="button"
            onClick={startDropCountCheck}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-teal-500"
          >
            <Timer className="w-3 h-3" />
            {countingActive ? `Counting (${countdownSec}s): ${dropsCounted} gtt` : '15s Drop Check'}
          </button>
        </div>
      </div>

      {/* Main Two-Zone Sandbox */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Animated 3D SVG IV Bag, Drip Chamber, Roller Clamp & Peripheral Vein */}
        <div className="lg:col-span-5 bg-slate-950 p-4 flex flex-col items-center justify-between border-b lg:border-b-0 lg:border-r border-slate-800">
          <Stage3DWrapper className="w-full flex justify-center">
          <svg
            viewBox="0 0 260 340"
            className="w-full max-w-[260px] h-auto select-none"
            role="img"
            aria-label="Animated IV bag, drip chamber, roller clamp, and vein infusion"
          >
            {/* IV Pole Hook */}
            <path d="M 130 4 L 130 22 M 120 12 Q 130 4 140 12" fill="none" stroke="#64748b" strokeWidth="2.5" strokeLinecap="round" />

            {/* IV Fluid Bag */}
            <rect x="74" y="22" width="112" height="106" rx="18" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
            {/* Animated Fluid Volume inside bag */}
            <clipPath id="ivBagClip">
              <rect x="78" y="26" width="104" height="98" rx="14" />
            </clipPath>
            <g clipPath="url(#ivBagClip)">
              <motion.rect
                x="76"
                width="108"
                height="104"
                fill="#0284c7"
                fillOpacity="0.45"
                animate={{
                  y: playing ? [38, 66, 38] : 46,
                }}
                transition={{
                  duration: Math.max(8, hours * 2),
                  repeat: Infinity,
                  ease: 'linear',
                }}
              />
              {/* Rising air bubbles inside IV bag */}
              {playing && [96, 128, 152].map((bx, i) => (
                <motion.circle
                  key={`bub-${i}`}
                  cx={bx}
                  r="2.2"
                  fill="#bae6fd"
                  fillOpacity="0.65"
                  animate={{ cy: [120, 44], opacity: [0.8, 0] }}
                  transition={{ duration: 3 + i * 0.7, repeat: Infinity, delay: i * 0.8 }}
                />
              ))}
            </g>
            {/* Volume Markings */}
            <text x="130" y="58" textAnchor="middle" fontSize="11" fontWeight="700" fill="#e0f2fe" fontFamily="monospace">
              {volumeMl} mL
            </text>
            <text x="130" y="74" textAnchor="middle" fontSize="8.5" fill="#7dd3fc" fontFamily="monospace">
              0.9% NaCl / IV
            </text>
            <text x="130" y="108" textAnchor="middle" fontSize="8.5" fill="#94a3b8" fontFamily="monospace">
              Set: {dropFactor} gtt/mL
            </text>

            {/* Spike */}
            <path d="M 122 128 L 138 128 L 135 142 L 125 142 Z" fill="#94a3b8" />

            {/* Drip Chamber */}
            <rect x="104" y="142" width="52" height="84" rx="14" fill="#0f172a" stroke="#7dd3fc" strokeWidth="1.8" />
            {/* Microdrip needle nozzle vs Macrodrip nozzle */}
            {dropFactor === 60 ? (
              <line x1="130" y1="142" x2="130" y2="160" stroke="#e2e8f0" strokeWidth="1.5" />
            ) : (
              <path d="M 126 142 L 134 142 L 132 156 L 128 156 Z" fill="#cbd5e1" />
            )}

            {/* Fluid Pool at bottom of Drip Chamber */}
            <rect x="106" y="198" width="48" height="26" rx="10" fill="#0ea5e9" fillOpacity="0.65" />

            {/* Physically Falling Teardrop Animation */}
            {playing && (
              <motion.g
                key={`drop-${dropCycleKey}`}
                initial={{ y: 155, scale: 0.75, opacity: 1 }}
                animate={{ y: 198, scale: 1.05, opacity: [1, 1, 0.2] }}
                transition={{ duration: Math.min(0.65, dropDurationSec * 0.85), ease: 'easeIn' }}
              >
                <path
                  d="M 130 0 C 134 5, 134 10, 130 10 C 126 10, 126 5, 130 0 Z"
                  fill="#38bdf8"
                />
              </motion.g>
            )}

            {/* Splash Ripple Ring on Liquid Surface */}
            {playing && (
              <motion.ellipse
                key={`rip-${dropCycleKey}`}
                cx="130"
                cy="201"
                fill="none"
                stroke="#7dd3fc"
                strokeWidth="1.2"
                initial={{ rx: 2, ry: 0.8, opacity: 0.9 }}
                animate={{ rx: 16, ry: 4, opacity: 0 }}
                transition={{
                  delay: Math.min(0.55, dropDurationSec * 0.72),
                  duration: 0.35,
                }}
              />
            )}

            {/* Lower IV Tubing */}
            <line x1="130" y1="226" x2="130" y2="294" stroke="#38bdf8" strokeWidth="4" strokeOpacity="0.55" />

            {/* Interactive Roller Clamp visually compressing tubing */}
            <g transform="translate(106, 240)">
              <rect x="0" y="0" width="48" height="32" rx="6" fill="#1e293b" stroke="#64748b" strokeWidth="1.5" />
              <motion.circle
                cy="16"
                r="9"
                fill="#0d9488"
                stroke="#99f6e4"
                strokeWidth="1.5"
                animate={{ cx: 14 + clampOpenRatio * 20 }}
                transition={{ type: 'spring', stiffness: 160, damping: 16 }}
              />
              <text x="54" y="14" fontSize="8" fill="#94a3b8" fontFamily="monospace">ROLLER</text>
              <text x="54" y="25" fontSize="8" fill="#5eead4" fontFamily="monospace">CLAMP</text>
            </g>

            {/* Flowing Fluid Pulses into Vein Catheter */}
            {playing && [0, 0.5].map((off) => (
              <motion.circle
                key={`flow-${off}`}
                cx="130"
                r="3"
                fill="#7dd3fc"
                animate={{ cy: [228, 294], opacity: [1, 0.3] }}
                transition={{ duration: Math.max(0.5, dropDurationSec * 1.4), repeat: Infinity, delay: off * dropDurationSec }}
              />
            ))}

            {/* Peripheral IV Site & Vein */}
            <rect
              x="28"
              y="294"
              width="204"
              height="38"
              rx="10"
              fill={
                siteState === 'phlebitis'
                  ? '#7f1d1d'
                  : siteState === 'infiltration'
                  ? '#1e3a5f'
                  : '#0f172a'
              }
              stroke={
                siteState === 'phlebitis'
                  ? '#f87171'
                  : siteState === 'infiltration'
                  ? '#60a5fa'
                  : '#334155'
              }
              strokeWidth="1.5"
            />
            <line x1="42" y1="313" x2="218" y2="313" stroke="#0284c7" strokeWidth="8" strokeOpacity="0.45" strokeLinecap="round" />
            {/* Swelling or Redness Overlay */}
            {siteState === 'infiltration' && (
              <motion.ellipse
                cx="130"
                cy="313"
                rx="38"
                ry="14"
                fill="#93c5fd"
                fillOpacity="0.35"
                animate={{ scale: [1, 1.12, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                style={{ transformOrigin: '130px 313px' }}
              />
            )}
            <text x="130" y="317" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#f8fafc" fontFamily="monospace">
              {siteState === 'patent'
                ? 'PATENT PERIPHERAL VEIN'
                : siteState === 'infiltration'
                ? 'INFILTRATION: COOL & SWOLLEN'
                : 'PHLEBITIS: RED, WARM & TENDER'}
            </text>
          </svg>
          </Stage3DWrapper>

          {/* IV Site Complication Simulator Toggle */}
          <div className="w-full pt-2 flex flex-wrap justify-center gap-1.5">
            {(
              [
                ['patent', 'Patent Site'],
                ['infiltration', 'Infiltration'],
                ['phlebitis', 'Phlebitis'],
              ] as const
            ).map(([st, label]) => (
              <button
                key={st}
                type="button"
                onClick={() => setSiteState(st)}
                className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors ${
                  siteState === st
                    ? st === 'patent'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-rose-600 text-white'
                    : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Right: Interactive Formula Deck, Sliders & Live Readouts */}
        <div className="lg:col-span-7 p-4 sm:p-5 space-y-5">
          {/* Quick Clinical Order Presets */}
          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Clinical Order Presets
            </p>
            <div className="flex flex-wrap gap-1.5">
              {PRESET_ORDERS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => applyPreset(p)}
                  className="px-2.5 py-1 rounded-md text-xs font-medium border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-teal-500 transition-colors"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Live Formula Output Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <motion.div
              key={roundedGttPerMin}
              initial={{ scale: 0.97 }}
              animate={{ scale: 1 }}
              className="p-3.5 rounded-xl bg-teal-50 dark:bg-teal-950/50 border border-teal-200 dark:border-teal-800"
            >
              <p className="text-[11px] font-semibold uppercase text-teal-800 dark:text-teal-300">
                Gravity Drip Rate
              </p>
              <p className="text-3xl font-bold font-mono text-teal-900 dark:text-teal-100 tabular-nums mt-0.5">
                {roundedGttPerMin} <span className="text-sm font-semibold">gtt/min</span>
              </p>
              <p className="text-[11px] font-mono text-teal-700 dark:text-teal-300 mt-1 tabular-nums">
                ({volumeMl} × {dropFactor}) ÷ ({hours} × 60) = {exactGttPerMin.toFixed(1)}
              </p>
            </motion.div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <p className="text-[11px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                Infusion Pump Rate
              </p>
              <p className="text-3xl font-bold font-mono text-slate-900 dark:text-slate-100 tabular-nums mt-0.5">
                {mlPerHour} <span className="text-sm font-semibold">mL/hr</span>
              </p>
              <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                {volumeMl} mL ÷ {hours} hr · ≈ {Math.max(1, Math.round(roundedGttPerMin / 4))} drops / 15 sec
              </p>
            </div>
          </div>

          {/* Labeled Parameter Sliders */}
          <div className="space-y-3.5">
            <label className="block space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="font-semibold text-slate-700 dark:text-slate-300">Total Volume to Infuse</span>
                <span className="font-mono font-bold text-teal-700 dark:text-teal-400 tabular-nums">
                  {volumeMl} mL
                </span>
              </div>
              <input
                type="range"
                min={100}
                max={1500}
                step={50}
                value={volumeMl}
                onChange={(e) => setVolumeMl(Number(e.target.value))}
                className="w-full accent-teal-600"
              />
            </label>

            <label className="block space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="font-semibold text-slate-700 dark:text-slate-300">Infusion Duration</span>
                <span className="font-mono font-bold text-teal-700 dark:text-teal-400 tabular-nums">
                  {hours} {hours === 1 ? 'hour' : 'hours'} ({totalMinutes} min)
                </span>
              </div>
              <input
                type="range"
                min={0.5}
                max={12}
                step={0.5}
                value={hours}
                onChange={(e) => setHours(Number(e.target.value))}
                className="w-full accent-teal-600"
              />
            </label>

            <div className="space-y-1.5 text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-300 block">
                IV Tubing Drop Factor
              </span>
              <div className="grid grid-cols-4 gap-2">
                {([10, 15, 20, 60] as const).map((df) => (
                  <button
                    key={df}
                    type="button"
                    onClick={() => setDropFactor(df)}
                    className={`py-2 rounded-lg font-mono text-xs font-semibold border transition-colors ${
                      dropFactor === df
                        ? 'bg-teal-700 border-teal-700 text-white'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {df} {df === 60 ? 'micro' : 'gtt'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Site Safety Callout */}
          <div
            className={`p-3 rounded-lg border text-xs flex items-start gap-2 ${
              siteState === 'patent'
                ? 'border-emerald-200 dark:border-emerald-900 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-950 dark:text-emerald-200'
                : 'border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-950 dark:text-rose-100'
            }`}
          >
            {siteState === 'patent' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            )}
            <p className="leading-relaxed">
              {siteState === 'patent'
                ? 'Site patent, non-tender, dressing dry & intact. Re-verify gravity drip count after any limb position change.'
                : siteState === 'infiltration'
                ? 'Infiltration Alert: Fluid leaking into extravascular tissue (cool, pale, swollen, slowed drip). STOP infusion immediately, remove IV catheter, elevate limb, apply appropriate compress, and restart at a new proximal/opposite-arm site.'
                : 'Phlebitis Alert: Venous inflammation (erythema, warmth, palpable venous cord, pain). STOP infusion immediately, discontinue cannula, apply warm moist compress, document VIP score, and notify provider if purulent.'}
            </p>
          </div>

          {!countingActive && dropsCounted > 0 && (
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
              <span className="text-slate-700 dark:text-slate-300 font-mono">
                15-Sec Count Result: <strong>{dropsCounted} drops</strong> × 4 ={' '}
                <strong>{dropsCounted * 4} gtt/min</strong> (Target: {roundedGttPerMin} gtt/min)
              </span>
              <button
                type="button"
                onClick={() => setDropsCounted(0)}
                className="text-slate-500 hover:text-slate-900 dark:hover:text-white"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Bottom Guided Step Controls */}
          <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
            <button
              type="button"
              disabled={siteState === 'patent'}
              onClick={() => setSiteState(siteState === 'phlebitis' ? 'infiltration' : 'patent')}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-semibold border border-slate-700 text-slate-200 hover:bg-slate-800 disabled:opacity-40"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              Previous Step
            </button>
            <span className="text-[11px] font-mono text-teal-300">
              {siteState === 'patent'
                ? 'Step 1/3 · Patent Flow'
                : siteState === 'infiltration'
                ? 'Step 2/3 · Infiltration Alert'
                : 'Step 3/3 · Phlebitis Alert'}
            </span>
            <button
              type="button"
              onClick={() =>
                setSiteState(
                  siteState === 'patent'
                    ? 'infiltration'
                    : siteState === 'infiltration'
                    ? 'phlebitis'
                    : 'patent'
                )
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg font-semibold bg-teal-600 hover:bg-teal-500 text-white"
            >
              {siteState === 'phlebitis' ? 'Restart' : 'Next Step'}
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
