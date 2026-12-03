import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Activity, AlertTriangle, CheckCircle2, Hand, Pause, Play, RotateCcw } from 'lucide-react';
import { Stage3DWrapper } from '../animations/Stage3DWrapper';

type PulseSiteId = 'radial' | 'carotid' | 'apical' | 'brachial' | 'dorsalis-pedis';
type PulseGrade = '0' | '+1' | '+2' | '+3';

interface PulseSiteInfo {
  id: PulseSiteId;
  name: string;
  landmark: string;
  technique: string;
  safetyNote: string;
}

const PULSE_SITES: PulseSiteInfo[] = [
  {
    id: 'radial',
    name: 'Radial (Wrist)',
    landmark: 'Thumb-side (lateral) ventral wrist groove over radial bone',
    technique: 'Palpate gently with pads of index & middle fingers (never use thumb).',
    safetyNote: 'Count 30 sec × 2 if regular; count full 60 sec if any irregularity is felt.',
  },
  {
    id: 'carotid',
    name: 'Carotid (Neck)',
    landmark: 'Medial edge of sternocleidomastoid muscle beside trachea',
    technique: 'Assess one side only for ≤ 10 seconds during cardiac arrest / shock checks.',
    safetyNote: 'NEVER palpate both carotid arteries simultaneously (risk of cerebral ischemia & vagal bradycardia).',
  },
  {
    id: 'apical',
    name: 'Apical (5th ICS MCL)',
    landmark: 'Left 5th intercostal space at midclavicular line (PMI)',
    technique: 'Auscultate S1–S2 ("lub-dub") with stethoscope diaphragm for 1 full minute.',
    safetyNote: 'Mandatory full 60-second apical check prior to administering Digoxin (hold if < 60 bpm in adults).',
  },
  {
    id: 'brachial',
    name: 'Brachial (Elbow)',
    landmark: 'Medial antecubital fossa above elbow crease',
    technique: 'Used for infant cardiac arrest pulse checks and manual BP cuff stethoscope placement.',
    safetyNote: 'Preferred pulse check site in infants under 1 year of age during BLS.',
  },
  {
    id: 'dorsalis-pedis',
    name: 'Dorsalis Pedis (Foot)',
    landmark: 'Dorsum of foot just lateral to extensor hallucis longus tendon',
    technique: 'Light fingertip touch to evaluate lower-extremity arterial perfusion.',
    safetyNote: 'Always compare bilaterally after vascular surgery, cast application, or in diabetic foot exams.',
  },
];

const RHYTHM_PRESETS: {
  label: string;
  bpm: number;
  irregular: boolean;
  grade: PulseGrade;
}[] = [
  { label: 'Normal Adult (76 bpm)', bpm: 76, irregular: false, grade: '+2' },
  { label: 'Bradycardia (48 bpm)', bpm: 48, irregular: false, grade: '+2' },
  { label: 'Tachycardia (128 bpm)', bpm: 128, irregular: false, grade: '+2' },
  { label: 'Irregular AFib (108 bpm)', bpm: 108, irregular: true, grade: '+2' },
  { label: 'Shock Thready (136 bpm)', bpm: 136, irregular: false, grade: '+1' },
];

export const PulseCheckVisualizer: React.FC = () => {
  const [siteId, setSiteId] = useState<PulseSiteId>('radial');
  const [bpm, setBpm] = useState<number>(76);
  const [irregular, setIrregular] = useState<boolean>(false);
  const [grade, setGrade] = useState<PulseGrade>('+2');
  const [playing, setPlaying] = useState<boolean>(true);
  const [beatTick, setBeatTick] = useState<number>(0);

  // Interactive 15-second palpation count drill
  const [drillRunning, setDrillRunning] = useState<boolean>(false);
  const [drillSecondsLeft, setDrillSecondsLeft] = useState<number>(15);
  const [userTaps, setUserTaps] = useState<number>(0);
  const [drillResult, setDrillResult] = useState<{
    countedBpm: number;
    actualBpm: number;
    accurate: boolean;
  } | null>(null);

  const site = PULSE_SITES.find((s) => s.id === siteId) || PULSE_SITES[0];

  // Pulse beat generator (supports irregular AFib intervals)
  useEffect(() => {
    if (!playing || grade === '0') return;
    const baseMs = Math.round(60000 / Math.max(35, bpm));
    const jitterFactor = irregular ? 0.65 + ((beatTick * 37) % 70) / 100 : 1;
    const delayMs = Math.max(260, Math.round(baseMs * jitterFactor));
    const t = window.setTimeout(() => setBeatTick((k) => k + 1), delayMs);
    return () => window.clearTimeout(t);
  }, [playing, bpm, irregular, grade, beatTick]);

  // 15-second bedside count timer
  useEffect(() => {
    if (!drillRunning) return;
    if (drillSecondsLeft <= 0) {
      setDrillRunning(false);
      const estimated = userTaps * 4;
      setDrillResult({
        countedBpm: estimated,
        actualBpm: bpm,
        accurate: Math.abs(estimated - bpm) <= 8,
      });
      return;
    }
    const t = window.setTimeout(() => setDrillSecondsLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [drillRunning, drillSecondsLeft, userTaps, bpm]);

  const startCountDrill = () => {
    setUserTaps(0);
    setDrillSecondsLeft(15);
    setDrillResult(null);
    setPlaying(true);
    setDrillRunning(true);
  };

  const vesselExpansionScale =
    grade === '0' ? 1 : grade === '+1' ? 1.09 : grade === '+2' ? 1.24 : 1.42;

  const clinicalInterpretation =
    grade === '0'
      ? '▲ Pulseless (0) — Verify carotid/apical & initiate emergency BLS protocol immediately.'
      : bpm < 60
      ? '▲ Bradycardia (< 60 bpm) — Assess perfusion, symptoms (dizziness), and hold Digoxin/beta-blockers per order.'
      : bpm > 100
      ? '▲ Tachycardia (> 100 bpm) — Assess for fever, pain, hypoxia, hypovolemia, or sepsis.'
      : irregular
      ? '▲ Irregular Rhythm — Auscultate full 60-second apical pulse & check for radial-apical pulse deficit.'
      : '● Normal Adult Sinus Pulse (60–100 bpm, regular, +2 amplitude).';

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/90 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-rose-600 dark:text-rose-400" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100">
            Interactive Arterial Pulse Check &amp; Palpation Visualizer
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-teal-700 hover:bg-teal-800 text-white"
          >
            {playing ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3 fill-current" />}
            {playing ? 'Pause' : 'Play'}
          </button>
          <button
            type="button"
            onClick={startCountDrill}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-teal-500"
          >
            <Hand className="w-3 h-3" />
            {drillRunning ? `Counting (${drillSecondsLeft}s)` : '15s Palpation Drill'}
          </button>
        </div>
      </div>

      {/* Site Switcher */}
      <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-800 flex flex-wrap gap-1.5 bg-white dark:bg-slate-950">
        {PULSE_SITES.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setSiteId(s.id)}
            className={`px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors ${
              siteId === s.id
                ? 'bg-teal-700 border-teal-700 text-white'
                : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-teal-500'
            }`}
          >
            {s.name}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Animated Arterial Expansion + Palpating Fingers / Stethoscope */}
        <div className="lg:col-span-6 bg-slate-950 p-4 flex flex-col justify-between space-y-3 border-b lg:border-b-0 lg:border-r border-slate-800">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-rose-300 font-bold uppercase">{site.name}</span>
            <span className="text-slate-300 tabular-nums">
              {grade === '0' ? '0 bpm (Absent)' : `${bpm} bpm`} · Grade {grade} ·{' '}
              {irregular ? 'Irregular' : 'Regular'}
            </span>
          </div>

          <Stage3DWrapper className="rounded-lg">
          <svg viewBox="0 0 360 190" className="w-full h-44 rounded-lg bg-slate-900/90 border border-slate-800 select-none">
            {/* Tissue Layers */}
            <rect x="0" y="74" width="360" height="16" fill="#d97706" fillOpacity="0.25" />
            <rect x="0" y="90" width="360" height="100" fill="#1e293b" fillOpacity="0.5" />
            <text x="12" y="85" fontSize="8" fill="#fde68a" fontFamily="monospace">SKIN SURFACE</text>
            <text x="12" y="178" fontSize="8" fill="#94a3b8" fontFamily="monospace">
              {siteId === 'apical' ? '5TH INTERCOSTAL SPACE · CARDIAC APEX' : 'ARTERIAL LUMEN & SYSTOLIC EXPANSION'}
            </text>

            {/* Arterial Wall & Pulsing Systolic Wave */}
            <rect x="20" y="114" width="320" height="32" rx="16" fill="#4c0519" stroke="#f43f5e" strokeWidth="1.5" />

            {/* Animated Expanding Pulse Wave Ring */}
            {grade !== '0' && (
              <motion.g
                key={`pulse-${beatTick}`}
                initial={{ scaleY: vesselExpansionScale, opacity: 1 }}
                animate={{ scaleY: 1, opacity: 0.7 }}
                transition={{ duration: 0.38, ease: 'easeOut' }}
                style={{ transformOrigin: '180px 130px' }}
              >
                <ellipse cx="180" cy="130" rx="58" ry="15" fill="#fb7185" fillOpacity="0.45" />
                <circle cx="180" cy="130" r="10" fill="#fda4af" />
              </motion.g>
            )}

            {/* Traveling Blood Bolus Wave */}
            {playing && grade !== '0' && (
              <motion.circle
                key={`bolus-${beatTick}`}
                cy="130"
                r="6"
                fill="#ffe4e6"
                initial={{ cx: 34, opacity: 0.95 }}
                animate={{ cx: 326, opacity: 0.15 }}
                transition={{ duration: 0.45, ease: 'easeOut' }}
              />
            )}

            {/* Animated Palpating Fingers (Index & Middle) OR Stethoscope Diaphragm */}
            {siteId === 'apical' ? (
              <motion.g
                key={`steth-${beatTick}`}
                initial={{ y: grade !== '0' ? -4 : 0 }}
                animate={{ y: 0 }}
                transition={{ type: 'spring', stiffness: 260, damping: 16 }}
              >
                <rect x="148" y="42" width="64" height="28" rx="10" fill="#0f766e" stroke="#5eead4" strokeWidth="2" />
                <line x1="180" y1="12" x2="180" y2="42" stroke="#94a3b8" strokeWidth="4" />
                <text x="180" y="60" textAnchor="middle" fontSize="9" fontWeight="700" fill="#fff" fontFamily="monospace">
                  STETHOSCOPE
                </text>
              </motion.g>
            ) : (
              <motion.g
                key={`fingers-${beatTick}`}
                initial={{ y: grade !== '0' ? -5 : 0 }}
                animate={{ y: 0 }}
                transition={{ type: 'spring', stiffness: 260, damping: 16 }}
              >
                {/* Index & Middle Finger Pads */}
                <rect x="144" y="22" width="28" height="52" rx="14" fill="#f59e0b" fillOpacity="0.85" stroke="#fef3c7" strokeWidth="1.5" />
                <rect x="178" y="22" width="28" height="52" rx="14" fill="#f59e0b" fillOpacity="0.85" stroke="#fef3c7" strokeWidth="1.5" />
                <text x="175" y="15" textAnchor="middle" fontSize="8.5" fill="#fef3c7" fontFamily="monospace">
                  2-FINGER PAD PALPATION (NO THUMB)
                </text>
              </motion.g>
            )}

            {/* Tactile Ripple Waves radiating upward */}
            {grade !== '0' && (
              <motion.path
                key={`ripple-${beatTick}`}
                d="M 148 82 Q 180 68 212 82"
                fill="none"
                stroke="#34d399"
                strokeWidth="2.5"
                initial={{ opacity: 1, y: 8 }}
                animate={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.4 }}
              />
            )}
          </svg>
          </Stage3DWrapper>

          {/* Interactive Bedside Tap Counter Button */}
          {drillRunning ? (
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={() => setUserTaps((t) => t + 1)}
              className="w-full py-3 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-sm font-bold font-mono"
            >
              TAP EACH PULSE BEAT ({userTaps} beats counted · {drillSecondsLeft}s left)
            </motion.button>
          ) : (
            drillResult && (
              <div
                className={`p-3 rounded-lg border text-xs flex items-center justify-between gap-2 ${
                  drillResult.accurate
                    ? 'border-emerald-500/50 bg-emerald-950/50 text-emerald-200'
                    : 'border-amber-500/50 bg-amber-950/50 text-amber-200'
                }`}
              >
                <span className="font-mono">
                  Your Count: <strong>{drillResult.countedBpm} bpm</strong> vs Actual:{' '}
                  <strong>{drillResult.actualBpm} bpm</strong> —{' '}
                  {drillResult.accurate ? 'Accurate within ±8 bpm!' : 'Retry for closer cadence.'}
                </span>
                <button
                  type="button"
                  onClick={() => setDrillResult(null)}
                  className="text-slate-300 hover:text-white"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            )
          )}
        </div>

        {/* Right: Controls & Bedside Interpretation */}
        <div className="lg:col-span-6 p-4 sm:p-5 space-y-4">
          {/* Rhythm Presets */}
          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Simulate Clinical Pulse Pattern
            </p>
            <div className="flex flex-wrap gap-1.5">
              {RHYTHM_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setBpm(p.bpm);
                    setIrregular(p.irregular);
                    setGrade(p.grade);
                  }}
                  className="px-2.5 py-1 rounded-md text-xs font-medium border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-teal-500"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* BPM Slider */}
          <label className="block space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="font-semibold text-slate-700 dark:text-slate-300">Simulated Pulse Rate</span>
              <span className="font-mono font-bold text-rose-600 dark:text-rose-400 tabular-nums">
                {bpm} bpm
              </span>
            </div>
            <input
              type="range"
              min={38}
              max={160}
              value={bpm}
              onChange={(e) => setBpm(Number(e.target.value))}
              className="w-full accent-rose-600"
            />
          </label>

          {/* Pulse Amplitude Grade Selector */}
          <div className="space-y-1.5 text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-300 block">
              Pulse Amplitude Scale (0 to +3)
            </span>
            <div className="grid grid-cols-4 gap-2">
              {(
                [
                  ['0', '0 Absent'],
                  ['+1', '+1 Thready'],
                  ['+2', '+2 Normal'],
                  ['+3', '+3 Bounding'],
                ] as const
              ).map(([g, label]) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGrade(g)}
                  className={`py-1.5 rounded-lg font-mono text-[11px] font-semibold border transition-colors ${
                    grade === g
                      ? 'bg-teal-700 border-teal-700 text-white'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Anatomical Site Instructions */}
          <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1 text-xs">
            <p className="text-slate-800 dark:text-slate-200">
              <strong>Landmark:</strong> {site.landmark}
            </p>
            <p className="text-slate-600 dark:text-slate-300">
              <strong>Technique:</strong> {site.technique}
            </p>
            <p className="text-amber-800 dark:text-amber-300 font-medium pt-0.5">
              Safety Rule: {site.safetyNote}
            </p>
          </div>

          {/* Clinical Status Readout */}
          <div
            className={`p-3 rounded-lg border text-xs flex items-start gap-2 ${
              bpm >= 60 && bpm <= 100 && !irregular && grade === '+2'
                ? 'border-emerald-200 dark:border-emerald-900 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-950 dark:text-emerald-200'
                : 'border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-amber-950 dark:text-amber-100'
            }`}
          >
            {bpm >= 60 && bpm <= 100 && !irregular && grade === '+2' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            )}
            <p className="leading-relaxed">{clinicalInterpretation}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
