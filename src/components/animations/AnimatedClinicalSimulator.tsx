import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Pause, Play, RotateCcw, ShieldCheck, Sliders } from 'lucide-react';
import { DiagramKind } from '../../types/education';
import { Stage3DWrapper } from './Stage3DWrapper';

interface AnimatedClinicalSimulatorProps {
  kind: DiagramKind;
  caption?: string;
  compact?: boolean;
}

type ScenarioMode = 'baseline' | 'distress' | 'intervention';

interface ProcessNode {
  id: string;
  label: string;
  short: string;
  x: number;
  y: number;
  detail: string;
}

const PROCESS_NODES: Record<
  'nursing-process' | 'medication-safety' | 'mental-health' | 'research-design' | 'administration-cycle',
  { title: string; subtitle: string; nodes: ProcessNode[] }
> = {
  'nursing-process': {
    title: 'Animated ADPIE Clinical Reasoning Cycle',
    subtitle: 'Watch patient cues flow continuously from assessment through outcome evaluation.',
    nodes: [
      { id: 'a', label: '1. Assessment', short: 'Assess', x: 95, y: 78, detail: 'Gather subjective symptoms, vital signs, physical findings, and lab cues.' },
      { id: 'd', label: '2. Diagnosis', short: 'Diagnose', x: 265, y: 48, detail: 'Cluster abnormal cues to prioritize actual and risk nursing diagnoses.' },
      { id: 'p', label: '3. Planning', short: 'Plan', x: 445, y: 78, detail: 'Set measurable SMART patient goals and evidence-based care interventions.' },
      { id: 'i', label: '4. Implementation', short: 'Implement', x: 370, y: 182, detail: 'Execute safe bedside care, medications, teaching, and real-time charting.' },
      { id: 'e', label: '5. Evaluation', short: 'Evaluate', x: 170, y: 182, detail: 'Measure physiological response and revise the care plan if targets are unmet.' },
    ],
  },
  'medication-safety': {
    title: 'Closed-Loop Medication Safety Flow',
    subtitle: 'Toggle Clinical Distress to watch the safety check intercept a near-miss dose error.',
    nodes: [
      { id: 'o', label: '1. Order & Allergy Check', short: 'Order Check', x: 90, y: 78, detail: 'Verify drug name, indication, renal/hepatic labs, and documented allergies.' },
      { id: 'c', label: '2. Dose Math & Double-Check', short: 'Calculate', x: 265, y: 48, detail: 'Perform dimensional analysis + independent RN double-check for high-alert drugs.' },
      { id: 'i', label: '3. Two Patient Identifiers', short: 'Identify', x: 445, y: 78, detail: 'Match full name + DOB/MRN on patient wristband against MAR barcode.' },
      { id: 'a', label: '4. Right Route & Education', short: 'Administer', x: 370, y: 182, detail: 'Administer via verified route, assess swallowing/IV patency, explain side effects.' },
      { id: 'm', label: '5. Chart & Reassess', short: 'Monitor', x: 170, y: 182, detail: 'Document immediately after giving and evaluate therapeutic/adverse response.' },
    ],
  },
  'mental-health': {
    title: 'Therapeutic Nurse-Patient Interaction Loop',
    subtitle: 'Observe how calm empathetic communication lowers patient distress arousal.',
    nodes: [
      { id: 'o', label: '1. Orientation & Safety', short: 'Trust', x: 95, y: 80, detail: 'Establish calm tone, non-threatening posture, and clear therapeutic boundaries.' },
      { id: 'm', label: '2. MSE & Risk Screening', short: 'MSE / Risk', x: 265, y: 48, detail: 'Assess mood, affect, speech, thought content, hallucinations, and direct safety risk.' },
      { id: 'w', label: '3. Active Listening', short: 'Empathy', x: 445, y: 80, detail: 'Use open-ended questions, reflection, and silence; avoid arguing with delusions.' },
      { id: 'c', label: '4. Collaborative Coping', short: 'Safety Plan', x: 370, y: 182, detail: 'Co-create grounding strategies, crisis contacts, and medication adherence plans.' },
      { id: 't', label: '5. Continuity of Care', short: 'Follow-Up', x: 170, y: 182, detail: 'Coordinate family support, outpatient psychiatry, and relapse warning cues.' },
    ],
  },
  'research-design': {
    title: 'Evidence-Based Nursing Practice (EBP) Pipeline',
    subtitle: 'Follow clinical questions from PICOT formulation to bedside quality outcomes.',
    nodes: [
      { id: 'p', label: '1. PICOT Question', short: 'PICOT', x: 95, y: 80, detail: 'Population, Intervention, Comparison, Outcome, and Timeframe focus the inquiry.' },
      { id: 's', label: '2. Evidence Appraisal', short: 'Appraise', x: 265, y: 48, detail: 'Critique RCTs, systematic reviews, bias, p-values, and 95% confidence intervals.' },
      { id: 'i', label: '3. Bedside Integration', short: 'Integrate', x: 445, y: 80, detail: 'Merge best evidence with clinical nursing judgment and patient values.' },
      { id: 'e', label: '4. Ethical Governance', short: 'Ethics / IRB', x: 370, y: 182, detail: 'Protect human subjects through informed consent, autonomy, and confidentiality.' },
      { id: 'a', label: '5. Outcome Audit', short: 'Audit QI', x: 170, y: 182, detail: 'Track clinical benchmarks (CLABSI, CAUTI, pressure injury, fall rates).' },
    ],
  },
  'administration-cycle': {
    title: 'Nursing Leadership & PDSA Quality Loop',
    subtitle: 'Watch safe staffing, delegation, and non-punitive safety audits reinforce care.',
    nodes: [
      { id: 'p', label: '1. Acuity-Based Staffing', short: 'Staffing', x: 95, y: 80, detail: 'Match RN skill mix and patient ratios to clinical acuity and unit workload.' },
      { id: 'd', label: '2. 5 Rights of Delegation', short: 'Delegate', x: 265, y: 48, detail: 'Right task, circumstance, person, direction, supervision; RN keeps assessment.' },
      { id: 'e', label: '3. Competency Coaching', short: 'Educate', x: 445, y: 80, detail: 'Hands-on simulation validation, preceptorship, and clinical continuing education.' },
      { id: 'q', label: '4. PDSA Safety Cycle', short: 'PDSA Audit', x: 370, y: 182, detail: 'Plan-Do-Study-Act tests small workflow improvements before hospital-wide rollout.' },
      { id: 'r', label: '5. Just Culture Review', short: 'Safety', x: 170, y: 182, detail: 'Analyze near-misses to fix system hazards rather than blaming frontline staff.' },
    ],
  },
};

export const AnimatedClinicalSimulator: React.FC<AnimatedClinicalSimulatorProps> = ({
  kind,
  caption,
  compact = false,
}) => {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<number>(1);
  const [mode, setMode] = useState<ScenarioMode>('baseline');
  const [paramValue, setParamValue] = useState<number>(76);
  const [activeNodeIdx, setActiveNodeIdx] = useState<number>(0);

  // Interactive Infection Control barriers
  const [handHygieneOn, setHandHygieneOn] = useState(true);
  const [ppeShieldOn, setPpeShieldOn] = useState(false);

  // Interactive Fluid tonicity
  const [tonicity, setTonicity] = useState<'isotonic' | 'hypotonic' | 'hypertonic'>('isotonic');

  // Auto-advance step pulse for process cycles
  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setActiveNodeIdx((prev) => (prev + 1) % 5);
    }, Math.round(1800 / speed));
    return () => window.clearInterval(id);
  }, [playing, speed]);

  // Sync slider preset when clinical mode toggles
  useEffect(() => {
    if (kind === 'cardiovascular' || kind === 'critical-care-ecg') {
      setParamValue(mode === 'baseline' ? 76 : mode === 'distress' ? 136 : 84);
    } else if (kind === 'respiratory') {
      setParamValue(mode === 'baseline' ? 16 : mode === 'distress' ? 32 : 18);
    } else if (kind === 'maternal-labour') {
      setParamValue(mode === 'baseline' ? 4 : mode === 'distress' ? 7 : 10);
    } else if (kind === 'pediatric-growth') {
      setParamValue(mode === 'baseline' ? 14 : mode === 'distress' ? 22 : 16);
    }
  }, [mode, kind]);

  const beatDuration = Math.max(0.32, (60 / Math.max(40, paramValue)) / speed);
  const breathDuration = Math.max(1.1, (60 / Math.max(8, Math.min(40, paramValue))) / speed);

  const renderStage = () => {
    // 1. CARDIOVASCULAR & CRITICAL CARE CONDUCTION ANIMATION
    if (kind === 'cardiovascular' || kind === 'critical-care-ecg') {
      const hr = Math.max(45, Math.min(165, paramValue));
      const strokeVol = mode === 'distress' ? 48 : 70;
      const cardiacOutput = ((hr * strokeVol) / 1000).toFixed(1);
      const spo2 = mode === 'distress' ? 88 : mode === 'intervention' ? 97 : 99;

      return (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
            <span className="text-slate-600 dark:text-slate-300">
              Heart Rate: <strong className="text-rose-600 dark:text-rose-400 tabular-nums">{hr} bpm</strong> ·
              Cardiac Output: <strong className="text-teal-700 dark:text-teal-400 tabular-nums">{cardiacOutput} L/min</strong> ·
              SpO2: <strong className="text-sky-700 dark:text-sky-400 tabular-nums">{spo2}%</strong>
            </span>
            <span className="text-[11px] uppercase font-semibold text-slate-500">
              {mode === 'distress'
                ? '▲ Tachycardia / Reduced Filling'
                : mode === 'intervention'
                ? '● O2 + Fluid Support Restoring Perfusion'
                : '● Nominal Cardiopulmonary Loop'}
            </span>
          </div>

          <svg viewBox="0 0 540 220" className="w-full h-auto max-h-60 rounded-xl bg-slate-950 border border-slate-800">
            {/* Pulmonary & Systemic Loop Paths */}
            <path
              id="pulmonaryLoop"
              d="M 240 110 C 160 110, 140 35, 270 35 C 400 35, 380 110, 300 110"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="4"
              strokeOpacity="0.35"
            />
            <path
              id="systemicLoop"
              d="M 300 125 C 430 125, 455 195, 270 195 C 85 195, 110 125, 240 125"
              fill="none"
              stroke="#f43f5e"
              strokeWidth="4"
              strokeOpacity="0.35"
            />

            {/* Lungs Capillaries Node */}
            <rect x="200" y="14" width="140" height="36" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
            <text x="270" y="36" textAnchor="middle" fontSize="11" fontWeight="600" fill="#e0f2fe">
              Pulmonary Oxygenation
            </text>

            {/* Systemic Organs Node */}
            <rect x="190" y="176" width="160" height="34" rx="10" fill="#0f172a" stroke="#f43f5e" strokeWidth="1.5" />
            <text x="270" y="197" textAnchor="middle" fontSize="11" fontWeight="600" fill="#ffe4e6">
              Systemic Organ Perfusion
            </text>

            {/* Animated Beating Heart Center */}
            <motion.g
              animate={
                playing
                  ? { scale: [1, 1.13, 0.98, 1.06, 1] }
                  : { scale: 1 }
              }
              transition={{
                duration: beatDuration,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              style={{ transformOrigin: '270px 115px' }}
            >
              <rect x="224" y="84" width="44" height="62" rx="10" fill="#1d4ed8" stroke="#93c5fd" strokeWidth="1.5" />
              <rect x="272" y="84" width="44" height="62" rx="10" fill="#be123c" stroke="#fda4af" strokeWidth="1.5" />
              <text x="246" y="112" textAnchor="middle" fontSize="10" fontWeight="700" fill="#fff">RA/RV</text>
              <text x="246" y="126" textAnchor="middle" fontSize="8" fill="#dbeafe">Venous</text>
              <text x="294" y="112" textAnchor="middle" fontSize="10" fontWeight="700" fill="#fff">LA/LV</text>
              <text x="294" y="126" textAnchor="middle" fontSize="8" fill="#ffe4e6">Arterial</text>
              {/* SA Node Electrical Spark */}
              {playing && (
                <motion.circle
                  cx="236"
                  cy="94"
                  r="4"
                  fill="#fde047"
                  animate={{ opacity: [0.2, 1, 0.2], scale: [0.8, 1.5, 0.8] }}
                  transition={{ duration: beatDuration, repeat: Infinity }}
                />
              )}
            </motion.g>

            {/* Animated Moving Blood Cells */}
            {playing && [0, 0.33, 0.66].map((offset) => (
              <g key={`pulm-${offset}`}>
                <circle r="5" fill="#38bdf8">
                  <animateMotion
                    dur={`${(beatDuration * 3.2).toFixed(2)}s`}
                    begin={`${(-offset * beatDuration * 3.2).toFixed(2)}s`}
                    repeatCount="indefinite"
                    path="M 240 110 C 160 110, 140 35, 270 35 C 400 35, 380 110, 300 110"
                  />
                </circle>
                <circle r="5.5" fill="#fb7185">
                  <animateMotion
                    dur={`${(beatDuration * 3.2).toFixed(2)}s`}
                    begin={`${(-offset * beatDuration * 3.2).toFixed(2)}s`}
                    repeatCount="indefinite"
                    path="M 300 125 C 430 125, 455 195, 270 195 C 85 195, 110 125, 240 125"
                  />
                </circle>
              </g>
            ))}

            {/* Legend */}
            <text x="16" y="28" fontSize="9.5" fill="#7dd3fc" fontFamily="monospace">● Deoxygenated Blood → Lungs</text>
            <text x="16" y="44" fontSize="9.5" fill="#fda4af" fontFamily="monospace">● Oxygenated Blood → Tissues</text>
            <text x="16" y="60" fontSize="9.5" fill="#fde047" fontFamily="monospace">✦ SA Node Pacemaker Impulse</text>
          </svg>

          <label className="flex items-center gap-3 text-xs">
            <Sliders className="w-3.5 h-3.5 text-teal-600 shrink-0" />
            <span className="font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
              Simulated Heart Rate ({hr} bpm)
            </span>
            <input
              type="range"
              min={48}
              max={160}
              value={hr}
              onChange={(e) => setParamValue(Number(e.target.value))}
              className="flex-1 accent-teal-600"
            />
          </label>
        </div>
      );
    }

    // 2. RESPIRATORY VENTILATION & ALVEOLAR GAS EXCHANGE ANIMATION
    if (kind === 'respiratory') {
      const rr = Math.max(8, Math.min(38, paramValue));
      const spo2 = mode === 'distress' ? 86 : mode === 'intervention' ? 96 : 98;
      return (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
            <span className="text-slate-600 dark:text-slate-300">
              Respiratory Rate: <strong className="text-sky-600 dark:text-sky-400 tabular-nums">{rr} /min</strong> ·
              Alveolar SpO2: <strong className="text-emerald-600 dark:text-emerald-400 tabular-nums">{spo2}%</strong>
            </span>
            <span className="text-[11px] uppercase font-semibold text-slate-500">
              {mode === 'distress'
                ? '▲ Bronchospasm / Tachypnea — Reduced Diffusion'
                : mode === 'intervention'
                ? '● High-Fowler + O2 + Bronchodilator Improving Gas Exchange'
                : '● Normal Ventilation-Perfusion Match'}
            </span>
          </div>

          <svg viewBox="0 0 540 220" className="w-full h-auto max-h-60 rounded-xl bg-slate-950 border border-slate-800">
            {/* Trachea */}
            <rect x="258" y="14" width="24" height="54" rx="6" fill="#334155" stroke="#94a3b8" strokeWidth="1.2" />
            <text x="270" y="11" textAnchor="middle" fontSize="9" fill="#cbd5e1" fontFamily="monospace">AIRWAY</text>

            {/* Expanding Left & Right Lungs */}
            <motion.g
              animate={
                playing
                  ? {
                      scaleX: mode === 'distress' ? [1, 1.05, 1] : [0.95, 1.1, 0.95],
                      scaleY: mode === 'distress' ? [1, 1.04, 1] : [0.96, 1.08, 0.96],
                    }
                  : { scaleX: 1, scaleY: 1 }
              }
              transition={{ duration: breathDuration, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '270px 105px' }}
            >
              <path
                d="M 255 62 C 210 58, 172 95, 178 152 C 182 172, 232 168, 255 152 Z"
                fill={mode === 'distress' ? '#9f1239' : '#0369a1'}
                fillOpacity="0.65"
                stroke="#38bdf8"
                strokeWidth="2"
              />
              <path
                d="M 285 62 C 330 58, 368 95, 362 152 C 358 172, 308 168, 285 152 Z"
                fill={mode === 'distress' ? '#9f1239' : '#0369a1'}
                fillOpacity="0.65"
                stroke="#38bdf8"
                strokeWidth="2"
              />
            </motion.g>

            {/* Animated Diaphragm */}
            <motion.path
              d="M 162 178 Q 270 156 378 178"
              fill="none"
              stroke="#fbbf24"
              strokeWidth="4"
              strokeLinecap="round"
              animate={playing ? { y: [0, 12, 0] } : { y: 0 }}
              transition={{ duration: breathDuration, repeat: Infinity, ease: 'easeInOut' }}
            />
            <text x="270" y="205" textAnchor="middle" fontSize="10" fill="#fde68a" fontFamily="monospace">
              DIAPHRAGM CONTRACTION & RECOIL
            </text>

            {/* Animated O2 molecules entering & CO2 exiting */}
            {playing && [0, 0.5].map((delay) => (
              <g key={`gas-${delay}`}>
                <circle r="4.5" fill="#38bdf8">
                  <animateMotion
                    dur={`${breathDuration.toFixed(2)}s`}
                    begin={`${(-delay * breathDuration).toFixed(2)}s`}
                    repeatCount="indefinite"
                    path="M 270 18 L 270 72 L 222 115"
                  />
                </circle>
                <circle r="4.5" fill="#38bdf8">
                  <animateMotion
                    dur={`${breathDuration.toFixed(2)}s`}
                    begin={`${(-delay * breathDuration).toFixed(2)}s`}
                    repeatCount="indefinite"
                    path="M 270 18 L 270 72 L 318 115"
                  />
                </circle>
                <circle r="4" fill="#f97316">
                  <animateMotion
                    dur={`${breathDuration.toFixed(2)}s`}
                    begin={`${(-delay * breathDuration).toFixed(2)}s`}
                    repeatCount="indefinite"
                    path="M 318 128 L 270 76 L 270 18"
                  />
                </circle>
              </g>
            ))}

            {/* Side Callouts */}
            <text x="16" y="34" fontSize="10" fill="#7dd3fc" fontFamily="monospace">● O2 Inspiration → Alveoli</text>
            <text x="16" y="52" fontSize="10" fill="#fdba74" fontFamily="monospace">● CO2 Exhalation → Airway</text>
            <text x="392" y="102" fontSize="10" fill="#e2e8f0" fontFamily="monospace">Capillary Hb</text>
            <text x="392" y="118" fontSize="12" fontWeight="700" fill="#34d399" fontFamily="monospace">
              SpO2: {spo2}%
            </text>
          </svg>

          <label className="flex items-center gap-3 text-xs">
            <Sliders className="w-3.5 h-3.5 text-teal-600 shrink-0" />
            <span className="font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
              Respiratory Rate ({rr} breaths/min)
            </span>
            <input
              type="range"
              min={8}
              max={36}
              value={rr}
              onChange={(e) => setParamValue(Number(e.target.value))}
              className="flex-1 accent-teal-600"
            />
          </label>
        </div>
      );
    }

    // 3. CHAIN OF INFECTION INTERACTIVE BARRIER ANIMATION
    if (kind === 'infection-chain') {
      const broken = handHygieneOn || ppeShieldOn;
      return (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setHandHygieneOn((v) => !v)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  handHygieneOn
                    ? 'bg-emerald-700 border-emerald-700 text-white'
                    : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                {handHygieneOn ? '✓ WHO Hand Hygiene Active' : 'Enable Hand Hygiene'}
              </button>
              <button
                type="button"
                onClick={() => setPpeShieldOn((v) => !v)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  ppeShieldOn
                    ? 'bg-teal-700 border-teal-700 text-white'
                    : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                {ppeShieldOn ? '✓ Isolation PPE Barrier Active' : 'Enable Isolation PPE'}
              </button>
            </div>
            <span
              className={`text-xs font-mono font-semibold ${
                broken ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {broken ? '● CHAIN BROKEN — HAI PREVENTED' : '▲ ACTIVE TRANSMISSION RISK'}
            </span>
          </div>

          <svg viewBox="0 0 540 190" className="w-full h-auto max-h-52 rounded-xl bg-slate-950 border border-slate-800">
            {/* Pathogen Path */}
            <line x1="75" y1="95" x2="465" y2="95" stroke="#475569" strokeWidth="3" strokeDasharray="6 4" />

            {/* Reservoir */}
            <rect x="24" y="65" width="110" height="60" rx="10" fill="#7f1d1d" stroke="#f87171" strokeWidth="1.5" />
            <text x="79" y="92" textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff">Pathogen</text>
            <text x="79" y="108" textAnchor="middle" fontSize="9" fill="#fecaca">Reservoir / Exit</text>

            {/* Transmission Barrier Shield */}
            {broken ? (
              <motion.g
                initial={{ opacity: 0, scaleY: 0.4 }}
                animate={{ opacity: 1, scaleY: 1 }}
                style={{ transformOrigin: '270px 95px' }}
              >
                <rect x="256" y="34" width="28" height="122" rx="8" fill="#0d9488" stroke="#5eead4" strokeWidth="2" />
                <text x="270" y="24" textAnchor="middle" fontSize="10" fontWeight="700" fill="#5eead4" fontFamily="monospace">
                  ASEPTIC BARRIER
                </text>
              </motion.g>
            ) : (
              <text x="270" y="45" textAnchor="middle" fontSize="10" fontWeight="700" fill="#fb7185" fontFamily="monospace">
                UNPROTECTED TRANSMISSION PATH
              </text>
            )}

            {/* Susceptible Host */}
            <rect
              x="406"
              y="65"
              width="110"
              height="60"
              rx="10"
              fill={broken ? '#064e3b' : '#7f1d1d'}
              stroke={broken ? '#34d399' : '#f87171'}
              strokeWidth="1.5"
            />
            <text x="461" y="92" textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff">
              Patient Host
            </text>
            <text x="461" y="108" textAnchor="middle" fontSize="9" fill={broken ? '#a7f3d0' : '#fecaca'}>
              {broken ? 'Protected' : 'Exposed!'}
            </text>

            {/* Animated Pathogen Particles */}
            {playing && [0, 0.35, 0.7].map((d) => (
              <circle key={`path-${d}`} r="5.5" fill="#fb7185">
                <animateMotion
                  dur={`${(2.2 / speed).toFixed(2)}s`}
                  begin={`${(-d * 2.2).toFixed(2)}s`}
                  repeatCount="indefinite"
                  path={broken ? 'M 136 95 L 248 95 L 236 125' : 'M 136 95 L 404 95'}
                />
              </circle>
            ))}
          </svg>
        </div>
      );
    }

    // 4. FLUID & ELECTROLYTE OSMOSIS ANIMATION
    if (kind === 'fluid-electrolyte') {
      const rbcScale = tonicity === 'hypotonic' ? 1.32 : tonicity === 'hypertonic' ? 0.72 : 1;
      const tonicityNote =
        tonicity === 'isotonic'
          ? '0.9% Normal Saline / Ringer Lactate — Equal osmolarity; intravascular volume expands without shifting RBC size.'
          : tonicity === 'hypotonic'
          ? '0.45% NS — Water moves INTO cells (cell swells); avoid in elevated intracranial pressure (ICP).'
          : '3% Saline — Water pulls OUT of cells into vessels (cell shrinks); requires ICU Na+ monitoring & central/dedicated line.';

      return (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {(['isotonic', 'hypotonic', 'hypertonic'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTonicity(t)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize border transition-colors ${
                  tonicity === t
                    ? 'bg-teal-700 border-teal-700 text-white'
                    : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                {t} IV Fluid
              </button>
            ))}
          </div>

          <svg viewBox="0 0 540 190" className="w-full h-auto max-h-52 rounded-xl bg-slate-950 border border-slate-800">
            <rect x="20" y="20" width="500" height="150" rx="12" fill="#0f172a" stroke="#1e293b" />
            <text x="36" y="42" fontSize="10" fill="#7dd3fc" fontFamily="monospace">
              EXTRACELLULAR FLUID (PLASMA · Na+ 135–145 mEq/L)
            </text>

            {/* Animated Red Blood Cell responding to Osmotic Gradient */}
            <motion.g
              animate={{ scale: rbcScale }}
              transition={{ type: 'spring', stiffness: 120, damping: 14 }}
              style={{ transformOrigin: '270px 104px' }}
            >
              <ellipse cx="270" cy="104" rx="54" ry="38" fill="#be123c" stroke="#fda4af" strokeWidth="2.5" />
              <ellipse cx="270" cy="104" rx="22" ry="12" fill="#881337" />
              <text x="270" y="108" textAnchor="middle" fontSize="10" fontWeight="700" fill="#fff">
                ICF (K+)
              </text>
            </motion.g>

            {/* Water Molecules Moving */}
            {playing && [0, 0.5].map((d) => (
              <g key={`h2o-${d}`}>
                <circle r="4.5" fill="#38bdf8">
                  <animateMotion
                    dur={`${(1.8 / speed).toFixed(2)}s`}
                    begin={`${(-d * 1.8).toFixed(2)}s`}
                    repeatCount="indefinite"
                    path={
                      tonicity === 'hypotonic'
                        ? 'M 120 104 L 222 104'
                        : tonicity === 'hypertonic'
                        ? 'M 222 104 L 120 104'
                        : 'M 150 96 L 210 96 L 150 96'
                    }
                  />
                </circle>
                <circle r="4.5" fill="#38bdf8">
                  <animateMotion
                    dur={`${(1.8 / speed).toFixed(2)}s`}
                    begin={`${(-d * 1.8).toFixed(2)}s`}
                    repeatCount="indefinite"
                    path={
                      tonicity === 'hypotonic'
                        ? 'M 420 104 L 318 104'
                        : tonicity === 'hypertonic'
                        ? 'M 318 104 L 420 104'
                        : 'M 390 112 L 330 112 L 390 112'
                    }
                  />
                </circle>
              </g>
            ))}
          </svg>
          <p className="text-xs text-slate-600 dark:text-slate-300">{tonicityNote}</p>
        </div>
      );
    }

    // 5. MATERNAL LABOUR DILATION & FETAL MONITORING ANIMATION
    if (kind === 'maternal-labour') {
      const cm = Math.max(1, Math.min(10, paramValue));
      const stageText =
        cm < 4
          ? 'Stage 1 Latent Phase (0–3 cm) — Mild contractions, comfort & hydration'
          : cm < 8
          ? 'Stage 1 Active Phase (4–7 cm) — Plot partograph, monitor FHR 110–160 bpm'
          : cm < 10
          ? 'Stage 1 Transition (8–9 cm) — Intense contractions, breathing support'
          : 'Stage 2 Full Dilation (10 cm) — Prepare for safe delivery & APGAR assessment';

      return (
        <div className="space-y-3">
          <svg viewBox="0 0 540 190" className="w-full h-auto max-h-52 rounded-xl bg-slate-950 border border-slate-800">
            <text x="20" y="26" fontSize="10" fill="#fda4af" fontFamily="monospace">
              CERVICAL DILATION VISUALIZER ({cm} cm / 10 cm)
            </text>
            <circle cx="130" cy="108" r="64" fill="#1e293b" stroke="#475569" strokeWidth="2" />
            <motion.circle
              cx="130"
              cy="108"
              animate={{ r: 8 + cm * 5.2 }}
              transition={{ type: 'spring', stiffness: 120 }}
              fill="#be123c"
              fillOpacity="0.65"
              stroke="#fda4af"
              strokeWidth="2.5"
            />
            <text x="130" y="113" textAnchor="middle" fontSize="14" fontWeight="700" fill="#fff" fontFamily="monospace">
              {cm} cm
            </text>

            {/* Animated Fetal Heart Rate Pulse */}
            <rect x="245" y="42" width="270" height="122" rx="10" fill="#0f172a" stroke="#334155" />
            <text x="262" y="64" fontSize="10" fill="#7dd3fc" fontFamily="monospace">
              FETAL HEART RATE BASELINE: {mode === 'distress' ? '102 bpm (LATE DECEL)' : '138 bpm (REASSURING)'}
            </text>
            <motion.path
              d={
                mode === 'distress'
                  ? 'M 260 105 L 320 105 Q 375 148 430 105 L 500 105'
                  : 'M 260 105 Q 300 98 340 108 T 420 104 T 500 106'
              }
              fill="none"
              stroke={mode === 'distress' ? '#fb7185' : '#34d399'}
              strokeWidth="2.8"
              animate={playing ? { pathLength: [0.15, 1] } : { pathLength: 1 }}
              transition={{ duration: 2.4 / speed, repeat: Infinity, ease: 'linear' }}
            />
            <text x="262" y="148" fontSize="9.5" fill="#cbd5e1">
              {mode === 'distress'
                ? 'Action: Left lateral position · Stop oxytocin · O2 · Notify OB'
                : 'Normal FHR 110–160 bpm with moderate beat-to-beat variability'}
            </text>
          </svg>

          <label className="flex items-center gap-3 text-xs">
            <Sliders className="w-3.5 h-3.5 text-teal-600 shrink-0" />
            <span className="font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
              Cervical Dilation ({cm} cm)
            </span>
            <input
              type="range"
              min={1}
              max={10}
              value={cm}
              onChange={(e) => setParamValue(Number(e.target.value))}
              className="flex-1 accent-teal-600"
            />
          </label>
          <p className="text-xs text-slate-600 dark:text-slate-300">{stageText}</p>
        </div>
      );
    }

    // 6. PEDIATRIC WEIGHT-BASED DOSING & GROWTH ANIMATION
    if (kind === 'pediatric-growth') {
      const kg = Math.max(4, Math.min(40, paramValue));
      const paracetamolMg = kg * 15;
      const fluidDailyMl =
        kg <= 10 ? kg * 100 : kg <= 20 ? 1000 + (kg - 10) * 50 : 1500 + (kg - 20) * 20;
      const fluidHrMl = Math.round(fluidDailyMl / 24);

      return (
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs font-mono">
            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-slate-100">
              <p className="text-[10px] text-slate-400">CHILD WEIGHT</p>
              <p className="text-xl font-bold text-teal-400 tabular-nums">{kg} kg</p>
            </div>
            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-slate-100">
              <p className="text-[10px] text-slate-400">PARACETAMOL (15 mg/kg)</p>
              <p className="text-xl font-bold text-amber-300 tabular-nums">{paracetamolMg} mg</p>
            </div>
            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-slate-100">
              <p className="text-[10px] text-slate-400">HOLLIDAY-SEGAR IV FLUID</p>
              <p className="text-xl font-bold text-sky-300 tabular-nums">{fluidHrMl} mL/hr</p>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            <div className="flex justify-between text-[11px] font-mono text-slate-400">
              <span>WEIGHT-BASED SYRINGE VOLUME SCALE</span>
              <span>{fluidDailyMl} mL / 24 hr Maintenance</span>
            </div>
            <div className="h-5 w-full rounded-md bg-slate-900 border border-slate-700 overflow-hidden">
              <motion.div
                className="h-full bg-teal-500"
                animate={{ width: `${Math.min(100, (kg / 40) * 100)}%` }}
                transition={{ type: 'spring', stiffness: 120 }}
              />
            </div>
          </div>

          <label className="flex items-center gap-3 text-xs">
            <Sliders className="w-3.5 h-3.5 text-teal-600 shrink-0" />
            <span className="font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
              Child Weight ({kg} kg)
            </span>
            <input
              type="range"
              min={4}
              max={40}
              value={kg}
              onChange={(e) => setParamValue(Number(e.target.value))}
              className="flex-1 accent-teal-600"
            />
          </label>
        </div>
      );
    }

    // 7. ANIMATED CLINICAL WORKFLOW CYCLES (ADPIE, Medication Safety, Mental Health, EBP, Admin)
    const specKey: keyof typeof PROCESS_NODES =
      kind in PROCESS_NODES
        ? (kind as keyof typeof PROCESS_NODES)
        : 'nursing-process';
    const spec = PROCESS_NODES[specKey];
    const activeNode = spec.nodes[activeNodeIdx % spec.nodes.length];
    const nearMissAlert = kind === 'medication-safety' && mode === 'distress';

    return (
      <div className="space-y-3">
        <svg viewBox="0 0 540 230" className="w-full h-auto max-h-60 rounded-xl bg-slate-950 border border-slate-800">
          {/* Connecting Loop Path */}
          <path
            d="M 95 78 L 265 48 L 445 78 L 370 182 L 170 182 Z"
            fill="none"
            stroke="#334155"
            strokeWidth="2.5"
            strokeDasharray="6 5"
          />

          {/* Moving Animated Signal Packet */}
          {playing && (
            <circle r="6" fill={nearMissAlert ? '#fb7185' : '#2dd4bf'}>
              <animateMotion
                dur={`${(6 / speed).toFixed(2)}s`}
                repeatCount="indefinite"
                path={
                  nearMissAlert
                    ? 'M 95 78 L 265 48 L 95 78'
                    : 'M 95 78 L 265 48 L 445 78 L 370 182 L 170 182 Z'
                }
              />
            </circle>
          )}

          {/* Interactive Nodes */}
          {spec.nodes.map((node, idx) => {
            const isActive = idx === activeNodeIdx % spec.nodes.length;
            return (
              <g
                key={node.id}
                transform={`translate(${node.x}, ${node.y})`}
                onClick={() => {
                  setPlaying(false);
                  setActiveNodeIdx(idx);
                }}
                className="cursor-pointer"
              >
                {isActive && (
                  <motion.rect
                    x="-64"
                    y="-24"
                    width="128"
                    height="48"
                    rx="11"
                    fill="none"
                    stroke={nearMissAlert ? '#fb7185' : '#2dd4bf'}
                    strokeWidth="2"
                    animate={{ opacity: [0.4, 1, 0.4] }}
                    transition={{ duration: 1.4, repeat: Infinity }}
                  />
                )}
                <rect
                  x="-58"
                  y="-20"
                  width="116"
                  height="40"
                  rx="8"
                  fill={isActive ? (nearMissAlert ? '#be123c' : '#0f766e') : '#0f172a'}
                  stroke={isActive ? '#99f6e4' : '#475569'}
                  strokeWidth="1.5"
                />
                <text
                  textAnchor="middle"
                  dy="4"
                  fontSize="11"
                  fontWeight="700"
                  fill={isActive ? '#ffffff' : '#e2e8f0'}
                >
                  {node.short}
                </text>
              </g>
            );
          })}
        </svg>

        <div className="p-3.5 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-teal-700 dark:text-teal-400">
              {nearMissAlert ? 'Safety Barrier Triggered — Dose / Allergy Mismatch Caught' : activeNode.label}
            </p>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 mt-0.5 leading-relaxed">
              {nearMissAlert
                ? 'Independent RN double-check and barcode MAR scan halted a high-alert dosing discrepancy before reaching the patient bedside.'
                : activeNode.detail}
            </p>
          </div>
          <ShieldCheck className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
        </div>
      </div>
    );
  };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 overflow-hidden">
      {/* Interactive Simulator Toolbar */}
      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-teal-700 hover:bg-teal-800 text-white transition-colors"
          >
            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
            {playing ? 'Pause' : 'Play'}
          </button>

          <button
            type="button"
            onClick={() => setSpeed((s) => (s === 1 ? 1.5 : s === 1.5 ? 0.6 : 1))}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-mono font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            {speed}x
          </button>

          <button
            type="button"
            onClick={() => {
              setMode('baseline');
              setActiveNodeIdx(0);
              setPlaying(true);
            }}
            aria-label="Reset simulation"
            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Clinical State Toggle */}
        <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-0.5 text-[11px] font-semibold">
          {(
            [
              ['baseline', 'Normal'],
              ['distress', 'Clinical Distress'],
              ['intervention', 'Intervention'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setMode(id)}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                mode === id
                  ? id === 'distress'
                    ? 'bg-rose-600 text-white'
                    : 'bg-teal-700 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Stage Body (3D Depth Enabled) */}
      <div className={compact ? 'p-3.5' : 'p-4 sm:p-5'}>
        <Stage3DWrapper>{renderStage()}</Stage3DWrapper>
        {caption && (
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-3">{caption}</p>
        )}
      </div>
    </div>
  );
};
