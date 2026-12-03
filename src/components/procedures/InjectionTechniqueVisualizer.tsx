import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Pause, Play, RotateCcw, ShieldAlert, Syringe } from 'lucide-react';
import { Stage3DWrapper } from '../animations/Stage3DWrapper';

type InjectionRoute = 'IM' | 'SC' | 'ID' | 'IV';

interface RouteSpec {
  id: InjectionRoute;
  label: string;
  angle: number;
  gauge: string;
  maxVol: string;
  preferredSites: string;
  phaseNotes: [string, string, string, string, string];
}

const ROUTE_SPECS: Record<InjectionRoute, RouteSpec> = {
  IM: {
    id: 'IM',
    label: 'Intramuscular (IM · 90°)',
    angle: 90,
    gauge: '21–23 G · 1–1.5 in',
    maxVol: 'Up to 3 mL (Ventrogluteal) / 2 mL (Deltoid)',
    preferredSites: 'Ventrogluteal (safest adult), Vastus Lateralis (infants), Deltoid',
    phaseNotes: [
      'Cleanse site outward in circular motion with 70% alcohol swab and let dry completely.',
      'Anchor skin taut—or displace skin & subcutis 2.5–3.5 cm laterally for Z-track technique.',
      'Insert needle swiftly at 90° through epidermis and subcutaneous fat into deep skeletal muscle.',
      'Depress plunger steadily (1 mL per 10 sec) to deposit medication bolus into muscle belly; wait 10 sec.',
      'Withdraw smoothly at 90°, release Z-track to seal needle path, and drop directly into sharps bin (NO recapping).',
    ],
  },
  SC: {
    id: 'SC',
    label: 'Subcutaneous (SC · 45°)',
    angle: 45,
    gauge: '25–27 G · 3/8–5/8 in',
    maxVol: '0.5 – 1.5 mL (Insulin, Heparin, Enoxaparin)',
    preferredSites: 'Abdomen (≥ 5 cm from umbilicus), posterior upper arm, anterior thigh',
    phaseNotes: [
      'Inspect site for lipohypertrophy or bruising; cleanse with alcohol and allow skin to dry.',
      'Gently pinch a 2.5 cm fold of subcutaneous adipose tissue to lift it away from underlying muscle.',
      'Insert needle at 45° (or 90° with 4–6 mm insulin pen needle) into the subcutaneous tissue pocket.',
      'Inject medication slowly without aspirating (especially for heparin/insulin); wait 5–10 sec for pens.',
      'Withdraw smoothly at insertion angle, do NOT massage heparin/enoxaparin site, and dispose in sharps container.',
    ],
  },
  ID: {
    id: 'ID',
    label: 'Intradermal (ID · 12°)',
    angle: 12,
    gauge: '26–27 G · 3/8–1/2 in (Bevel Up)',
    maxVol: '0.05 – 0.1 mL (Mantoux TB / Allergy Skin Test)',
    preferredSites: 'Inner volar aspect of forearm (3–4 finger widths below antecubital space)',
    phaseNotes: [
      'Select hairless, unblemished inner forearm area; cleanse gently and allow to air dry.',
      'Stretch skin taut with non-dominant thumb; position needle almost flat (10°–15°) with bevel UP.',
      'Advance needle tip just 2–3 mm beneath epidermis so the bevel remains barely visible through skin.',
      'Inject 0.1 mL slowly—confirm a pale, raised 6–10 mm wheal (bleb) with orange-peel appearance.',
      'Withdraw without pressing or rubbing the wheal; circle site lightly if policy requires and dispose in sharps.',
    ],
  },
  IV: {
    id: 'IV',
    label: 'Peripheral IV (15°–25°)',
    angle: 25,
    gauge: '18–22 G Over-the-Needle Cannula',
    maxVol: 'Direct Venous Access / Continuous Infusions',
    preferredSites: 'Distal-to-proximal forearm veins (cephalic, basilic); avoid joints/mastectomy arm',
    phaseNotes: [
      'Apply tourniquet 10–15 cm above site; disinfect skin with 2% chlorhexidine & let dry fully.',
      'Stabilize vein distally with non-dominant thumb to prevent vein rolling; orient bevel UP at 15°–25°.',
      'Puncture skin and venous wall until bright crimson blood flashback appears in the catheter chamber.',
      'Lower angle to ~10°, advance 2 mm, slide flexible cannula smoothly into vein, release tourniquet.',
      'Retract rigid steel stylet directly into safety sharps container, flush with 0.9% NS, and secure dressing.',
    ],
  },
};

const PHASE_LABELS = [
  '1. Site Prep',
  '2. Anchor / Pinch',
  '3. Needle Insert',
  '4. Deliver / Flash',
  '5. Withdraw & Sharps',
];

export const InjectionTechniqueVisualizer: React.FC = () => {
  const [route, setRoute] = useState<InjectionRoute>('IM');
  const [phase, setPhase] = useState<number>(2);
  const [playing, setPlaying] = useState<boolean>(true);
  const [zTrackEnabled, setZTrackEnabled] = useState<boolean>(true);

  const spec = ROUTE_SPECS[route];

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setPhase((p) => (p + 1) % 5);
    }, 2600);
    return () => window.clearInterval(id);
  }, [playing, route]);

  // Compute dynamic needle kinematics based on route & current procedural phase
  const isInserted = phase === 2 || phase === 3;
  const isDelivering = phase === 3;
  const isWithdrawn = phase === 4;
  const isPrepping = phase === 0;
  const isAnchoring = phase >= 1 && phase <= 3;

  const skinShiftX = route === 'IM' && zTrackEnabled && isAnchoring ? 24 : 0;
  const adiposeLiftY = route === 'SC' && isAnchoring ? -14 : 0;

  const activeAngle =
    route === 'IV' && phase === 3 ? 10 : spec.angle;

  const insertionDepthPx = (() => {
    if (!isInserted) return 0;
    if (route === 'IM') return 72;
    if (route === 'SC') return 44;
    if (route === 'ID') return 22;
    return 46; // IV into vein
  })();

  const rad = (activeAngle * Math.PI) / 180;
  const entryX = 240;
  const entryY = 92 + (route === 'SC' && isAnchoring ? -10 : 0);

  // Needle hub start and tip end
  const offsetBack = isWithdrawn ? -52 : isInserted ? 0 : -26;
  const tipAdvance = isInserted ? insertionDepthPx : offsetBack;
  const barrelLength = 76;

  const tipX = entryX + Math.cos(rad) * tipAdvance;
  const tipY = entryY + Math.sin(rad) * tipAdvance;
  const hubX = tipX - Math.cos(rad) * barrelLength;
  const hubY = tipY - Math.sin(rad) * barrelLength;

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/90 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Syringe className="w-4 h-4 text-teal-600 dark:text-teal-400" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100">
            Animated Injection Technique Simulator (IM · SC · ID · IV)
          </h3>
        </div>

        <div className="flex items-center gap-2">
          {route === 'IM' && (
            <button
              type="button"
              onClick={() => setZTrackEnabled((z) => !z)}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors ${
                zTrackEnabled
                  ? 'bg-emerald-700 border-emerald-700 text-white'
                  : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200'
              }`}
            >
              {zTrackEnabled ? '✓ Z-Track ON' : 'Z-Track OFF'}
            </button>
          )}
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-teal-700 hover:bg-teal-800 text-white"
          >
            {playing ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3 fill-current" />}
            {playing ? 'Pause' : 'Auto-Play'}
          </button>
          <button
            type="button"
            onClick={() => {
              setPhase(0);
              setPlaying(true);
            }}
            aria-label="Restart injection sequence"
            className="p-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Route Tabs */}
      <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-800 flex flex-wrap gap-1.5 bg-white dark:bg-slate-950">
        {(['IM', 'SC', 'ID', 'IV'] as InjectionRoute[]).map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => {
              setRoute(r);
              setPhase(2);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
              route === r
                ? 'bg-teal-700 border-teal-700 text-white'
                : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-teal-500'
            }`}
          >
            {ROUTE_SPECS[r].label}
          </button>
        ))}
      </div>

      {/* Interactive 3D Anatomical Cross-Section Stage */}
      <div className="p-4 sm:p-5 space-y-4">
        <Stage3DWrapper className="relative rounded-xl bg-slate-950 border border-slate-800">
          <svg
            viewBox="0 0 540 230"
            className="w-full h-56 select-none"
            role="img"
            aria-label={`${spec.label} multi-layer tissue injection animation`}
          >
            {/* Background labels */}
            <text x="16" y="24" fontSize="10" fontWeight="700" fill="#5eead4" fontFamily="monospace">
              TARGET ANGLE: {activeAngle}° · {spec.gauge}
            </text>
            <text x="524" y="24" textAnchor="end" fontSize="10" fill="#94a3b8" fontFamily="monospace">
              PHASE {phase + 1}/5: {PHASE_LABELS[phase].toUpperCase()}
            </text>

            {/* Layer 1: Epidermis & Dermis (Shifts laterally during Z-track or tents up during SC pinch) */}
            <motion.g
              animate={{ x: skinShiftX, y: adiposeLiftY }}
              transition={{ type: 'spring', stiffness: 120, damping: 16 }}
            >
              <rect x="-30" y="92" width="600" height="16" fill="#d97706" fillOpacity="0.5" />
              <rect x="-30" y="108" width="600" height="16" fill="#f59e0b" fillOpacity="0.32" />
              {/* Layer 2: Subcutaneous Adipose Layer */}
              <rect x="-30" y="124" width="600" height="38" fill="#fde047" fillOpacity="0.2" />
            </motion.g>

            {/* Layer 3: Deep Skeletal Muscle */}
            <rect x="0" y="162" width="540" height="68" fill="#9f1239" fillOpacity="0.55" />

            {/* Tissue Labels */}
            <text x="14" y="103" fontSize="8.5" fill="#fef3c7" fontFamily="monospace">EPIDERMIS / DERMIS</text>
            <text x="14" y="145" fontSize="8.5" fill="#fde68a" fontFamily="monospace">SUBCUTANEOUS ADIPOSE</text>
            <text x="14" y="198" fontSize="8.5" fill="#fecdd3" fontFamily="monospace">SKELETAL MUSCLE LAYER</text>

            {/* Peripheral Vein Vessel (for IV route) */}
            <g opacity={route === 'IV' ? 1 : 0.35}>
              <rect x="200" y="114" width="210" height="20" rx="10" fill="#0369a1" stroke="#38bdf8" strokeWidth="1.5" />
              <text x="368" y="127" fontSize="8" fill="#e0f2fe" fontFamily="monospace">PERIPHERAL VEIN</text>
            </g>

            {/* Phase 1: Alcohol Swab Circular Prep Animation */}
            {isPrepping && (
              <motion.g
                animate={{ scale: [0.6, 1.45, 0.8], opacity: [0.9, 0.25, 0.9] }}
                transition={{ duration: 1.4, repeat: Infinity }}
                style={{ transformOrigin: `${entryX}px 92px` }}
              >
                <ellipse cx={entryX} cy="92" rx="34" ry="8" fill="none" stroke="#38bdf8" strokeWidth="2.5" strokeDasharray="4 3" />
                <text x={entryX} y="72" textAnchor="middle" fontSize="9" fill="#7dd3fc" fontFamily="monospace">
                  ALCOHOL SWAB · DRY THOROUGHLY
                </text>
              </motion.g>
            )}

            {/* Z-Track Lateral Arrow Indicator */}
            {route === 'IM' && zTrackEnabled && isAnchoring && (
              <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <path d="M 145 78 L 205 78" stroke="#34d399" strokeWidth="2.5" markerEnd="url(#zArrow)" />
                <text x="175" y="70" textAnchor="middle" fontSize="8.5" fill="#6ee7b7" fontFamily="monospace">
                  Z-TRACK PULL →
                </text>
              </motion.g>
            )}

            {/* Intradermal Bleb / Wheal Expansion */}
            {route === 'ID' && (isDelivering || isWithdrawn) && (
              <motion.ellipse
                cx={entryX + 22}
                cy="96"
                fill="#fef9c3"
                fillOpacity="0.8"
                stroke="#fde047"
                strokeWidth="1.5"
                initial={{ rx: 2, ry: 1 }}
                animate={{ rx: 18, ry: 7 }}
                transition={{ duration: 0.9, ease: 'easeOut' }}
              />
            )}

            {/* IM or SC Medication Bolus Cloud */}
            {(route === 'IM' || route === 'SC') && (isDelivering || isWithdrawn) && (
              <motion.circle
                cx={route === 'IM' ? entryX : entryX + 32}
                cy={route === 'IM' ? 184 : 134}
                fill="#2dd4bf"
                fillOpacity="0.5"
                stroke="#5eead4"
                strokeWidth="1.5"
                initial={{ r: 3 }}
                animate={{ r: route === 'IM' ? 18 : 13 }}
                transition={{ duration: 1, ease: 'easeOut' }}
              />
            )}

            {/* Sealed Z-Track Broken Zig-Zag Path on Withdrawal */}
            {route === 'IM' && zTrackEnabled && isWithdrawn && (
              <motion.path
                d={`M ${entryX - 18} 92 L ${entryX - 18} 124 L ${entryX} 162 L ${entryX} 184`}
                fill="none"
                stroke="#34d399"
                strokeWidth="2"
                strokeDasharray="4 3"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.7 }}
              />
            )}

            {/* Animated Syringe + Needle + Plunger */}
            <motion.g
              animate={{
                x: isWithdrawn ? 120 : 0,
                y: isWithdrawn ? -28 : 0,
              }}
              transition={{ type: 'spring', stiffness: 110, damping: 16 }}
            >
              {/* Needle Shaft */}
              <motion.line
                animate={{ x1: hubX, y1: hubY, x2: tipX, y2: tipY }}
                transition={{ type: 'spring', stiffness: 130, damping: 16 }}
                stroke="#e2e8f0"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
              {/* Syringe Hub / Flashback Chamber */}
              <motion.circle
                animate={{ cx: hubX, cy: hubY }}
                transition={{ type: 'spring', stiffness: 130, damping: 16 }}
                r="7"
                fill={route === 'IV' && (phase === 2 || phase === 3) ? '#dc2626' : '#0d9488'}
                stroke="#ffffff"
                strokeWidth="1.5"
              />
              {/* Flashback Label for IV */}
              {route === 'IV' && (phase === 2 || phase === 3) && (
                <text x={hubX - 12} y={hubY - 14} textAnchor="end" fontSize="9.5" fontWeight="700" fill="#f87171" fontFamily="monospace">
                  ✦ BLOOD FLASHBACK
                </text>
              )}
              {/* Delivery Pulse at Needle Tip */}
              {isDelivering && (
                <motion.circle
                  cx={tipX}
                  cy={tipY}
                  r="6"
                  fill="#2dd4bf"
                  animate={{ scale: [0.7, 1.8, 0.7], opacity: [0.9, 0.2, 0.9] }}
                  transition={{ duration: 0.8, repeat: Infinity }}
                />
              )}
            </motion.g>

            {/* Phase 5: Puncture-Proof Sharps Bin (No Recapping!) */}
            {isWithdrawn && (
              <motion.g
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                <rect x="415" y="42" width="102" height="50" rx="8" fill="#7f1d1d" stroke="#fca5a5" strokeWidth="1.5" />
                <text x="466" y="64" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#fff" fontFamily="monospace">
                  SHARPS BIN
                </text>
                <text x="466" y="79" textAnchor="middle" fontSize="8" fill="#fecaca" fontFamily="monospace">
                  NEVER RECAP
                </text>
              </motion.g>
            )}
          </svg>
        </Stage3DWrapper>

        {/* 5-Phase Scrubber Buttons */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
          {PHASE_LABELS.map((label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => {
                setPlaying(false);
                setPhase(idx);
              }}
              className={`px-2.5 py-2 rounded-lg text-xs font-semibold border transition-colors text-left ${
                phase === idx
                  ? 'bg-teal-700 border-teal-700 text-white'
                  : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-teal-500'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Active Phase Clinical Explanation */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${route}-${phase}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2"
          >
            <div className="flex items-start gap-2 text-sm text-slate-800 dark:text-slate-100">
              <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
              <p className="leading-relaxed font-medium">{spec.phaseNotes[phase]}</p>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 pl-6">
              Max Volume: {spec.maxVol} · Preferred Sites: {spec.preferredSites}
            </p>
          </motion.div>
        </AnimatePresence>

        {/* Needle Safety Callout */}
        <div className="p-3 rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 flex items-start gap-2 text-xs text-amber-950 dark:text-amber-100">
          <ShieldAlert className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
          <p>
            Engage safety shield immediately after withdrawal and discard directly into a puncture-proof
            sharps container—never use two hands to recap a used needle.
          </p>
        </div>
      </div>
    </div>
  );
};
