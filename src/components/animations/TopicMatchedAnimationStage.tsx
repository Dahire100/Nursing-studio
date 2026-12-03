import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Activity,
  Baby,
  BedDouble,
  Brain,
  Droplets,
  Microscope,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { DiagramKind } from '../../types/education';
import { RealisticBodyPhysiologySim } from './RealisticBodyPhysiologySim';
import { DrugActionPharmacologySim, DrugMechanismId } from './DrugActionPharmacologySim';
import { InteractiveAnatomyBiomechanics, SpecimenKind } from './InteractiveAnatomyBiomechanics';
import { Stage3DWrapper } from './Stage3DWrapper';

interface TopicMatchedAnimationStageProps {
  courseId?: string;
  lessonTitle?: string;
  diagramKind: DiagramKind;
  caption?: string;
  compact?: boolean;
}

type AnimationVariant =
  | 'body-cardiac'
  | 'body-respiratory'
  | 'body-full'
  | 'anatomy-biomechanics'
  | 'wound-healing'
  | 'renal-nephron'
  | 'pharmacology'
  | 'maternal-uterus'
  | 'neuro-synapse'
  | 'pathology-microbe'
  | 'community-herd'
  | 'osmosis-nutrition'
  | 'bedside-positioning'
  | 'pediatric-hydration';

function resolveDrugFromTitle(title: string): DrugMechanismId {
  const t = title.toLowerCase();
  if (t.includes('antibio') || t.includes('infect') || t.includes('microb') || t.includes('sepsis') || t.includes('antimicrob')) {
    return 'ceftriaxone';
  }
  if (t.includes('asthma') || t.includes('bronch') || t.includes('respir') || t.includes('inhal')) {
    return 'salbutamol';
  }
  if (t.includes('diuret') || t.includes('renal') || t.includes('edema') || t.includes('fluid') || t.includes('heart failure')) {
    return 'furosemide';
  }
  if (t.includes('beta') || t.includes('cardiac') || t.includes('hypertens') || t.includes('arrhythm') || t.includes('autonom')) {
    return 'metoprolol';
  }
  return 'insulin';
}

function resolveVariant(courseId: string | undefined, lessonTitle: string | undefined, diagramKind: DiagramKind): AnimationVariant {
  const t = (lessonTitle || '').toLowerCase();

  // Direct lesson title keyword overrides for highest topic fidelity
  if (
    t.includes('pharmacology') ||
    t.includes('medication') ||
    t.includes('drug') ||
    t.includes('insulin') ||
    t.includes('antibiotic') ||
    t.includes('analgesic') ||
    t.includes('diuretic') ||
    t.includes('dosage')
  ) {
    return 'pharmacology';
  }
  if (
    t.includes('labour') ||
    t.includes('labor') ||
    t.includes('antenatal') ||
    t.includes('placenta') ||
    t.includes('pregnancy') ||
    t.includes('postpartum') ||
    t.includes('fetal') ||
    t.includes('reproduc') ||
    t.includes('obstetric')
  ) {
    return 'maternal-uterus';
  }
  if (
    t.includes('mental') ||
    t.includes('psych') ||
    t.includes('depress') ||
    t.includes('anxiety') ||
    t.includes('schizo') ||
    t.includes('neurotrans') ||
    t.includes('nervous') ||
    t.includes('neuron') ||
    t.includes('brain') ||
    t.includes('counsel') ||
    t.includes('therapeutic communication')
  ) {
    return 'neuro-synapse';
  }
  if (
    t.includes('asthma') ||
    t.includes('copd') ||
    t.includes('pneumonia') ||
    t.includes('respir') ||
    t.includes('oxygen') ||
    t.includes('airway') ||
    t.includes('ventilat')
  ) {
    return 'body-respiratory';
  }
  if (
    t.includes('heart') ||
    t.includes('cardiac') ||
    t.includes('coronary') ||
    t.includes('ecg') ||
    t.includes('shock') ||
    t.includes('circulation') ||
    t.includes('hypertension')
  ) {
    return 'body-cardiac';
  }
  if (
    t.includes('bacteria') ||
    t.includes('virus') ||
    t.includes('steriliz') ||
    t.includes('asepsis') ||
    t.includes('infection') ||
    t.includes('inflammat') ||
    t.includes('thromb') ||
    t.includes('necrosis')
  ) {
    return 'pathology-microbe';
  }
  if (
    t.includes('vaccin') ||
    t.includes('immuniz') ||
    t.includes('epidemiol') ||
    t.includes('community') ||
    t.includes('public health') ||
    t.includes('sanitation')
  ) {
    return 'community-herd';
  }
  if (
    t.includes('pediatric') ||
    t.includes('newborn') ||
    t.includes('infant') ||
    t.includes('child') ||
    t.includes('apgar') ||
    t.includes('growth')
  ) {
    return 'pediatric-hydration';
  }
  if (
    t.includes('nutrition') ||
    t.includes('diet') ||
    t.includes('vitamin') ||
    t.includes('electrolyte') ||
    t.includes('osmo') ||
    t.includes('fluid balance') ||
    t.includes('digest') ||
    t.includes('gastro') ||
    t.includes('dehydrat')
  ) {
    return 'osmosis-nutrition';
  }
  if (
    t.includes('wound') ||
    t.includes('dressing') ||
    t.includes('surgical') ||
    t.includes('burn') ||
    t.includes('skin') ||
    t.includes('tissue repair') ||
    t.includes('postoperative')
  ) {
    return 'wound-healing';
  }
  if (
    t.includes('renal') ||
    t.includes('kidney') ||
    t.includes('urinar') ||
    t.includes('excret') ||
    t.includes('nephron') ||
    t.includes('catheter') ||
    t.includes('dialysis')
  ) {
    return 'renal-nephron';
  }
  if (
    t.includes('musculo') ||
    t.includes('skeletal') ||
    t.includes('joint') ||
    t.includes('bone') ||
    t.includes('muscle') ||
    t.includes('fracture') ||
    t.includes('orthoped') ||
    t.includes('biomechan') ||
    t.includes('tendon') ||
    t.includes('ligament') ||
    t.includes('triceps') ||
    t.includes('biceps') ||
    t.includes('ankle') ||
    t.includes('achilles') ||
    t.includes('calf') ||
    t.includes('gait') ||
    t.includes('ambulat') ||
    t.includes('crutch') ||
    t.includes('mobility')
  ) {
    return 'anatomy-biomechanics';
  }
  if (
    t.includes('position') ||
    t.includes('bed') ||
    t.includes('pressure ulcer') ||
    t.includes('hygiene') ||
    t.includes('vital') ||
    t.includes('mobility')
  ) {
    return 'bedside-positioning';
  }

  // Course-level routing so every one of the 15 courses has an authentic visual
  switch (courseId) {
    case 'nur-01':
    case 'nur-13':
    case 'nur-15':
      return 'bedside-positioning';
    case 'nur-02':
      return 'anatomy-biomechanics';
    case 'nur-03':
      return diagramKind === 'respiratory'
        ? 'body-respiratory'
        : diagramKind === 'fluid-electrolyte'
        ? 'renal-nephron'
        : 'wound-healing';
    case 'nur-14':
      return diagramKind === 'respiratory' ? 'body-respiratory' : 'body-cardiac';
    case 'nur-04':
      return 'community-herd';
    case 'nur-05':
      return 'osmosis-nutrition';
    case 'nur-06':
    case 'nur-12':
      return 'neuro-synapse';
    case 'nur-07':
    case 'nur-09':
      return 'pathology-microbe';
    case 'nur-08':
      return 'pharmacology';
    case 'nur-10':
      return 'maternal-uterus';
    case 'nur-11':
      return 'pediatric-hydration';
    default:
      break;
  }

  // Fallback by diagramKind
  if (diagramKind === 'respiratory') return 'body-respiratory';
  if (diagramKind === 'cardiovascular') return 'body-cardiac';
  if (diagramKind === 'maternal-labour') return 'maternal-uterus';
  if (diagramKind === 'mental-health') return 'neuro-synapse';
  if (diagramKind === 'infection-chain') return 'pathology-microbe';
  if (diagramKind === 'fluid-electrolyte') return 'osmosis-nutrition';
  if (diagramKind === 'pediatric-growth') return 'pediatric-hydration';
  return 'body-full';
}

/* ---------------- 1. MATERNAL GRAVID UTERUS & FETUS SIMULATOR ---------------- */
const MaternalUterusSim: React.FC<{ title?: string }> = ({ title }) => {
  const [position, setPosition] = useState<'left-lateral' | 'supine'>('left-lateral');
  const [stage, setStage] = useState<'latent' | 'active' | 'delivery'>('active');

  const fhr = position === 'supine' ? 104 : stage === 'delivery' ? 148 : 136;
  const dilationCm = stage === 'latent' ? 3 : stage === 'active' ? 7 : 10;
  const cordFlowSec = position === 'supine' ? 2.6 : 1.0;

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-100 overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Baby className="w-4 h-4 text-rose-400" />
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-rose-300">
            Gravid Uterus, Placenta &amp; Fetal Perfusion · {title || 'Obstetric Anatomy'}
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(['left-lateral', 'supine'] as const).map((pos) => (
            <button
              key={pos}
              type="button"
              onClick={() => setPosition(pos)}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors ${
                position === pos
                  ? pos === 'supine'
                    ? 'bg-rose-600 border-rose-500 text-white'
                    : 'bg-emerald-600 border-emerald-500 text-white'
                  : 'bg-slate-900 border-slate-700 text-slate-300'
              }`}
            >
              {pos === 'left-lateral' ? 'Left Lateral (Optimal)' : 'Supine (IVC Compression)'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 items-center">
        <div className="lg:col-span-7 bg-slate-900/70 rounded-xl border border-slate-800 p-2">
          <svg viewBox="0 0 420 250" className="w-full h-auto">
            <defs>
              <radialGradient id="uterusWallGrad" cx="50%" cy="45%" r="55%">
                <stop offset="0%" stopColor="#9f1239" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#4c0519" stopOpacity="0.95" />
              </radialGradient>
              <radialGradient id="amnioticGrad" cx="50%" cy="45%" r="55%">
                <stop offset="0%" stopColor="#1e3a5f" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#0f172a" stopOpacity="0.95" />
              </radialGradient>
              <radialGradient id="fetusSkin" cx="40%" cy="35%" r="65%">
                <stop offset="0%" stopColor="#fed7aa" />
                <stop offset="100%" stopColor="#fb923c" />
              </radialGradient>
            </defs>

            {/* Maternal Inferior Vena Cava behind uterus */}
            <g>
              <path
                d="M 54 18 L 54 232"
                stroke={position === 'supine' ? '#ef4444' : '#38bdf8'}
                strokeWidth={position === 'supine' ? 5 : 13}
                strokeLinecap="round"
                opacity="0.7"
              />
              <text x="14" y="34" fill="#94a3b8" fontSize="9" fontFamily="monospace">
                Maternal IVC
              </text>
              <text x="14" y="47" fill={position === 'supine' ? '#fda4af' : '#7dd3fc'} fontSize="8.5" fontFamily="monospace">
                {position === 'supine' ? 'COMPRESSED' : 'PATENT FLOW'}
              </text>
            </g>

            {/* Uterine Fundus & Myometrium with contraction pulse */}
            <motion.path
              d="M 120 115 C 118 42, 298 34, 304 118 C 308 178, 252 204, 232 222 L 194 222 C 174 204, 122 178, 120 115 Z"
              fill="url(#uterusWallGrad)"
              stroke="#fb7185"
              strokeWidth="3"
              animate={stage === 'latent' ? { scale: 1 } : { scale: [1, 0.975, 1] }}
              transition={{ duration: stage === 'delivery' ? 2.2 : 3.6, repeat: Infinity }}
              style={{ transformOrigin: '212px 125px' }}
            />

            {/* Amniotic Cavity */}
            <ellipse cx="212" cy="118" rx="76" ry="70" fill="url(#amnioticGrad)" stroke="#38bdf8" strokeOpacity="0.35" strokeWidth="1.5" />

            {/* Placenta attached to upper fundal wall */}
            <path
              d="M 152 68 Q 212 42 272 70 Q 252 86 212 82 Q 172 86 152 68 Z"
              fill="#be123c"
              stroke="#fda4af"
              strokeWidth="1.5"
            />
            <text x="212" y="67" textAnchor="middle" fill="#ffe4e6" fontSize="8.5" fontFamily="monospace" fontWeight="700">
              PLACENTA
            </text>

            {/* Umbilical Cord with animated oxygenated blood pulses */}
            <path
              d="M 212 80 C 248 92, 254 128, 224 134"
              fill="none"
              stroke="#f43f5e"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            {[0, 0.35, 0.7].map((delay, idx) => (
              <motion.circle
                key={idx}
                r="3.2"
                fill={position === 'supine' ? '#fbbf24' : '#67e8f9'}
                animate={{
                  cx: [212, 246, 244, 224],
                  cy: [80, 96, 124, 134],
                  opacity: [0, 1, 1, 0],
                }}
                transition={{ duration: cordFlowSec, repeat: Infinity, delay: delay * cordFlowSec, ease: 'linear' }}
              />
            ))}

            {/* Sculpted Fetus in Vertex (Head-Down) Presentation */}
            <motion.g
              animate={{ y: stage === 'delivery' ? 14 : stage === 'active' ? 6 : 0 }}
              transition={{ type: 'spring', stiffness: 90, damping: 16 }}
            >
              {/* Curled Fetal Torso & Spine */}
              <path
                d="M 192 98 C 166 104, 162 142, 188 158 C 206 168, 226 156, 228 136 C 230 116, 212 94, 192 98 Z"
                fill="url(#fetusSkin)"
                stroke="#ea580c"
                strokeWidth="1.2"
              />
              {/* Fetal Head (Vertex Presentation engaged in pelvis) */}
              <circle cx="212" cy="166" r="21" fill="url(#fetusSkin)" stroke="#ea580c" strokeWidth="1.3" />
              {/* Fetal Eye & Ear Detail */}
              <path d="M 218 164 Q 222 167 225 164" stroke="#7c2d12" strokeWidth="1.4" fill="none" />
              {/* Pulsing Fetal Heart */}
              <motion.circle
                cx="202"
                cy="132"
                r="6"
                fill="#e11d48"
                animate={{ scale: [1, 1.38, 1] }}
                transition={{ duration: 60 / fhr, repeat: Infinity }}
                style={{ transformOrigin: '202px 132px' }}
              />
            </motion.g>

            {/* Cervix Dilation Ring at Bottom */}
            <line
              x1={212 - dilationCm * 2.8}
              y1="226"
              x2={212 + dilationCm * 2.8}
              y2="226"
              stroke="#2dd4bf"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <text x="212" y="242" textAnchor="middle" fill="#5eead4" fontSize="9.5" fontFamily="monospace" fontWeight="700">
              CERVICAL DILATION: {dilationCm} cm
            </text>
          </svg>
        </div>

        <div className="lg:col-span-5 space-y-3">
          <div className="flex gap-1.5">
            {(['latent', 'active', 'delivery'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStage(s)}
                className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold capitalize border ${
                  stage === s
                    ? 'bg-teal-700 border-teal-500 text-white'
                    : 'bg-slate-900 border-slate-800 text-slate-300'
                }`}
              >
                {s} ({s === 'latent' ? '3cm' : s === 'active' ? '7cm' : '10cm'})
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs font-mono">
            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
              <p className="text-slate-400">Fetal Heart Rate</p>
              <p className={`text-lg font-bold tabular-nums ${fhr < 110 ? 'text-rose-400' : 'text-emerald-400'}`}>
                {fhr} bpm
              </p>
            </div>
            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
              <p className="text-slate-400">Uteroplacental Flow</p>
              <p className={`text-sm font-bold ${position === 'supine' ? 'text-rose-400' : 'text-teal-300'}`}>
                {position === 'supine' ? 'Reduced (Hypotension)' : 'Optimal O2 Delivery'}
              </p>
            </div>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-300 leading-relaxed">
            {position === 'supine' ? (
              <span className="text-rose-200">
                <strong className="text-rose-400">Supine Hypotensive Syndrome:</strong> The gravid uterus compresses the maternal inferior vena cava, dropping venous return and causing late FHR decelerations. Turn the mother immediately onto her <strong>left lateral side</strong>.
              </span>
            ) : (
              <span>
                <strong className="text-emerald-400">Left Lateral Decubitus:</strong> Displaces the uterus off the vena cava, restoring maternal cardiac output, placental perfusion, and reassuring moderate FHR variability (110–160 bpm).
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ---------------- 2. SYNAPTIC CLEFT & NEUROTRANSMITTER SIMULATOR ---------------- */
const NeuroSynapseSim: React.FC<{ title?: string }> = ({ title }) => {
  const [mode, setMode] = useState<'depleted' | 'ssri' | 'balanced'>('ssri');

  const molecules = mode === 'depleted' ? 4 : mode === 'ssri' ? 11 : 9;

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-100 overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Brain className="w-4 h-4 text-violet-400" />
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-violet-300">
            Synaptic Cleft &amp; Neurotransmitter Action · {title || 'Neurobiology'}
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {([
            ['depleted', 'Low Serotonin'],
            ['ssri', 'SSRI Reuptake Block'],
            ['balanced', 'Therapeutic Calm'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setMode(id)}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold border ${
                mode === id
                  ? 'bg-violet-600 border-violet-400 text-white'
                  : 'bg-slate-900 border-slate-700 text-slate-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 items-center">
        <div className="lg:col-span-7 bg-slate-900/80 rounded-xl border border-slate-800 p-2">
          <svg viewBox="0 0 420 220" className="w-full h-auto">
            {/* Presynaptic Axon Terminal */}
            <path
              d="M 140 0 L 140 42 C 140 88, 95 94, 95 104 L 325 104 C 325 94, 280 88, 280 42 L 280 0 Z"
              fill="#1e1b4b"
              stroke="#818cf8"
              strokeWidth="2"
            />
            <text x="210" y="24" textAnchor="middle" fill="#c7d2fe" fontSize="9.5" fontFamily="monospace" fontWeight="700">
              PRESYNAPTIC NEURON (AXON TERMINAL)
            </text>

            {/* Synaptic Vesicles */}
            {[168, 210, 252].map((cx, i) => (
              <g key={i}>
                <circle cx={cx} cy="56" r="14" fill="#312e81" stroke="#a5b4fc" strokeWidth="1.4" />
                <circle cx={cx - 4} cy="54" r="2.5" fill="#38bdf8" />
                <circle cx={cx + 4} cy="58" r="2.5" fill="#38bdf8" />
                <circle cx={cx} cy="51" r="2.5" fill="#38bdf8" />
              </g>
            ))}

            {/* SERT Reuptake Transporter Pump on Left */}
            <rect x="108" y="92" width="26" height="18" rx="5" fill="#475569" stroke="#94a3b8" strokeWidth="1.5" />
            <text x="121" y="86" textAnchor="middle" fill="#cbd5e1" fontSize="8" fontFamily="monospace">
              SERT
            </text>
            {mode === 'ssri' && (
              <motion.g initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                <rect x="111" y="98" width="20" height="14" rx="7" fill="#f59e0b" stroke="#fef3c7" strokeWidth="1.2" />
                <text x="121" y="123" textAnchor="middle" fill="#fcd34d" fontSize="8" fontFamily="monospace" fontWeight="700">
                  SSRI BLOCK
                </text>
              </motion.g>
            )}

            {/* Animated Serotonin (5-HT) Neurotransmitters in Cleft */}
            {Array.from({ length: molecules }).map((_, idx) => {
              const xPos = 148 + (idx % 6) * 24;
              const startY = 108 + Math.floor(idx / 6) * 14;
              return (
                <motion.circle
                  key={`${mode}-${idx}`}
                  cx={xPos}
                  r="4"
                  fill="#38bdf8"
                  animate={
                    mode === 'depleted' && idx % 2 === 0
                      ? { cx: [xPos, 121], cy: [startY, 94], opacity: [1, 0.2] }
                      : { cy: [startY, 152, startY + 12], opacity: [0.6, 1, 0.7] }
                  }
                  transition={{ duration: 1.8 + (idx % 3) * 0.35, repeat: Infinity, ease: 'easeInOut' }}
                />
              );
            })}

            {/* Postsynaptic Dendrite & 5-HT Receptors */}
            <path
              d="M 80 162 Q 210 148 340 162 L 340 220 L 80 220 Z"
              fill="#0f172a"
              stroke="#2dd4bf"
              strokeWidth="2"
            />
            {[145, 190, 235, 280].map((rx, idx) => (
              <path
                key={idx}
                d={`M ${rx - 10} 157 L ${rx - 10} 148 Q ${rx} 156 ${rx + 10} 148 L ${rx + 10} 157`}
                fill="none"
                stroke={mode === 'depleted' ? '#64748b' : '#2dd4bf'}
                strokeWidth="3"
              />
            ))}
            <text x="210" y="194" textAnchor="middle" fill="#5eead4" fontSize="9.5" fontFamily="monospace" fontWeight="700">
              POSTSYNAPTIC 5-HT RECEPTORS · {mode === 'depleted' ? 'LOW SIGNALING' : 'ACTIVE MOOD REGULATION'}
            </text>
          </svg>
        </div>

        <div className="lg:col-span-5 space-y-3 text-xs">
          <div className="p-3.5 rounded-lg bg-slate-900 border border-slate-800 space-y-1.5">
            <p className="font-semibold text-violet-300 uppercase tracking-wider">
              {mode === 'depleted'
                ? 'Rapid Reuptake Depletion'
                : mode === 'ssri'
                ? 'Selective Serotonin Reuptake Inhibitor'
                : 'Integrated Psychosocial + Biological Care'}
            </p>
            <p className="text-slate-300 leading-relaxed">
              {mode === 'depleted'
                ? 'Excessive presynaptic SERT transporter reuptake clears serotonin too rapidly from the synaptic cleft, blunting postsynaptic mood and sleep signaling.'
                : mode === 'ssri'
                ? 'SSRI molecules dock onto the SERT reuptake pump, increasing available serotonin in the cleft to stimulate postsynaptic receptors over 2–4 weeks.'
                : 'Combining therapeutic communication, cognitive restructuring, sleep hygiene, and prescribed pharmacotherapy stabilizes limbic stress pathways.'}
            </p>
          </div>
          <div className="p-3 rounded-lg bg-amber-950/40 border border-amber-800/60 text-amber-200">
            <strong>Nursing Priority:</strong> Screen for suicide risk during the first 2–4 weeks of antidepressant initiation as energy improves before mood, and monitor for Serotonin Syndrome (clonus, hyperthermia, agitation).
          </div>
        </div>
      </div>
    </div>
  );
};

/* ---------------- 3. PATHOLOGY & MICROBIOLOGY VESSEL / PHAGOCYTOSIS SIMULATOR ---------------- */
const PathologyMicrobeSim: React.FC<{ title?: string }> = ({ title }) => {
  const [stage, setStage] = useState<'infection' | 'immune-response' | 'antibiotic-cleared'>('immune-response');

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-100 overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Microscope className="w-4 h-4 text-amber-400" />
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-amber-300">
            Microvascular Inflammation &amp; Pathogen Clearance · {title || 'Pathology & Microbiology'}
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {([
            ['infection', 'Bacterial Invasion'],
            ['immune-response', 'Neutrophil Phagocytosis'],
            ['antibiotic-cleared', 'Asepsis & Lysis'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setStage(id)}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold border ${
                stage === id
                  ? 'bg-amber-600 border-amber-400 text-white'
                  : 'bg-slate-900 border-slate-700 text-slate-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 items-center">
        <div className="lg:col-span-8 bg-slate-900/80 rounded-xl border border-slate-800 p-2">
          <svg viewBox="0 0 460 190" className="w-full h-auto">
            {/* Endothelial Vessel Walls */}
            <rect x="0" y="12" width="460" height="22" fill="#7f1d1d" />
            <rect x="0" y="156" width="460" height="22" fill="#7f1d1d" />
            <rect x="0" y="34" width="460" height="122" fill="#450a0a" />
            <text x="12" y="27" fill="#fecaca" fontSize="9" fontFamily="monospace">
              VASCULAR ENDOTHELIUM {stage === 'infection' ? '· VASODILATION & LEAKY CAPILLARIES' : '· INTACT BARRIER'}
            </text>

            {/* Flowing Red Blood Cells */}
            {[0, 1, 2, 3, 4].map((i) => (
              <motion.ellipse
                key={i}
                ry="9"
                rx="13"
                cy={56 + (i % 3) * 34}
                fill="#dc2626"
                stroke="#fca5a5"
                strokeWidth="1.2"
                animate={{ cx: [-20, 480] }}
                transition={{ duration: 4.5, repeat: Infinity, delay: i * 0.9, ease: 'linear' }}
              />
            ))}

            {/* Rod-shaped Bacteria */}
            {stage !== 'antibiotic-cleared' &&
              [160, 225, 290, 340].map((bx, i) => (
                <motion.g
                  key={i}
                  animate={
                    stage === 'infection'
                      ? { x: [0, 12, -8, 0], y: [0, -6, 6, 0] }
                      : { scale: [1, 0.7, 0.4], opacity: [1, 0.7, 0.25] }
                  }
                  transition={{ duration: 2.2, repeat: Infinity, delay: i * 0.2 }}
                  style={{ transformOrigin: `${bx}px ${90 + (i % 2) * 26}px` }}
                >
                  <rect
                    x={bx}
                    y={86 + (i % 2) * 26}
                    width="24"
                    height="10"
                    rx="5"
                    fill="#84cc16"
                    stroke="#d9f99d"
                    strokeWidth="1.2"
                  />
                </motion.g>
              ))}

            {/* Neutrophil (WBC) engulfing pathogens */}
            {stage === 'immune-response' && (
              <motion.g
                animate={{ x: [0, 70, 130, 0] }}
                transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
              >
                <circle cx="135" cy="100" r="24" fill="#e0f2fe" fillOpacity="0.88" stroke="#38bdf8" strokeWidth="2" />
                <path d="M 124 96 Q 135 84 146 96 Q 144 112 135 104 Q 124 112 124 96 Z" fill="#4338ca" />
                <text x="135" y="138" textAnchor="middle" fill="#bae6fd" fontSize="8.5" fontFamily="monospace" fontWeight="700">
                  NEUTROPHIL (WBC)
                </text>
              </motion.g>
            )}

            {/* Cleared state indicator */}
            {stage === 'antibiotic-cleared' && (
              <g>
                <circle cx="230" cy="95" r="34" fill="#064e3b" fillOpacity="0.6" stroke="#34d399" strokeWidth="2" strokeDasharray="4 3" />
                <text x="230" y="92" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontFamily="monospace" fontWeight="700">
                  PATHOGENS LYSED
                </text>
                <text x="230" y="106" textAnchor="middle" fill="#a7f3d0" fontSize="8.5" fontFamily="monospace">
                  Normal Perfusion Restored
                </text>
              </g>
            )}
          </svg>
        </div>

        <div className="lg:col-span-4 space-y-2.5 text-xs">
          <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-1">
            <p className="font-semibold text-amber-300">Pathophysiology Cue</p>
            <p className="text-slate-300 leading-relaxed">
              {stage === 'infection'
                ? 'Bacterial endotoxins trigger inflammatory cytokines → capillary leak, fever, tachycardia, and rising serum lactate.'
                : stage === 'immune-response'
                ? 'Leukocytes marginate along the endothelium and migrate via chemotaxis to phagocytose invading microbes (WBC rises).'
                : 'Targeted antimicrobial therapy + sterile aseptic technique eliminates the bacterial burden and restores endothelial integrity.'}
            </p>
          </div>
          <p className="text-slate-400">
            Clinical link: Always collect blood/wound cultures <strong>before</strong> starting empiric IV antibiotics and maintain strict hand hygiene.
          </p>
        </div>
      </div>
    </div>
  );
};

/* ---------------- 4. COMMUNITY HEALTH HERD IMMUNITY SIMULATOR ---------------- */
const CommunityHerdSim: React.FC<{ title?: string }> = ({ title }) => {
  const [coveragePct, setCoveragePct] = useState(80);

  const citizens = useMemo(() => {
    const total = 24;
    const vaccinatedCount = Math.round((coveragePct / 100) * total);
    return Array.from({ length: total }, (_, idx) => {
      if (idx === 0) return 'index-case' as const;
      if (idx <= vaccinatedCount) return 'vaccinated' as const;
      return coveragePct >= 80 ? ('protected-indirect' as const) : ('infected' as const);
    });
  }, [coveragePct]);

  const secondaryCases = citizens.filter((c) => c === 'infected').length;

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-100 overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-teal-400" />
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-teal-300">
            Community Herd Immunity &amp; Outbreak Barrier · {title || 'Public Health'}
          </span>
        </div>
        <span className="text-xs font-mono font-bold text-emerald-300 tabular-nums">
          Vaccination Coverage: {coveragePct}%
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 items-center">
        <div className="lg:col-span-7 p-4 rounded-xl bg-slate-900 border border-slate-800">
          <div className="grid grid-cols-6 gap-3">
            {citizens.map((status, idx) => (
              <motion.div
                key={`${idx}-${status}`}
                animate={
                  status === 'index-case' || status === 'infected'
                    ? { scale: [1, 1.12, 1] }
                    : { scale: 1 }
                }
                transition={{ duration: 1.3, repeat: Infinity }}
                className={`h-11 rounded-lg border flex flex-col items-center justify-center text-[10px] font-mono ${
                  status === 'vaccinated'
                    ? 'bg-emerald-950/70 border-emerald-500/70 text-emerald-300'
                    : status === 'protected-indirect'
                    ? 'bg-sky-950/70 border-sky-500/70 text-sky-300'
                    : 'bg-rose-950/80 border-rose-500 text-rose-200'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{status === 'vaccinated' ? 'IMM' : status === 'protected-indirect' ? 'SAFE' : 'INF'}</span>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-3 text-xs">
          <label className="block space-y-1.5">
            <span className="font-semibold text-slate-200">
              Adjust Community Immunization Coverage ({coveragePct}%)
            </span>
            <input
              type="range"
              min={20}
              max={92}
              step={4}
              value={coveragePct}
              onChange={(e) => setCoveragePct(Number(e.target.value))}
              className="w-full accent-teal-500"
            />
          </label>

          <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-1">
            <p className={`font-semibold ${secondaryCases === 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {secondaryCases === 0
                ? 'Herd Immunity Threshold Reached — Outbreak Blocked'
                : `Active Outbreak — ${secondaryCases} Vulnerable Residents Infected`}
            </p>
            <p className="text-slate-300 leading-relaxed">
              When immunization exceeds the herd threshold (~80–95% depending on R0), transmission chains break and protect infants and immunocompromised residents who cannot be vaccinated.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ---------------- 5. HOSPITAL BED POSITIONING & PRESSURE OFFLOADING SIMULATOR ---------------- */
const BedsidePositioningSim: React.FC<{ title?: string }> = ({ title }) => {
  const [pos, setPos] = useState<'supine' | 'semi-fowlers' | 'high-fowlers'>('semi-fowlers');
  const angle = pos === 'supine' ? 0 : pos === 'semi-fowlers' ? 35 : 65;

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-100 overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BedDouble className="w-4 h-4 text-teal-400" />
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-teal-300">
            Hospital Bed Positioning &amp; Pressure Offloading · {title || 'Fundamentals of Nursing'}
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {([
            ['supine', 'Supine (0°)'],
            ['semi-fowlers', "Semi-Fowler's (35°)"],
            ['high-fowlers', "High-Fowler's (65°)"],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setPos(id)}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold border ${
                pos === id
                  ? 'bg-teal-600 border-teal-400 text-white'
                  : 'bg-slate-900 border-slate-700 text-slate-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 items-center">
        <div className="lg:col-span-7 bg-slate-900/80 rounded-xl border border-slate-800 p-2">
          <svg viewBox="0 0 420 205" className="w-full h-auto">
            <defs>
              <radialGradient id="bedSkin3D" cx="38%" cy="32%" r="68%">
                <stop offset="0%" stopColor="#fde0c8" />
                <stop offset="60%" stopColor="#eab38c" />
                <stop offset="100%" stopColor="#b0724d" />
              </radialGradient>
              <linearGradient id="bedGown3D" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="55%" stopColor="#0284c7" />
                <stop offset="100%" stopColor="#0c4a6e" />
              </linearGradient>
              <linearGradient id="bedMattress3D" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#334155" />
                <stop offset="100%" stopColor="#0f172a" />
              </linearGradient>
              <radialGradient id="bedLung3D" cx="42%" cy="38%" r="65%">
                <stop offset="0%" stopColor="#5eead4" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#0f766e" stopOpacity="0.85" />
              </radialGradient>
            </defs>

            {/* Hospital Bed Frame & Castors */}
            <rect x="38" y="156" width="344" height="10" rx="3" fill="#475569" stroke="#64748b" strokeWidth="0.8" />
            <rect x="52" y="166" width="8" height="22" fill="#64748b" />
            <rect x="358" y="166" width="8" height="22" fill="#64748b" />
            <circle cx="56" cy="190" r="5" fill="#94a3b8" />
            <circle cx="362" cy="190" r="5" fill="#94a3b8" />

            {/* Lower Flat Mattress + Heel-Offloading Pillow + Sculpted Lower Limbs */}
            <rect x="198" y="138" width="178" height="18" rx="4" fill="url(#bedMattress3D)" stroke="#475569" strokeWidth="1" />
            {/* Heel-Float Pillow */}
            <rect x="292" y="129" width="46" height="9" rx="4.5" fill="#cbd5e1" fillOpacity="0.85" stroke="#94a3b8" strokeWidth="0.8" />
            {/* Sculpted Thigh, Knee, Calf & Floating Foot */}
            <path
              d="M 196 121 C 222 117, 250 119, 272 123 C 296 125, 322 123, 344 123 L 351 107 C 354 103, 360 105, 359 111 L 353 130 C 351 134, 346 135, 338 134 L 270 135 L 198 137 Z"
              fill="url(#bedSkin3D)"
              stroke="#b45309"
              strokeOpacity="0.4"
              strokeWidth="0.8"
            />

            {/* Articulated Backrest & Sculpted Upper Body rotating at hip pivot (198, 152) */}
            <motion.g
              animate={{ rotate: angle }}
              transition={{ type: 'spring', stiffness: 100, damping: 16 }}
              style={{ transformOrigin: '198px 152px' }}
            >
              <rect x="54" y="138" width="144" height="16" rx="4" fill="url(#bedMattress3D)" stroke="#2dd4bf" strokeWidth="1.2" />
              {/* Head Pillow */}
              <rect x="64" y="127" width="32" height="11" rx="5" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="0.8" />
              {/* Sculpted Patient Torso (Hospital Gown) */}
              <path
                d="M 103 121 C 118 113, 148 113, 174 117 L 199 120 L 198 137 L 103 136 C 98 135, 98 124, 103 121 Z"
                fill="url(#bedGown3D)"
                stroke="#7dd3fc"
                strokeOpacity="0.45"
                strokeWidth="0.9"
              />
              {/* Animated 3D Thoracic Lung Zone inside Torso */}
              <motion.path
                d="M 122 120 C 134 117, 156 117, 166 123 C 166 130, 152 133, 134 132 C 122 131, 118 125, 122 120 Z"
                fill="url(#bedLung3D)"
                animate={{
                  scaleY: pos === 'high-fowlers' ? [1, 1.24, 1] : pos === 'semi-fowlers' ? [1, 1.16, 1] : [1, 1.08, 1],
                }}
                transition={{ duration: 2.8, repeat: Infinity }}
                style={{ transformOrigin: '144px 125px' }}
              />
              {/* Resting Forearm */}
              <path
                d="M 118 127 C 134 131, 154 132, 174 129"
                fill="none"
                stroke="url(#bedSkin3D)"
                strokeWidth="6.5"
                strokeLinecap="round"
              />
              {/* Sculpted Head & Neck Profile */}
              <path d="M 94 123 L 106 124 L 104 132 L 92 130 Z" fill="url(#bedSkin3D)" />
              <path
                d="M 79 107 C 87 107, 93 113, 94 120 C 94 126, 89 131, 82 131 C 74 131, 68 125, 68 118 C 68 111, 73 107, 79 107 Z"
                fill="url(#bedSkin3D)"
                stroke="#c2410c"
                strokeOpacity="0.45"
                strokeWidth="0.9"
              />
            </motion.g>

            {/* Sacral Pressure & Shear Hotspot Indicator */}
            <motion.circle
              cx="198"
              cy="142"
              r="8.5"
              fill={pos === 'high-fowlers' ? '#f43f5e' : pos === 'semi-fowlers' ? '#f59e0b' : '#38bdf8'}
              fillOpacity="0.42"
              animate={{ scale: [1, 1.35, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              style={{ transformOrigin: '198px 142px' }}
            />
            <text x="202" y="186" textAnchor="middle" fill="#fda4af" fontSize="8.5" fontFamily="monospace">
              SACRAL SHEAR ZONE ({pos === 'high-fowlers' ? 'HIGH' : pos === 'semi-fowlers' ? 'MODERATE' : 'LOW'})
            </text>
          </svg>
        </div>

        <div className="lg:col-span-5 space-y-2.5 text-xs">
          <div className="p-3.5 rounded-lg bg-slate-900 border border-slate-800 space-y-1.5">
            <p className="font-semibold text-teal-300">
              {pos === 'supine'
                ? 'Supine (0°) — Spinal Alignment & Assessment'
                : pos === 'semi-fowlers'
                ? "Semi-Fowler's (30–45°) — Aspiration & VAP Prevention"
                : "High-Fowler's (60–90°) — Maximum Diaphragmatic Expansion"}
            </p>
            <p className="text-slate-300 leading-relaxed">
              {pos === 'supine'
                ? 'Used for abdominal exams and post-spinal procedures; monitor occipital, sacral, and heel pressure points and reposition every 2 hours.'
                : pos === 'semi-fowlers'
                ? 'Gold standard for enteral tube feeding, mechanical ventilation (VAP bundle), and mild dyspnea while balancing sacral shear.'
                : 'Maximizes chest excursion in acute pulmonary edema, COPD, or severe dyspnea; elevate knee gatch slightly to prevent sliding shear.'}
            </p>
          </div>
          <p className="text-slate-400">
            Braden Scale safety: Float heels off mattress with a pillow and turn immobile patients every 2 hours.
          </p>
        </div>
      </div>
    </div>
  );
};

/* ---------------- 6. OSMOTIC RBC & NUTRITION SIMULATOR ---------------- */
const OsmosisNutritionSim: React.FC<{ title?: string }> = ({ title }) => {
  const [tonicity, setTonicity] = useState<'hypotonic' | 'isotonic' | 'hypertonic'>('isotonic');

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-100 overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Droplets className="w-4 h-4 text-sky-400" />
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-sky-300">
            Cellular Osmosis &amp; Fluid-Nutrient Shift · {title || 'Nutrition & Fluids'}
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {([
            ['hypotonic', 'Hypotonic (0.45% NS)'],
            ['isotonic', 'Isotonic (0.9% NS / RL)'],
            ['hypertonic', 'Hypertonic (3% NaCl)'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTonicity(id)}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold border ${
                tonicity === id
                  ? 'bg-sky-600 border-sky-400 text-white'
                  : 'bg-slate-900 border-slate-700 text-slate-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 items-center">
        <div className="lg:col-span-6 flex items-center justify-center bg-slate-900/80 rounded-xl border border-slate-800 p-4">
          <svg viewBox="0 0 260 170" className="w-full max-w-[260px] h-auto">
            {/* Water Molecules Moving In/Out */}
            {[0, 1, 2, 3].map((i) => {
              const angle = (i * Math.PI) / 2 + 0.4;
              const outerX = 130 + Math.cos(angle) * 95;
              const outerY = 85 + Math.sin(angle) * 65;
              const innerX = 130 + Math.cos(angle) * 28;
              const innerY = 85 + Math.sin(angle) * 22;
              return (
                <motion.circle
                  key={`${tonicity}-${i}`}
                  r="4.5"
                  fill="#38bdf8"
                  animate={
                    tonicity === 'hypotonic'
                      ? { cx: [outerX, innerX], cy: [outerY, innerY], opacity: [0.3, 1, 0.2] }
                      : tonicity === 'hypertonic'
                      ? { cx: [innerX, outerX], cy: [innerY, outerY], opacity: [0.3, 1, 0.2] }
                      : { cx: [outerX * 0.7 + innerX * 0.3, innerX * 0.7 + outerX * 0.3], cy: [outerY * 0.7 + innerY * 0.3, innerY * 0.7 + outerY * 0.3] }
                  }
                  transition={{ duration: 1.6, repeat: Infinity, repeatType: tonicity === 'isotonic' ? 'reverse' : 'loop' }}
                />
              );
            })}

            {/* Sculpted Red Blood Cell Changing Shape by Tonicity */}
            <motion.ellipse
              cx="130"
              cy="85"
              fill="#dc2626"
              stroke="#fca5a5"
              strokeWidth="3"
              animate={
                tonicity === 'hypotonic'
                  ? { rx: 58, ry: 52 }
                  : tonicity === 'hypertonic'
                  ? { rx: 32, ry: 22 }
                  : { rx: 46, ry: 34 }
              }
              transition={{ type: 'spring', stiffness: 110, damping: 14 }}
            />
            <motion.ellipse
              cx="130"
              cy="85"
              fill="#991b1b"
              animate={
                tonicity === 'hypotonic'
                  ? { rx: 14, ry: 12, opacity: 0.2 }
                  : tonicity === 'hypertonic'
                  ? { rx: 16, ry: 10, opacity: 0.9 }
                  : { rx: 22, ry: 14, opacity: 0.65 }
              }
            />
            <text x="130" y="158" textAnchor="middle" fill="#bae6fd" fontSize="9.5" fontFamily="monospace" fontWeight="700">
              {tonicity === 'hypotonic'
                ? 'H2O ENTERS CELL → SWELLING / LYSIS RISK'
                : tonicity === 'hypertonic'
                ? 'H2O EXITS CELL → SHRINKING (CRENATION)'
                : 'BALANCED OSMOTIC EQUILIBRIUM'}
            </text>
          </svg>
        </div>

        <div className="lg:col-span-6 space-y-2.5 text-xs">
          <div className="p-3.5 rounded-lg bg-slate-900 border border-slate-800 space-y-1.5">
            <p className="font-semibold text-sky-300">Clinical Nursing Application</p>
            <p className="text-slate-300 leading-relaxed">
              {tonicity === 'hypotonic'
                ? 'Hypotonic fluids hydrate intracellular compartments (e.g., hypernatremia/DKA) but are strictly contraindicated in increased intracranial pressure (ICP) due to cerebral edema risk.'
                : tonicity === 'hypertonic'
                ? 'Hypertonic solutions pull water out of swollen cells into the intravascular space (severe hyponatremia/cerebral edema). Infuse slowly via central line and monitor serum Na+ closely.'
                : 'Isotonic fluids (0.9% Normal Saline, Lactated Ringer’s) expand intravascular volume safely in hypovolemia without shifting water across cell membranes.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ---------------- 7. PEDIATRIC HYDRATION & WEIGHT-BASED DOSING SIMULATOR ---------------- */
const PediatricHydrationSim: React.FC<{ title?: string }> = ({ title }) => {
  const [weightKg, setWeightKg] = useState(14);
  const [hydration, setHydration] = useState<'dehydrated' | 'rehydrating'>('rehydrating');

  const paracetamolDoseMg = Math.round(weightKg * 15);
  const maintenanceMlHr =
    weightKg <= 10
      ? weightKg * 4
      : weightKg <= 20
      ? 40 + (weightKg - 10) * 2
      : 60 + (weightKg - 20) * 1;
  const capRefillSec = hydration === 'dehydrated' ? 4.0 : 1.5;

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-100 overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-300">
            Pediatric Hydration &amp; Safe mg/kg Dosing · {title || 'Child Health Nursing'}
          </span>
        </div>
        <div className="flex gap-1.5">
          {(['dehydrated', 'rehydrating'] as const).map((h) => (
            <button
              key={h}
              type="button"
              onClick={() => setHydration(h)}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold border ${
                hydration === h
                  ? h === 'dehydrated'
                    ? 'bg-amber-600 border-amber-400 text-white'
                    : 'bg-emerald-600 border-emerald-400 text-white'
                  : 'bg-slate-900 border-slate-700 text-slate-300'
              }`}
            >
              {h === 'dehydrated' ? 'Moderate Dehydration' : 'ORS / IV Rehydrating'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 items-center">
        <div className="lg:col-span-6 p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
          <label className="block space-y-1 text-xs">
            <div className="flex justify-between font-mono">
              <span className="text-slate-300">Child Weight (Holliday-Segar &amp; mg/kg)</span>
              <span className="text-teal-300 font-bold tabular-nums">{weightKg} kg</span>
            </div>
            <input
              type="range"
              min={4}
              max={32}
              value={weightKg}
              onChange={(e) => setWeightKg(Number(e.target.value))}
              className="w-full accent-emerald-500"
            />
          </label>

          <div className="grid grid-cols-2 gap-2.5 text-xs font-mono">
            <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
              <p className="text-slate-400">Paracetamol (15 mg/kg)</p>
              <p className="text-base font-bold text-emerald-400 tabular-nums">{paracetamolDoseMg} mg/dose</p>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
              <p className="text-slate-400">4-2-1 Maintenance IV</p>
              <p className="text-base font-bold text-sky-400 tabular-nums">{maintenanceMlHr} mL/hr</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-slate-200">Animated Capillary Refill (Nailbed Blanch)</span>
            <span className={`font-mono font-bold tabular-nums ${hydration === 'dehydrated' ? 'text-amber-400' : 'text-emerald-400'}`}>
              {capRefillSec.toFixed(1)} sec
            </span>
          </div>
          <div className="h-5 rounded-full bg-slate-950 border border-slate-800 overflow-hidden p-0.5">
            <motion.div
              key={hydration}
              className={`h-full rounded-full ${hydration === 'dehydrated' ? 'bg-amber-500' : 'bg-rose-400'}`}
              animate={{ width: ['12%', '100%'] }}
              transition={{ duration: capRefillSec, repeat: Infinity, repeatDelay: 0.8, ease: 'easeOut' }}
            />
          </div>
          <p className="text-slate-300 leading-relaxed">
            {hydration === 'dehydrated'
              ? 'Sluggish capillary refill (>3 sec), sunken eyes, dry oral mucosa, and reduced wet diapers signal hypovolemia. Start WHO low-osmolarity ORS or 20 mL/kg isotonic bolus per protocol.'
              : 'Brisk pink capillary refill (<2 sec), moist mucosa, and urine output >= 1–2 mL/kg/hr confirm adequate pediatric tissue perfusion.'}
          </p>
        </div>
      </div>
    </div>
  );
};

/* ---------------- 8. WOUND HEALING & LAYERED TISSUE REPAIR SIMULATOR ---------------- */
const WoundHealingSim: React.FC<{ title?: string }> = ({ title }) => {
  const [phase, setPhase] = useState<'hemostasis' | 'inflammation' | 'proliferation'>('proliferation');

  const gapWidth = phase === 'hemostasis' ? 86 : phase === 'inflammation' ? 68 : 22;
  const leftEdge = 210 - gapWidth / 2;
  const rightEdge = 210 + gapWidth / 2;

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-100 overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-rose-400" />
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-rose-300">
            Dermal Wound Healing &amp; Tissue Repair · {title || 'Surgical & Wound Care'}
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ['hemostasis', '1. Hemostasis & Fibrin'],
              ['inflammation', '2. Macrophage Cleanup'],
              ['proliferation', '3. Granulation & Closure'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setPhase(id)}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold border whitespace-nowrap ${
                phase === id
                  ? 'bg-rose-600 border-rose-400 text-white'
                  : 'bg-slate-900 border-slate-700 text-slate-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 items-center">
        <div className="lg:col-span-7 bg-slate-900/80 rounded-xl border border-slate-800 p-2">
          <svg viewBox="0 0 420 190" className="w-full h-auto">
            {/* Subcutaneous tissue & capillary bed */}
            <rect x="0" y="136" width="420" height="54" fill="#451a03" />
            <path d="M 0 162 Q 110 152 210 164 T 420 160" fill="none" stroke="#dc2626" strokeWidth="6" strokeOpacity="0.7" />
            {/* Dermis Layer */}
            <rect x="0" y="64" width={leftEdge} height="72" fill="#9a3412" />
            <rect x={rightEdge} y="64" width={420 - rightEdge} height="72" fill="#9a3412" />
            {/* Epidermis Surface Layer */}
            <rect x="0" y="42" width={leftEdge} height="22" rx="4" fill="#d6a582" />
            <rect x={rightEdge} y="42" width={420 - rightEdge} height="22" rx="4" fill="#d6a582" />

            {/* Wound Bed Granulation / Clot Matrix */}
            <motion.rect
              x={leftEdge}
              y={phase === 'proliferation' ? 54 : 68}
              width={gapWidth}
              height={phase === 'proliferation' ? 82 : 68}
              rx="6"
              fill={phase === 'hemostasis' ? '#7f1d1d' : phase === 'inflammation' ? '#991b1b' : '#e11d48'}
              fillOpacity="0.82"
              animate={{ opacity: [0.76, 0.92, 0.76] }}
              transition={{ duration: 2.6, repeat: Infinity }}
            />

            {/* Phase-specific cellular activity */}
            {phase === 'hemostasis' && (
              <g stroke="#fde68a" strokeWidth="1.4" strokeOpacity="0.75">
                <line x1={leftEdge + 8} y1="76" x2={rightEdge - 8} y2="112" />
                <line x1={rightEdge - 8} y1="76" x2={leftEdge + 8} y2="112" />
                <line x1={leftEdge + 12} y1="95" x2={rightEdge - 12} y2="95" />
              </g>
            )}

            {phase === 'inflammation' &&
              [190, 210, 230].map((cx, i) => (
                <motion.circle
                  key={i}
                  cx={cx}
                  cy={96 + (i % 2) * 16}
                  r="7"
                  fill="#e0f2fe"
                  stroke="#38bdf8"
                  strokeWidth="1.5"
                  animate={{ y: [-6, 6, -6], scale: [0.95, 1.12, 0.95] }}
                  transition={{ duration: 1.9, repeat: Infinity, delay: i * 0.35 }}
                />
              ))}

            {phase === 'proliferation' && (
              <motion.path
                d={`M ${leftEdge} 52 Q 210 46 ${rightEdge} 52`}
                fill="none"
                stroke="#fed7aa"
                strokeWidth="5"
                strokeLinecap="round"
                animate={{ opacity: [0.7, 1, 0.7] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            )}

            <text x="12" y="57" fill="#451a03" fontSize="8.5" fontFamily="monospace" fontWeight="700">
              EPIDERMIS
            </text>
            <text x="12" y="104" fill="#fed7aa" fontSize="8.5" fontFamily="monospace" fontWeight="700">
              DERMIS
            </text>
            <text x="12" y="154" fill="#fdba74" fontSize="8.5" fontFamily="monospace">
              CAPILLARY BED &amp; SUBCUTANEOUS TISSUE
            </text>
          </svg>
        </div>

        <div className="lg:col-span-5 space-y-2.5 text-xs">
          <div className="p-3.5 rounded-lg bg-slate-900 border border-slate-800 space-y-1.5">
            <p className="font-semibold text-rose-300">
              {phase === 'hemostasis'
                ? 'Hemostasis (Minutes): Vasoconstriction & Fibrin Plug'
                : phase === 'inflammation'
                ? 'Inflammatory Phase (Days 1–4): Neutrophils & Macrophages'
                : 'Proliferation (Days 4–21): Beefy-Red Granulation & Contraction'}
            </p>
            <p className="text-slate-300 leading-relaxed">
              {phase === 'hemostasis'
                ? 'Platelets aggregate and form a cross-linked fibrin clot to halt bleeding and provide a scaffold for incoming repair cells.'
                : phase === 'inflammation'
                ? 'Macrophages phagocytose bacteria and necrotic debris; mild warmth/erythema is normal, whereas purulence or spreading redness signals infection.'
                : 'Fibroblasts lay down collagen and new capillary loops (angiogenesis) while keratinocytes migrate across moist wound beds.'}
            </p>
          </div>
          <p className="text-slate-400">
            Nursing priority: Maintain sterile moist wound healing, assess REEDA (Redness, Edema, Ecchymosis, Discharge, Approximation), and optimize protein &amp; vitamin C intake.
          </p>
        </div>
      </div>
    </div>
  );
};

/* ---------------- 9. RENAL NEPHRON & GLOMERULAR FILTRATION SIMULATOR ---------------- */
const RenalNephronSim: React.FC<{ title?: string }> = ({ title }) => {
  const [state, setState] = useState<'normal' | 'aki' | 'resuscitated'>('normal');
  const gfr = state === 'normal' ? 105 : state === 'aki' ? 28 : 86;
  const urineMlHr = state === 'normal' ? 65 : state === 'aki' ? 14 : 52;
  const flowSec = state === 'aki' ? 3.8 : state === 'resuscitated' ? 1.8 : 1.3;

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-100 overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Droplets className="w-4 h-4 text-amber-400" />
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-amber-300">
            Renal Glomerular Ultrafiltration &amp; Nephron · {title || 'Renal Physiology'}
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ['normal', 'Normal GFR'],
              ['aki', 'Prerenal AKI (Oliguria)'],
              ['resuscitated', 'IV Fluid Restored'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setState(id)}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold border whitespace-nowrap ${
                state === id
                  ? id === 'aki'
                    ? 'bg-rose-600 border-rose-400 text-white'
                    : 'bg-teal-600 border-teal-400 text-white'
                  : 'bg-slate-900 border-slate-700 text-slate-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 items-center">
        <div className="lg:col-span-7 bg-slate-900/80 rounded-xl border border-slate-800 p-2">
          <svg viewBox="0 0 420 200" className="w-full h-auto">
            {/* Afferent & Efferent Arterioles */}
            <path
              d="M 24 68 L 104 68"
              stroke="#ef4444"
              strokeWidth={state === 'aki' ? 5 : 11}
              strokeLinecap="round"
            />
            <path d="M 104 106 L 38 118" stroke="#f87171" strokeWidth="7" strokeLinecap="round" />
            <text x="16" y="54" fill="#fca5a5" fontSize="8.5" fontFamily="monospace">
              AFFERENT ARTERIOLE ({state === 'aki' ? 'CONSTRICTED' : 'PATENT'})
            </text>

            {/* Bowman's Capsule & Glomerular Capillary Tuft */}
            <path
              d="M 108 42 C 154 42, 168 68, 168 88 C 168 112, 154 134, 108 134 C 82 134, 76 112, 76 88 C 76 62, 84 42, 108 42 Z"
              fill="#1e293b"
              stroke="#fbbf24"
              strokeWidth="2.5"
            />
            <path
              d="M 96 72 C 110 56, 134 62, 126 84 C 142 96, 118 116, 102 104 C 88 94, 108 82, 116 86"
              fill="none"
              stroke="#dc2626"
              strokeWidth="5"
              strokeLinecap="round"
            />

            {/* Proximal Convoluted Tubule -> Loop of Henle -> Collecting Duct */}
            <path
              d="M 168 88 C 204 88, 206 58, 238 68 C 260 76, 250 156, 276 156 C 302 156, 294 64, 326 64 L 368 64 L 368 178"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="12"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeOpacity="0.32"
            />
            <path
              d="M 168 88 C 204 88, 206 58, 238 68 C 260 76, 250 156, 276 156 C 302 156, 294 64, 326 64 L 368 64 L 368 178"
              fill="none"
              stroke="#7dd3fc"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Animated Glomerular Filtrate Droplets */}
            {[0, 0.33, 0.66].map((d, i) => (
              <circle key={`${state}-${i}`} r="4.2" fill={state === 'aki' ? '#f59e0b' : '#fde047'}>
                <animateMotion
                  dur={`${flowSec * 2.2}s`}
                  begin={`${-d * flowSec * 2.2}s`}
                  repeatCount="indefinite"
                  path="M 168 88 C 204 88, 206 58, 238 68 C 260 76, 250 156, 276 156 C 302 156, 294 64, 326 64 L 368 64 L 368 178"
                />
              </circle>
            ))}

            <text x="276" y="180" textAnchor="middle" fill="#bae6fd" fontSize="8.5" fontFamily="monospace">
              LOOP OF HENLE
            </text>
            <text x="368" y="48" textAnchor="middle" fill="#fde047" fontSize="8.5" fontFamily="monospace">
              URINE ({urineMlHr} mL/hr)
            </text>
          </svg>
        </div>

        <div className="lg:col-span-5 space-y-2.5 text-xs">
          <div className="grid grid-cols-2 gap-2 font-mono">
            <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
              <p className="text-slate-400">Est. GFR</p>
              <p className={`text-lg font-bold tabular-nums ${gfr < 60 ? 'text-rose-400' : 'text-emerald-400'}`}>
                {gfr} mL/min
              </p>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
              <p className="text-slate-400">Urine Output</p>
              <p className={`text-lg font-bold tabular-nums ${urineMlHr < 30 ? 'text-rose-400' : 'text-sky-300'}`}>
                {urineMlHr} mL/hr
              </p>
            </div>
          </div>
          <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 leading-relaxed">
            {state === 'aki'
              ? 'Hypotension or dehydration constricts afferent arteriolar perfusion, dropping glomerular hydrostatic pressure and urine output below 30 mL/hr (0.5 mL/kg/hr) — alert provider immediately.'
              : state === 'resuscitated'
              ? 'Isotonic crystalloid resuscitation restores renal perfusion pressure, reversing prerenal azotemia before acute tubular necrosis develops.'
              : 'Healthy glomerular filtration clears urea, creatinine, and excess potassium while tubules selectively reabsorb glucose, amino acids, and water.'}
          </div>
        </div>
      </div>
    </div>
  );
};

function resolveSpecimenFromTitle(title: string, diagramKind: DiagramKind): SpecimenKind {
  const t = title.toLowerCase();
  if (
    t.includes('triceps') ||
    t.includes('push') ||
    t.includes('extension') ||
    t.includes('crutch') ||
    t.includes('olecranon') ||
    t.includes('ulnar')
  ) {
    return 'elbow-triceps';
  }
  if (
    t.includes('ankle') ||
    t.includes('calf') ||
    t.includes('achilles') ||
    t.includes('heel') ||
    t.includes('gait') ||
    t.includes('ambulat') ||
    t.includes('dvt') ||
    t.includes('venous return') ||
    t.includes('foot') ||
    t.includes('plantar') ||
    t.includes('tibia') ||
    t.includes('mobility')
  ) {
    return 'ankle-achilles';
  }
  if (t.includes('heart') || t.includes('cardiac') || t.includes('valve') || diagramKind === 'cardiovascular') {
    return 'cardiac-valves';
  }
  if (t.includes('lung') || t.includes('respir') || t.includes('diaphragm') || diagramKind === 'respiratory') {
    return 'thorax-breathing';
  }
  return 'elbow-biceps';
}

/* ---------------- MASTER TOPIC ROUTER ---------------- */
export const TopicMatchedAnimationStage: React.FC<TopicMatchedAnimationStageProps> = ({
  courseId,
  lessonTitle,
  diagramKind,
  caption,
  compact = false,
}) => {
  const variant = resolveVariant(courseId, lessonTitle, diagramKind);

  return (
    <div className="space-y-2">
      {variant === 'body-cardiac' && (
        <RealisticBodyPhysiologySim initialFocus="cardiac" title={lessonTitle} />
      )}
      {variant === 'body-respiratory' && (
        <RealisticBodyPhysiologySim initialFocus="respiratory" title={lessonTitle} />
      )}
      {variant === 'body-full' && (
        <RealisticBodyPhysiologySim initialFocus="full-body" title={lessonTitle} />
      )}
      {variant === 'anatomy-biomechanics' && (
        <InteractiveAnatomyBiomechanics
          key={resolveSpecimenFromTitle(lessonTitle || '', diagramKind)}
          initialSpecimen={resolveSpecimenFromTitle(lessonTitle || '', diagramKind)}
          compact={compact}
        />
      )}
      {variant === 'wound-healing' && (
        <Stage3DWrapper><WoundHealingSim title={lessonTitle} /></Stage3DWrapper>
      )}
      {variant === 'renal-nephron' && (
        <Stage3DWrapper><RenalNephronSim title={lessonTitle} /></Stage3DWrapper>
      )}
      {variant === 'pharmacology' && (
        <DrugActionPharmacologySim
          key={resolveDrugFromTitle(lessonTitle || '')}
          initialDrug={resolveDrugFromTitle(lessonTitle || '')}
          compact={compact}
        />
      )}
      {variant === 'maternal-uterus' && (
        <Stage3DWrapper><MaternalUterusSim title={lessonTitle} /></Stage3DWrapper>
      )}
      {variant === 'neuro-synapse' && (
        <Stage3DWrapper><NeuroSynapseSim title={lessonTitle} /></Stage3DWrapper>
      )}
      {variant === 'pathology-microbe' && (
        <Stage3DWrapper><PathologyMicrobeSim title={lessonTitle} /></Stage3DWrapper>
      )}
      {variant === 'community-herd' && (
        <Stage3DWrapper><CommunityHerdSim title={lessonTitle} /></Stage3DWrapper>
      )}
      {variant === 'bedside-positioning' && (
        <Stage3DWrapper><BedsidePositioningSim title={lessonTitle} /></Stage3DWrapper>
      )}
      {variant === 'osmosis-nutrition' && (
        <Stage3DWrapper><OsmosisNutritionSim title={lessonTitle} /></Stage3DWrapper>
      )}
      {variant === 'pediatric-hydration' && (
        <Stage3DWrapper><PediatricHydrationSim title={lessonTitle} /></Stage3DWrapper>
      )}

      {caption && (
        <p className="text-xs text-slate-500 dark:text-slate-400 px-1 leading-relaxed">
          {caption}
        </p>
      )}
    </div>
  );
};
