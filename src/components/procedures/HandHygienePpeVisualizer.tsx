import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Pause, Play, ShieldCheck, Sparkles } from 'lucide-react';

const WHO_HAND_STEPS = [
  { step: 1, title: 'Palm to Palm', detail: 'Apply palmful of ABHR or soap; rub palms together in circular strokes.' },
  { step: 2, title: 'Dorsum & Interlaced', detail: 'Right palm over left dorsum with interlaced fingers, then switch hands.' },
  { step: 3, title: 'Palm to Palm Interlaced', detail: 'Rub palm to palm with fingers spread and interlaced to reach interdigital webs.' },
  { step: 4, title: 'Backs of Fingers', detail: 'Cup backs of fingers against opposing palms with fingers interlocked.' },
  { step: 5, title: 'Rotational Thumb Rub', detail: 'Clasp left thumb in right palm and rotate thoroughly, then switch thumbs.' },
  { step: 6, title: 'Fingertips & Nails', detail: 'Rub rotational fingertips backward and forward in opposite palm until dry (20–30 s).' },
];

const PPE_DONNING = [
  { key: 'gown', label: '1. Isolation Gown', zone: 'Covers torso & wrists; tie securely at neck and waist.' },
  { key: 'mask', label: '2. Mask / N95 Respirator', zone: 'Mold nosebridge firmly & perform user seal check.' },
  { key: 'goggles', label: '3. Goggles / Face Shield', zone: 'Protects conjunctiva from splash & droplet exposure.' },
  { key: 'gloves', label: '4. Gloves (Last)', zone: 'Pull cuffs smoothly over gown wrists leaving zero exposed skin.' },
];

const PPE_DOFFING = [
  { key: 'gloves', label: '1. Remove Gloves (Most Contaminated)', zone: 'Glove-to-glove, skin-to-skin peel without snapping.' },
  { key: 'goggles', label: '2. Remove Goggles / Shield', zone: 'Grasp clean rear headband/earpieces only—never touch front shield.' },
  { key: 'gown', label: '3. Roll Gown Inside-Out', zone: 'Unfasten ties, peel away from shoulders folding contaminated exterior inward.' },
  { key: 'mask', label: '4. Remove Mask Outside Room + Hand Hygiene', zone: 'Handle bottom then top straps only; immediately perform WHO hand hygiene.' },
];

export const HandHygienePpeVisualizer: React.FC = () => {
  const [tab, setTab] = useState<'hand-hygiene' | 'donning' | 'doffing'>('hand-hygiene');
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(true);

  const totalSteps = tab === 'hand-hygiene' ? WHO_HAND_STEPS.length : 4;

  useEffect(() => {
    setStepIdx(0);
  }, [tab]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setStepIdx((prev) => (prev + 1) % totalSteps);
    }, 2400);
    return () => window.clearInterval(id);
  }, [playing, totalSteps]);

  const microbialLoadPct =
    tab === 'hand-hygiene' ? Math.max(0, Math.round(100 - ((stepIdx + 1) / 6) * 100)) : 0;

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/90 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-teal-600 dark:text-teal-400" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100">
            Animated WHO Hand Hygiene &amp; PPE Sequencing Studio
          </h3>
        </div>
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-teal-700 hover:bg-teal-800 text-white"
        >
          {playing ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3 fill-current" />}
          {playing ? 'Pause' : 'Play Sequence'}
        </button>
      </div>

      {/* Mode Switcher */}
      <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-800 flex flex-wrap gap-1.5">
        {(
          [
            ['hand-hygiene', 'WHO 6-Step Hand Hygiene'],
            ['donning', 'PPE Donning Order (Put On)'],
            ['doffing', 'PPE Doffing Order (Safe Removal)'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
              tab === id
                ? 'bg-teal-700 border-teal-700 text-white'
                : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        {/* Left: Animated Visual Canvas */}
        <div className="lg:col-span-5 rounded-xl bg-slate-950 border border-slate-800 p-4 flex flex-col items-center space-y-3">
          {tab === 'hand-hygiene' ? (
            <>
              <div className="w-full flex items-center justify-between text-[11px] font-mono">
                <span className="text-teal-300">WHO STEP {stepIdx + 1}/6</span>
                <span className={microbialLoadPct === 0 ? 'text-emerald-400 font-bold' : 'text-amber-300'}>
                  Transient Flora: {microbialLoadPct}%
                </span>
              </div>

              <svg viewBox="0 0 240 170" className="w-full max-w-[240px] h-40">
                {/* Animated Friction Hands */}
                <motion.g
                  animate={{
                    x: stepIdx % 2 === 0 ? [-6, 6, -6] : [0, 0, 0],
                    rotate: stepIdx === 4 || stepIdx === 5 ? [-8, 8, -8] : 0,
                  }}
                  transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
                  style={{ transformOrigin: '105px 88px' }}
                >
                  <rect x="64" y="48" width="66" height="82" rx="22" fill="#0f766e" fillOpacity="0.65" stroke="#5eead4" strokeWidth="2" />
                </motion.g>
                <motion.g
                  animate={{
                    x: stepIdx % 2 === 0 ? [6, -6, 6] : [0, 0, 0],
                    y: stepIdx === 1 || stepIdx === 2 ? [-5, 5, -5] : 0,
                  }}
                  transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
                  style={{ transformOrigin: '135px 88px' }}
                >
                  <rect x="110" y="48" width="66" height="82" rx="22" fill="#0369a1" fillOpacity="0.55" stroke="#7dd3fc" strokeWidth="2" />
                </motion.g>

                {/* Dissolving Pathogen Dots */}
                {[
                  [85, 70],
                  [122, 66],
                  [148, 88],
                  [98, 108],
                  [134, 114],
                  [114, 92],
                ].map(([cx, cy], i) => {
                  const eliminated = i <= stepIdx;
                  return (
                    <motion.circle
                      key={`germ-${i}`}
                      cx={cx}
                      cy={cy}
                      r="5"
                      fill="#fb7185"
                      animate={{
                        scale: eliminated ? 0 : [1, 1.3, 1],
                        opacity: eliminated ? 0 : 0.95,
                      }}
                      transition={{ duration: 0.45 }}
                    />
                  );
                })}

                {/* Sparkling Clean Effect on Step 6 */}
                {stepIdx === 5 && (
                  <motion.circle
                    cx="120"
                    cy="88"
                    r="54"
                    fill="none"
                    stroke="#34d399"
                    strokeWidth="2.5"
                    initial={{ scale: 0.6, opacity: 1 }}
                    animate={{ scale: 1.25, opacity: 0 }}
                    transition={{ duration: 1.1, repeat: Infinity }}
                    style={{ transformOrigin: '120px 88px' }}
                  />
                )}
              </svg>

              <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                <motion.div
                  className="h-full bg-emerald-500"
                  animate={{ width: `${((stepIdx + 1) / 6) * 100}%` }}
                />
              </div>
            </>
          ) : (
            <>
              <div className="w-full flex items-center justify-between text-[11px] font-mono">
                <span className="text-teal-300 uppercase">
                  {tab === 'donning' ? 'LAYERING PPE ON' : 'SAFE CONTAMINATION REMOVAL'}
                </span>
                <span className="text-slate-400">STEP {stepIdx + 1}/4</span>
              </div>

              <svg viewBox="0 0 220 185" className="w-full max-w-[220px] h-44">
                {/* Base Clinician Silhouette */}
                <circle cx="110" cy="36" r="20" fill="#1e293b" stroke="#64748b" strokeWidth="1.5" />
                <path d="M 68 62 Q 110 54 152 62 L 146 168 L 74 168 Z" fill="#1e293b" stroke="#64748b" strokeWidth="1.5" />

                {/* Gown Layer */}
                <motion.path
                  d="M 62 60 Q 110 52 158 60 L 154 170 L 66 170 Z"
                  fill="#0284c7"
                  fillOpacity="0.45"
                  stroke="#38bdf8"
                  strokeWidth="2"
                  animate={{
                    opacity:
                      tab === 'donning'
                        ? stepIdx >= 0
                          ? 1
                          : 0.1
                        : stepIdx >= 2
                        ? 0.1
                        : 1,
                  }}
                />
                {/* Mask / N95 Layer */}
                <motion.rect
                  x="94"
                  y="36"
                  width="32"
                  height="16"
                  rx="6"
                  fill="#0d9488"
                  stroke="#99f6e4"
                  strokeWidth="1.5"
                  animate={{
                    opacity:
                      tab === 'donning'
                        ? stepIdx >= 1
                          ? 1
                          : 0
                        : stepIdx >= 3
                        ? 0
                        : 1,
                  }}
                />
                {/* Goggles / Shield Layer */}
                <motion.rect
                  x="90"
                  y="24"
                  width="40"
                  height="11"
                  rx="4"
                  fill="#38bdf8"
                  fillOpacity="0.55"
                  stroke="#bae6fd"
                  strokeWidth="1.5"
                  animate={{
                    opacity:
                      tab === 'donning'
                        ? stepIdx >= 2
                          ? 1
                          : 0
                        : stepIdx >= 1
                        ? 0
                        : 1,
                  }}
                />
                {/* Gloves Layer */}
                <motion.g
                  animate={{
                    opacity:
                      tab === 'donning'
                        ? stepIdx >= 3
                          ? 1
                          : 0
                        : stepIdx >= 0
                        ? 0
                        : 1,
                  }}
                >
                  <circle cx="58" cy="126" r="11" fill="#8b5cf6" stroke="#ddd6fe" strokeWidth="1.5" />
                  <circle cx="162" cy="126" r="11" fill="#8b5cf6" stroke="#ddd6fe" strokeWidth="1.5" />
                </motion.g>
              </svg>
            </>
          )}
        </div>

        {/* Right: Step Timeline & Clinical Instruction */}
        <div className="lg:col-span-7 space-y-3">
          {tab === 'hand-hygiene' ? (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {WHO_HAND_STEPS.map((s, idx) => (
                  <button
                    key={s.step}
                    type="button"
                    onClick={() => {
                      setPlaying(false);
                      setStepIdx(idx);
                    }}
                    className={`p-2.5 rounded-lg border text-left text-xs transition-colors ${
                      stepIdx === idx
                        ? 'bg-teal-700 border-teal-700 text-white font-semibold'
                        : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <span className="font-mono text-[10px] opacity-80 block">Step {s.step}</span>
                    {s.title}
                  </button>
                ))}
              </div>
              <AnimatePresence mode="wait">
                <motion.div
                  key={`hh-${stepIdx}`}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs sm:text-sm text-slate-700 dark:text-slate-200 flex items-start gap-2"
                >
                  <Sparkles className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                  <span>{WHO_HAND_STEPS[stepIdx].detail}</span>
                </motion.div>
              </AnimatePresence>
            </>
          ) : (
            <div className="space-y-2">
              {(tab === 'donning' ? PPE_DONNING : PPE_DOFFING).map((item, idx) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setPlaying(false);
                    setStepIdx(idx);
                  }}
                  className={`w-full text-left p-3 rounded-lg border transition-colors ${
                    stepIdx === idx
                      ? 'border-teal-600 bg-teal-50 dark:bg-teal-950/50'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold text-slate-900 dark:text-slate-100">
                    <span>{item.label}</span>
                    {stepIdx === idx && <CheckCircle2 className="w-4 h-4 text-teal-600" />}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{item.zone}</p>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
