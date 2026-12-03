import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Activity, AlertTriangle, CheckCircle2, Stethoscope } from 'lucide-react';
import { CaseStudy } from '../../types/education';
import { Stage3DWrapper } from './Stage3DWrapper';

interface CasePatientBodyVisualizerProps {
  caseStudy: CaseStudy;
  score: number;
  totalStages: number;
  lastOutcome: 'baseline' | 'improved' | 'deteriorated';
  liveHr: number;
  liveRr: number;
  liveSpo2: number;
}

type ExamRegion = 'neuro' | 'lungs' | 'heart' | 'abdomen' | 'perfusion';

type CaseFocusSystem =
  | 'respiratory'
  | 'cardiac'
  | 'metabolic'
  | 'maternal'
  | 'neuro'
  | 'sepsis-fluid';

function detectCaseFocus(c: CaseStudy): CaseFocusSystem {
  const txt = `${c.condition} ${c.specialty} ${c.title}`.toLowerCase();
  if (txt.includes('asthma') || txt.includes('copd') || txt.includes('pneumonia') || txt.includes('tb') || txt.includes('tuberculosis') || txt.includes('respir')) {
    return 'respiratory';
  }
  if (txt.includes('coronary') || txt.includes('myocardial') || txt.includes('heart') || txt.includes('hypertens') || txt.includes('chest pain') || txt.includes('shock')) {
    return 'cardiac';
  }
  if (txt.includes('postpartum') || txt.includes('pph') || txt.includes('eclampsia') || txt.includes('obstetric') || txt.includes('maternal') || txt.includes('labour')) {
    return 'maternal';
  }
  if (txt.includes('stroke') || txt.includes('seizure') || txt.includes('meningitis') || txt.includes('head injury') || txt.includes('psych') || txt.includes('mental') || txt.includes('suicid')) {
    return 'neuro';
  }
  if (txt.includes('diabet') || txt.includes('dka') || txt.includes('hypoglyc') || txt.includes('kidney') || txt.includes('renal') || txt.includes('anemia')) {
    return 'metabolic';
  }
  return 'sepsis-fluid';
}

export const CasePatientBodyVisualizer: React.FC<CasePatientBodyVisualizerProps> = ({
  caseStudy,
  score,
  totalStages,
  lastOutcome,
  liveHr,
  liveRr,
  liveSpo2,
}) => {
  const focus = detectCaseFocus(caseStudy);
  const defaultRegion: ExamRegion =
    focus === 'respiratory'
      ? 'lungs'
      : focus === 'cardiac'
      ? 'heart'
      : focus === 'neuro'
      ? 'neuro'
      : focus === 'maternal' || focus === 'metabolic'
      ? 'abdomen'
      : 'perfusion';

  const [selectedRegion, setSelectedRegion] = useState<ExamRegion>(defaultRegion);

  const stabilizing = score > 0 && lastOutcome !== 'deteriorated';
  const distressed = lastOutcome === 'deteriorated' || (score === 0 && lastOutcome === 'baseline');
  const recoveryPct = Math.round((score / Math.max(1, totalStages)) * 100);

  const beatSec = Math.max(0.35, 60 / Math.max(45, liveHr));
  const breathSec = Math.max(1.5, 60 / Math.max(10, liveRr));

  const findings: Record<ExamRegion, { label: string; finding: string; cue: string }> = {
    neuro: {
      label: 'Neurologic & Mental Status',
      finding:
        focus === 'neuro'
          ? stabilizing
            ? 'Alertness & orientation stabilizing; pupils equal and reactive (PERRLA).'
            : 'Acute neurologic stress/focal deficit present — protect airway & recheck GCS.'
          : distressed
          ? 'Anxious/restless due to physiological distress (early hypoxia/pain cue).'
          : 'Alert, oriented ×3, cooperating with bedside nursing care.',
      cue: `Primary Case Focus: ${caseStudy.condition}`,
    },
    lungs: {
      label: 'Auscultation & Airway Mechanics',
      finding:
        focus === 'respiratory'
          ? stabilizing
            ? `Air entry improving bilaterally; work of breathing easing (RR ${liveRr}/min, SpO2 ${liveSpo2}%).`
            : `Adventitious sounds & accessory muscle use noted (RR ${liveRr}/min, SpO2 ${liveSpo2}%).`
          : `RR ${liveRr}/min · SpO2 ${liveSpo2}% — monitor lung bases for crackles or tachypnea.`,
      cue: 'Click thorax to inspect bronchial expansion',
    },
    heart: {
      label: 'Cardiac Pump & Hemodynamics',
      finding:
        focus === 'cardiac'
          ? stabilizing
            ? `Heart rate settling to ${liveHr} bpm with improved coronary oxygen balance.`
            : `Myocardial workload elevated (${liveHr} bpm, BP ${caseStudy.vitals.bloodPressure}) — prioritize O2 & perfusion.`
          : `Pulse ${liveHr} bpm · BP ${caseStudy.vitals.bloodPressure} — evaluate peripheral pulse strength.`,
      cue: 'Animated myocardium synced to live monitor HR',
    },
    abdomen: {
      label: focus === 'maternal' ? 'Uterine Fundus & Maternal Pelvis' : 'Abdominal / Metabolic Organs',
      finding:
        focus === 'maternal'
          ? stabilizing
            ? 'Uterine tone firming at umbilicus; bleeding controlled with uterotonic & fundal massage.'
            : 'Boggy/enlarged uterus or maternal-fetal stress — perform immediate obstetric priority action.'
          : focus === 'metabolic'
          ? stabilizing
            ? 'Blood glucose / metabolic balance trending safely toward target; renal output monitored.'
            : 'Metabolic derangement active (hyper/hypoglycemia or renal/hematologic deficit) — check stat labs.'
          : 'Soft, non-distended; monitor bowel sounds & hourly urine output >= 0.5 mL/kg/hr.',
      cue: 'Click lower trunk for organ status',
    },
    perfusion: {
      label: 'Peripheral Circulation & Skin',
      finding:
        stabilizing
          ? 'Skin warming, capillary refill brisk (<2 sec), peripheral perfusion responding to therapy.'
          : focus === 'sepsis-fluid'
          ? 'Cool/clammy or flushed febrile extremities with sluggish refill — establish IV access & fluids.'
          : 'Monitor extremities for cyanosis, diaphoresis, pallor, or edema.',
      cue: `Temp ${caseStudy.vitals.temperature}`,
    },
  };

  const activeInfo = findings[selectedRegion];

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-100 overflow-hidden">
      <div className="px-4 py-2.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Stethoscope className="w-4 h-4 text-teal-400" />
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-teal-300">
            Interactive Bedside Patient Body · Click Any Organ to Examine
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono">
          {lastOutcome === 'deteriorated' ? (
            <span className="inline-flex items-center gap-1 text-rose-400 font-semibold">
              <AlertTriangle className="w-3.5 h-3.5" /> DISTRESS ALERT
            </span>
          ) : stabilizing ? (
            <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" /> STABILIZING ({recoveryPct}%)
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-amber-300 font-semibold">
              <Activity className="w-3.5 h-3.5" /> ACUTE PRESENTATION
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 items-center">
        {/* Interactive Sculpted Human Patient Silhouette (3D Stage) */}
        <Stage3DWrapper className="lg:col-span-5 flex justify-center bg-slate-900/70 rounded-xl border border-slate-800 p-2">
          <svg viewBox="0 0 240 275" className="w-full max-w-[235px] h-auto">
            <defs>
              <linearGradient id="patientSkinGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1e293b" />
                <stop offset="100%" stopColor="#0f172a" />
              </linearGradient>
              <radialGradient id="organAlertGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#f43f5e" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="organCalmGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#10b981" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Human Head, Neck, Shoulders, Torso & Pelvis Silhouette */}
            <path
              d="M 120 14 C 138 14, 146 28, 144 45 C 142 56, 134 62, 132 66 L 132 76 C 154 80, 178 90, 184 114 L 194 188 L 174 190 L 166 132 L 162 212 L 154 268 L 128 268 L 122 214 L 118 214 L 112 268 L 86 268 L 78 212 L 74 132 L 66 190 L 46 188 L 56 114 C 62 90, 86 80, 108 76 L 108 66 C 106 62, 98 56, 96 45 C 94 28, 102 14, 120 14 Z"
              fill="url(#patientSkinGrad)"
              stroke={lastOutcome === 'deteriorated' ? '#fb7185' : '#475569'}
              strokeWidth="2"
            />

            {/* Systemic Arterial Tree & Animated Blood Flow for Cardiac / Sepsis Cases */}
            {(focus === 'cardiac' || focus === 'sepsis-fluid') && (
              <g pointerEvents="none">
                <path
                  d="M 124 112 C 118 86, 118 68, 120 44 M 124 116 L 120 176 L 104 248 M 120 176 L 136 248 M 116 100 L 66 124 L 56 178 M 132 100 L 174 124 L 184 178"
                  fill="none"
                  stroke={focus === 'sepsis-fluid' && !stabilizing ? '#f59e0b' : '#f43f5e'}
                  strokeWidth={focus === 'sepsis-fluid' && !stabilizing ? 2.6 : 1.8}
                  strokeOpacity="0.6"
                  strokeLinecap="round"
                />
                {[0, 0.5].map((delay) => (
                  <circle key={delay} r="2.6" fill={stabilizing ? '#34d399' : '#fda4af'}>
                    <animateMotion
                      dur={`${Math.max(1.4, beatSec * 2.4)}s`}
                      begin={`${-delay * Math.max(1.4, beatSec * 2.4)}s`}
                      repeatCount="indefinite"
                      path="M 124 116 L 120 176 L 104 248"
                    />
                  </circle>
                ))}
              </g>
            )}

            {/* Clickable Brain / Neuro Zone with Cortical Perfusion Wave */}
            <g className="cursor-pointer" onClick={() => setSelectedRegion('neuro')}>
              {focus === 'neuro' && (
                <motion.circle
                  cx="120"
                  cy="35"
                  r="23"
                  fill={stabilizing ? 'url(#organCalmGlow)' : 'url(#organAlertGlow)'}
                  animate={{ scale: [0.94, 1.18, 0.94] }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                  style={{ transformOrigin: '120px 35px' }}
                />
              )}
              <ellipse
                cx="120"
                cy="34"
                rx="16"
                ry="12"
                fill={selectedRegion === 'neuro' ? '#818cf8' : '#4f46e5'}
                fillOpacity="0.65"
                stroke="#c7d2fe"
                strokeWidth={selectedRegion === 'neuro' ? 2 : 1}
              />
              {focus === 'neuro' && (
                <path
                  d="M 110 34 Q 115 28 120 34 T 130 34"
                  fill="none"
                  stroke={stabilizing ? '#6ee7b7' : '#fda4af'}
                  strokeWidth="1.5"
                />
              )}
            </g>

            {/* Clickable Bilateral Lungs + Bronchial Tree + Moving Diaphragm */}
            <g className="cursor-pointer" onClick={() => setSelectedRegion('lungs')}>
              {focus === 'respiratory' && (
                <motion.circle
                  cx="120"
                  cy="115"
                  r="40"
                  fill={stabilizing ? 'url(#organCalmGlow)' : 'url(#organAlertGlow)'}
                  animate={{ scale: [0.95, 1.12, 0.95] }}
                  transition={{ duration: breathSec, times: [0, 0.4, 1], repeat: Infinity, ease: 'easeInOut' }}
                  style={{ transformOrigin: '120px 115px' }}
                />
              )}
              {/* Trachea */}
              <line x1="120" y1="68" x2="120" y2="96" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
              <motion.g
                animate={{ scale: [0.96, 1.06, 0.96] }}
                transition={{ duration: breathSec, times: [0, 0.4, 1], repeat: Infinity, ease: 'easeInOut' }}
                style={{ transformOrigin: '120px 116px' }}
              >
                <path
                  d="M 114 90 C 96 92, 84 114, 86 142 C 94 146, 108 144, 114 136 Z"
                  fill={focus === 'respiratory' && !stabilizing ? '#f43f5e' : '#0ea5e9'}
                  fillOpacity="0.48"
                  stroke={selectedRegion === 'lungs' ? '#5eead4' : '#38bdf8'}
                  strokeWidth={selectedRegion === 'lungs' ? 2 : 1.2}
                />
                <path
                  d="M 126 90 C 144 92, 156 114, 154 142 C 146 146, 132 144, 126 136 Z"
                  fill={focus === 'respiratory' && !stabilizing ? '#f43f5e' : '#0ea5e9'}
                  fillOpacity="0.48"
                  stroke={selectedRegion === 'lungs' ? '#5eead4' : '#38bdf8'}
                  strokeWidth={selectedRegion === 'lungs' ? 2 : 1.2}
                />
                {/* Bronchial tree airflow branches */}
                <path
                  d="M 120 96 L 103 114 M 103 114 L 94 128 M 120 96 L 137 114 M 137 114 L 146 128"
                  stroke="#bae6fd"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </motion.g>
              {/* Diaphragm dome descending naturally during inspiration */}
              <motion.path
                d="M 86 146 Q 120 138 154 146"
                fill="none"
                stroke="#fb7185"
                strokeWidth="2.5"
                strokeLinecap="round"
                animate={{ y: [0, 5, 0] }}
                transition={{ duration: breathSec, times: [0, 0.4, 1], repeat: Infinity, ease: 'easeInOut' }}
              />
            </g>

            {/* Clickable Beating Anatomical Heart (Natural Systolic Snap + Diastolic Rest) */}
            <g className="cursor-pointer" onClick={() => setSelectedRegion('heart')}>
              {focus === 'cardiac' && (
                <motion.circle
                  cx="126"
                  cy="118"
                  r="25"
                  fill={stabilizing ? 'url(#organCalmGlow)' : 'url(#organAlertGlow)'}
                  animate={{ scale: [0.92, 1.22, 0.95, 0.92] }}
                  transition={{ duration: beatSec, times: [0, 0.16, 0.36, 1], repeat: Infinity }}
                  style={{ transformOrigin: '126px 118px' }}
                />
              )}
              <motion.path
                d="M 124 106 C 117 104, 113 111, 115 119 C 117 127, 127 134, 132 135 C 136 132, 140 123, 138 114 C 136 107, 130 105, 124 106 Z"
                fill="#e11d48"
                stroke={selectedRegion === 'heart' ? '#fef08a' : '#fda4af'}
                strokeWidth={selectedRegion === 'heart' ? 2 : 1.2}
                animate={{ scale: [1, 1.18, 0.96, 1] }}
                transition={{ duration: beatSec, times: [0, 0.16, 0.34, 1], repeat: Infinity }}
                style={{ transformOrigin: '126px 120px' }}
              />
            </g>

            {/* Clickable Abdomen / Metabolic / Maternal Uterus Zone */}
            <g className="cursor-pointer" onClick={() => setSelectedRegion('abdomen')}>
              {(focus === 'maternal' || focus === 'metabolic') && (
                <motion.circle
                  cx="120"
                  cy="176"
                  r="28"
                  fill={stabilizing ? 'url(#organCalmGlow)' : 'url(#organAlertGlow)'}
                  animate={{ scale: [0.95, 1.16, 0.95] }}
                  transition={{ duration: 2.1, repeat: Infinity, ease: 'easeInOut' }}
                  style={{ transformOrigin: '120px 176px' }}
                />
              )}
              {focus === 'maternal' ? (
                <motion.path
                  d="M 98 164 C 102 146, 138 146, 142 164 C 144 182, 132 198, 120 202 C 108 198, 96 182, 98 164 Z"
                  fill="#be123c"
                  fillOpacity="0.62"
                  stroke={selectedRegion === 'abdomen' ? '#5eead4' : '#fda4af'}
                  strokeWidth={selectedRegion === 'abdomen' ? 2 : 1.3}
                  animate={{ scale: stabilizing ? [0.96, 0.98, 0.96] : [1.04, 1.1, 1.04] }}
                  transition={{ duration: 2.6, repeat: Infinity }}
                  style={{ transformOrigin: '120px 175px' }}
                />
              ) : focus === 'metabolic' ? (
                <g>
                  <ellipse cx="104" cy="172" rx="7" ry="11" fill="#b45309" fillOpacity="0.7" stroke="#fbbf24" strokeWidth="1" />
                  <ellipse cx="136" cy="172" rx="7" ry="11" fill="#b45309" fillOpacity="0.7" stroke="#fbbf24" strokeWidth="1" />
                  <path
                    d="M 106 160 Q 120 154 134 162"
                    fill="none"
                    stroke={stabilizing ? '#34d399' : '#f59e0b'}
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                </g>
              ) : (
                <ellipse
                  cx="120"
                  cy="176"
                  rx="24"
                  ry="18"
                  fill="#d97706"
                  fillOpacity="0.4"
                  stroke={selectedRegion === 'abdomen' ? '#5eead4' : '#fbbf24'}
                  strokeWidth={selectedRegion === 'abdomen' ? 2 : 1.2}
                />
              )}
            </g>

            {/* Clickable Peripheral Vascular Perfusion Pulse */}
            <g className="cursor-pointer" onClick={() => setSelectedRegion('perfusion')}>
              <path d="M 62 122 L 56 178" stroke="#38bdf8" strokeWidth="3" strokeOpacity="0.55" strokeLinecap="round" />
              <motion.circle
                cx="56"
                cy="178"
                r="7"
                fill={stabilizing ? '#10b981' : '#f59e0b'}
                animate={{ scale: [1, 1.38, 0.96, 1], opacity: [0.65, 1, 0.7, 0.65] }}
                transition={{ duration: beatSec, times: [0, 0.2, 0.45, 1], repeat: Infinity }}
                style={{ transformOrigin: '56px 178px' }}
              />
            </g>
          </svg>
        </Stage3DWrapper>

        {/* Interactive Exam Controls & Live Finding Readout */}
        <div className="lg:col-span-7 space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['neuro', 'Head / Neuro'],
                ['lungs', 'Lungs / Airway'],
                ['heart', 'Heart / Pulse'],
                ['abdomen', focus === 'maternal' ? 'Uterus / OB' : 'Abdomen / Labs'],
                ['perfusion', 'Skin / IV Flow'],
              ] as [ExamRegion, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setSelectedRegion(id)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  selectedRegion === id
                    ? 'bg-teal-700 border-teal-500 text-white'
                    : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-teal-600'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-mono uppercase tracking-wider text-teal-400 font-bold">
                {activeInfo.label}
              </p>
              <span className="text-[11px] font-mono text-slate-400">{activeInfo.cue}</span>
            </div>
            <p className="text-sm text-slate-100 leading-relaxed">{activeInfo.finding}</p>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-mono text-slate-400">
              <span>Patient Clinical Stabilization Progress</span>
              <span className="text-teal-300 font-bold tabular-nums">
                {score}/{totalStages} stages ({recoveryPct}%)
              </span>
            </div>
            <div className="h-2 rounded-full bg-slate-900 border border-slate-800 overflow-hidden">
              <motion.div
                className={`h-full ${lastOutcome === 'deteriorated' ? 'bg-rose-500' : 'bg-emerald-500'}`}
                animate={{ width: `${Math.max(8, recoveryPct)}%` }}
                transition={{ type: 'spring', stiffness: 120, damping: 18 }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
