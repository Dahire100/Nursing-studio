import React, { useState } from 'react';
import { motion } from 'motion/react';
import { AlertTriangle, CheckCircle2, ChevronLeft, ChevronRight, Pause, Pill, Play, Syringe } from 'lucide-react';

export type DrugMechanismId = 'insulin' | 'salbutamol' | 'metoprolol' | 'ceftriaxone' | 'furosemide';

interface DrugMechSpec {
  id: DrugMechanismId;
  drugName: string;
  drugClass: string;
  routeBadge: string;
  targetName: string;
  moleculeColor: string;
  receptorLabel: string;
  beforeState: string;
  afterState: string;
  cellularOutcome: string;
  nursingAlert: string;
}

const DRUG_MECHANISMS: Record<DrugMechanismId, DrugMechSpec> = {
  insulin: {
    id: 'insulin',
    drugName: 'Regular Insulin',
    drugClass: 'Endocrine · Antidiabetic Hormone',
    routeBadge: 'SC / IV Infusion',
    targetName: 'Cell Membrane Insulin Receptor → GLUT4 Channel',
    moleculeColor: '#38bdf8',
    receptorLabel: 'Insulin Receptor',
    beforeState: 'Hyperglycemia: Blood glucose 310 mg/dL trapped outside cell membrane',
    afterState: 'Insulin binds receptor → GLUT4 channels open → Glucose enters cells (132 mg/dL)',
    cellularOutcome: 'Intracellular glucose uptake + K+ shifts into cells (monitor serum potassium!).',
    nursingAlert: 'High-Alert Drug: Independent RN double-check required; watch for diaphoresis/tremor hypoglycemia (< 70 mg/dL).',
  },
  salbutamol: {
    id: 'salbutamol',
    drugName: 'Salbutamol (Albuterol)',
    drugClass: 'Respiratory · Short-Acting β2-Agonist',
    routeBadge: 'Nebulizer / MDI',
    targetName: 'Bronchial Smooth Muscle β2-Adrenergic Receptor',
    moleculeColor: '#2dd4bf',
    receptorLabel: 'β2 Receptor',
    beforeState: 'Acute Asthma: Tight bronchial smooth muscle restricts airflow & traps CO2',
    afterState: 'β2 activation raises cAMP → Smooth muscle relaxes → Airway lumen widens',
    cellularOutcome: 'Rapid bronchodilation within 5 minutes; breath sounds clear and SpO2 improves.',
    nursingAlert: 'Monitor heart rate for β1 spillover tachycardia, fine hand tremors, and transient mild hypokalemia.',
  },
  metoprolol: {
    id: 'metoprolol',
    drugName: 'Metoprolol',
    drugClass: 'Cardiovascular · Cardioselective β1-Blocker',
    routeBadge: 'PO / IV Slow Push',
    targetName: 'Myocardial & SA Node β1-Adrenergic Receptor',
    moleculeColor: '#a78bfa',
    receptorLabel: 'β1 Cardiac Receptor',
    beforeState: 'Sympathetic Surge: Epinephrine hits β1 receptors → HR 128 bpm, BP 168/98',
    afterState: 'Metoprolol competitively shields β1 receptors → HR calms to 72 bpm, BP 124/78',
    cellularOutcome: 'Reduces myocardial oxygen demand, slows AV nodal conduction, and protects ischemic heart muscle.',
    nursingAlert: 'Hold and notify prescriber if apical pulse < 60 bpm or systolic BP < 90–100 mmHg; never stop abruptly.',
  },
  ceftriaxone: {
    id: 'ceftriaxone',
    drugName: 'Ceftriaxone',
    drugClass: 'Antimicrobial · 3rd-Gen Cephalosporin',
    routeBadge: 'IV Piggyback / IM',
    targetName: 'Bacterial Penicillin-Binding Proteins (Peptidoglycan Wall)',
    moleculeColor: '#f59e0b',
    receptorLabel: 'Bacterial Cell Wall',
    beforeState: 'Active Sepsis: Intact bacterial cell wall multiplying rapidly in bloodstream',
    afterState: 'Drug inhibits cross-linking → Osmotic rupture lyses bacterial cell wall',
    cellularOutcome: 'Bactericidal clearance of Gram-negative & Gram-positive pathogens; fever & WBC trend down.',
    nursingAlert: 'Draw blood cultures BEFORE first dose; check severe penicillin/cephalosporin anaphylaxis allergy; never mix with IV calcium.',
  },
  furosemide: {
    id: 'furosemide',
    drugName: 'Furosemide',
    drugClass: 'Renal · Loop Diuretic',
    routeBadge: 'IV Push / PO',
    targetName: 'Ascending Loop of Henle Na+-K+-2Cl- Cotransporter',
    moleculeColor: '#fb7185',
    receptorLabel: 'NKCC2 Pump',
    beforeState: 'Pulmonary Edema: Excess Na+ & fluid retained in lungs (crackles, SpO2 89%)',
    afterState: 'Blocks Na+/Cl- reabsorption → Osmotic diuresis clears excess fluid via urine',
    cellularOutcome: 'Rapid reduction in venous preload & alveolar congestion; lung crackles diminish.',
    nursingAlert: 'Monitor serum K+ (hypokalemia causes lethal arrhythmias), strict I&O, daily weight, and administer IV slowly to prevent ototoxicity.',
  },
};

interface DrugActionPharmacologySimProps {
  initialDrug?: DrugMechanismId;
  compact?: boolean;
}

export const DrugActionPharmacologySim: React.FC<DrugActionPharmacologySimProps> = ({
  initialDrug = 'insulin',
  compact = false,
}) => {
  const [drugId, setDrugId] = useState<DrugMechanismId>(initialDrug);
  const [administered, setAdministered] = useState<boolean>(true);
  const [doseLevel, setDoseLevel] = useState<number>(68);
  const [playing, setPlaying] = useState<boolean>(true);
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });
  const [guidedStep, setGuidedStep] = useState<number>(1);

  const drugSteps = [
    { label: '1. Before Medicine', active: false, dose: 0 },
    { label: '2. Receptor Binding', active: true, dose: 50 },
    { label: '3. Therapeutic Target', active: true, dose: 72 },
    { label: '4. Supratherapeutic Watch', active: true, dose: 90 },
  ];

  const applyDrugStep = (idx: number) => {
    const clamped = Math.max(0, Math.min(drugSteps.length - 1, idx));
    setGuidedStep(clamped);
    setAdministered(drugSteps[clamped].active);
    setDoseLevel(drugSteps[clamped].dose);
  };

  const spec = DRUG_MECHANISMS[drugId];
  const effectiveActive = administered && doseLevel >= 20;
  const doseZone =
    !effectiveActive
      ? { label: 'Sub-Therapeutic / No Drug', tone: 'text-amber-300' }
      : doseLevel > 82
      ? { label: '▲ Supratherapeutic — Toxicity Watch', tone: 'text-rose-400' }
      : { label: '● Therapeutic Window — Receptor Active', tone: 'text-emerald-400' };
  const fluxDur = Math.max(0.75, 2.35 - (doseLevel / 100) * 1.45);

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/90 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Pill className="w-4 h-4 text-teal-600 dark:text-teal-400" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100">
            Molecular Drug Mechanism &amp; Receptor Action Simulator
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setAdministered((a) => !a)}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
              administered
                ? 'bg-emerald-700 hover:bg-emerald-800 text-white'
                : 'bg-teal-700 hover:bg-teal-800 text-white'
            }`}
          >
            <Syringe className="w-3.5 h-3.5" />
            {administered ? 'Medicine Active (Click to Reset)' : `Administer ${spec.drugName}`}
          </button>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? 'Pause molecular motion' : 'Play molecular motion'}
            className="p-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200"
          >
            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
          </button>
        </div>
      </div>

      {/* Medicine Selector Tabs */}
      <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-800 flex flex-wrap gap-1.5">
        {(Object.keys(DRUG_MECHANISMS) as DrugMechanismId[]).map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setDrugId(id);
              setAdministered(true);
            }}
            className={`px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors ${
              drugId === id
                ? 'bg-teal-700 border-teal-700 text-white'
                : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-teal-500'
            }`}
          >
            {DRUG_MECHANISMS[id].drugName}
          </button>
        ))}
      </div>

      {/* Interactive Molecular & Cellular Canvas */}
      <div className={`${compact ? 'p-3.5' : 'p-4 sm:p-5'} space-y-4`}>
        <div
          style={{ perspective: '900px' }}
          onPointerMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            const nx = (e.clientX - rect.left) / rect.width - 0.5;
            const ny = (e.clientY - rect.top) / rect.height - 0.5;
            setTilt({ rx: -ny * 5, ry: nx * 7 });
          }}
          onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
          className="rounded-xl bg-slate-950 border border-slate-800 p-3 overflow-hidden"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono mb-2">
            <span className="text-teal-300 font-bold">
              {spec.drugName.toUpperCase()} ({spec.routeBadge}) → {spec.targetName}
            </span>
            <span className={`${doseZone.tone} font-bold`}>
              {doseZone.label} ({administered ? `${doseLevel}%` : '0%'})
            </span>
          </div>

          <div
            style={{
              transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
              transition: 'transform 180ms ease-out',
            }}
          >
          <svg
            viewBox="0 0 540 215"
            className="w-full h-auto max-h-56 select-none drop-shadow-[0_10px_20px_rgba(0,0,0,0.55)]"
            role="img"
            aria-label={`${spec.drugName} cellular receptor mechanism animation`}
          >
            {/* Extracellular Plasma Layer */}
            <rect x="0" y="0" width="540" height="96" fill="#0f172a" />
            <text x="12" y="18" fontSize="8.5" fill="#94a3b8" fontFamily="monospace">
              BLOODSTREAM / EXTRACELLULAR FLUID
            </text>

            {/* Phospholipid Bilayer Cell Membrane (Realistic double row of hydrophilic heads) */}
            <g>
              <rect x="0" y="96" width="540" height="28" fill="#1e293b" />
              {Array.from({ length: 34 }).map((_, i) => {
                const cx = 8 + i * 16;
                // Leave gap for receptor & channel
                if ((cx > 168 && cx < 236) || (cx > 336 && cx < 394)) return null;
                return (
                  <g key={i}>
                    <circle cx={cx} cy="99" r="4.5" fill="#475569" stroke="#94a3b8" strokeWidth="0.7" />
                    <line x1={cx - 1.5} y1="104" x2={cx - 1.5} y2="116" stroke="#64748b" strokeWidth="0.8" />
                    <line x1={cx + 1.5} y1="104" x2={cx + 1.5} y2="116" stroke="#64748b" strokeWidth="0.8" />
                    <circle cx={cx} cy="121" r="4.5" fill="#475569" stroke="#94a3b8" strokeWidth="0.7" />
                  </g>
                );
              })}
            </g>

            {/* Intracellular Cytoplasm Layer */}
            <rect x="0" y="124" width="540" height="91" fill="#020617" />
            <text x="12" y="204" fontSize="8.5" fill="#64748b" fontFamily="monospace">
              {drugId === 'ceftriaxone'
                ? 'BACTERIAL CYTOPLASM (OSMOTIC RUPTURE ON WALL LYSIS)'
                : 'INTRACELLULAR TARGET RESPONSE'}
            </text>

            {/* Sculpted Transmembrane Receptor Protein (Lock-and-Key Pocket with Conformational Glow) */}
            <g transform="translate(174, 72)">
              {effectiveActive && playing && (
                <motion.circle
                  cx="30"
                  cy="36"
                  r="34"
                  fill="none"
                  stroke={doseLevel > 82 ? '#fb7185' : '#2dd4bf'}
                  strokeWidth="1.5"
                  animate={{ scale: [0.85, 1.35], opacity: [0.6, 0] }}
                  transition={{ duration: fluxDur * 1.1, repeat: Infinity, ease: 'easeOut' }}
                  style={{ transformOrigin: '30px 36px' }}
                />
              )}
              <motion.path
                d="M 8 6 L 18 6 L 22 24 L 38 24 L 42 6 L 52 6 L 56 68 L 4 68 Z"
                fill={effectiveActive ? (doseLevel > 82 ? '#881337' : '#0f766e') : '#334155'}
                stroke={effectiveActive ? (doseLevel > 82 ? '#fda4af' : '#5eead4') : '#94a3b8'}
                strokeWidth="2"
                animate={{ scaleY: effectiveActive ? 1.04 : 1 }}
                transition={{ type: 'spring', stiffness: 140 }}
                style={{ transformOrigin: '30px 36px' }}
              />
              <text x="30" y="84" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#cbd5e1" fontFamily="monospace">
                {spec.receptorLabel}
              </text>
            </g>

            {/* Effector Ion / Glucose Channel OR Target Organ Cell */}
            <g transform="translate(340, 78)">
              <motion.rect
                x="0"
                y="12"
                width="18"
                height="48"
                rx="6"
                fill="#0284c7"
                animate={{ x: effectiveActive ? -Math.min(11, Math.round(doseLevel / 9)) : 0 }}
                transition={{ type: 'spring', stiffness: 120 }}
              />
              <motion.rect
                x="34"
                y="12"
                width="18"
                height="48"
                rx="6"
                fill="#0284c7"
                animate={{ x: effectiveActive ? Math.min(11, Math.round(doseLevel / 9)) : 0 }}
                transition={{ type: 'spring', stiffness: 120 }}
              />
              <text x="26" y="78" textAnchor="middle" fontSize="8.5" fill="#7dd3fc" fontFamily="monospace">
                {drugId === 'insulin'
                  ? 'GLUT4 CHANNEL'
                  : drugId === 'salbutamol'
                  ? 'BRONCHIAL RELAX'
                  : drugId === 'furosemide'
                  ? 'Na+/H2O EXCRETION'
                  : drugId === 'ceftriaxone'
                  ? 'WALL LYSIS'
                  : 'HEART RATE CALM'}
              </text>
            </g>

            {/* Animated Realistic Medicine Molecules Flying From Capsule/Syringe Into Receptor */}
            {effectiveActive ? (
              <>
                {/* Docked Key Molecule inside Receptor Pocket */}
                <motion.g
                  initial={{ x: 54, y: 36, scale: 0.7 }}
                  animate={{ x: 204, y: 84, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 90, damping: 14 }}
                >
                  <polygon points="0,-10 10,0 0,10 -10,0" fill={spec.moleculeColor} stroke="#ffffff" strokeWidth="1.5" />
                </motion.g>

                {/* Laminar Bloodstream Drug Molecules Drifting Toward Receptor */}
                {playing && [0, 0.45].map((delay) => (
                  <motion.polygon
                    key={`mol-${delay}`}
                    points="0,-5 5,0 0,5 -5,0"
                    fill={spec.moleculeColor}
                    fillOpacity="0.85"
                    animate={{
                      x: [68, 194],
                      y: [40 + delay * 16, 78],
                      opacity: [0, 1, 0],
                    }}
                    transition={{
                      duration: fluxDur * 1.2,
                      repeat: Infinity,
                      delay: delay * fluxDur,
                      ease: 'easeInOut',
                    }}
                  />
                ))}

                {/* Intracellular Second-Messenger Signal Cascade Wave from Receptor → Effector */}
                {playing && [0, 0.5].map((offset) => (
                  <motion.circle
                    key={`sig-${offset}`}
                    r="4.5"
                    fill={doseLevel > 82 ? '#fb7185' : '#5eead4'}
                    animate={{ cx: [204, 366], cy: [148, 148], opacity: [1, 0.15] }}
                    transition={{
                      duration: fluxDur,
                      repeat: Infinity,
                      delay: offset * fluxDur,
                      ease: 'easeOut',
                    }}
                  />
                ))}

                {/* Glucose / Ion / Water Particles Moving Through Open Channel */}
                {playing && [0, 0.25, 0.5, 0.75].map((d) => (
                  <motion.circle
                    key={`ion-${d}`}
                    cx={366 + (d - 0.375) * 14}
                    r="4.5"
                    fill={drugId === 'insulin' ? '#fde047' : '#38bdf8'}
                    animate={{ cy: [26, 190], opacity: [0.85, 1, 0.15] }}
                    transition={{
                      duration: fluxDur * 1.15,
                      repeat: Infinity,
                      delay: d * fluxDur * 1.15,
                      ease: 'easeInOut',
                    }}
                  />
                ))}
              </>
            ) : (
              /* Untreated Floating Molecules Blocked Outside Membrane */
              playing && [80, 140, 320, 420].map((mx, i) => (
                <motion.circle
                  key={`blocked-${i}`}
                  cx={mx}
                  r="5.5"
                  fill="#fb7185"
                  animate={{ cy: [36, 76, 36] }}
                  transition={{ duration: 1.8 + i * 0.2, repeat: Infinity }}
                />
              ))
            )}

            {/* Realistic Capsule / Syringe Source Icon on Top Left */}
            <g transform="translate(26, 32)">
              <rect x="0" y="0" width="44" height="18" rx="9" fill={spec.moleculeColor} stroke="#ffffff" strokeWidth="1.2" />
              <rect x="22" y="0" width="22" height="18" rx="9" fill="#f8fafc" fillOpacity="0.9" />
              <text x="22" y="30" textAnchor="middle" fontSize="8" fill="#cbd5e1" fontFamily="monospace">
                DRUG DOSE
              </text>
            </g>
          </svg>
          </div>

          {/* Interactive Therapeutic Dose Concentration Slider */}
          <div className="mt-2.5 pt-2.5 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <label className="flex-1 flex items-center gap-3 text-slate-300 font-mono">
              <span className="whitespace-nowrap text-[11px]">Plasma Dose Level:</span>
              <input
                type="range"
                min={0}
                max={100}
                value={administered ? doseLevel : 0}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setDoseLevel(val);
                  setAdministered(val > 0);
                }}
                className="flex-1 accent-teal-500 cursor-pointer"
              />
              <span className="font-bold text-teal-300 tabular-nums w-10 text-right">
                {administered ? `${doseLevel}%` : '0%'}
              </span>
            </label>
            <span className="text-[11px] font-mono text-slate-400">
              Therapeutic Target: 35%–80%
            </span>
          </div>
        </div>

        {/* Clinical Pharmacodynamics Readout */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
            <p className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" />
              {administered ? 'Active Therapeutic Mechanism' : 'Pre-Treatment Baseline'}
            </p>
            <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
              {administered ? spec.afterState : spec.beforeState}
            </p>
            <p className="text-slate-500 dark:text-slate-400 pt-0.5">{spec.cellularOutcome}</p>
          </div>

          <div className="p-3 rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 space-y-1">
            <p className="font-bold text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
              Bedside Nursing Safety Alert
            </p>
            <p className="text-amber-950 dark:text-amber-100 leading-relaxed">{spec.nursingAlert}</p>
          </div>
        </div>

        {/* Bottom Guided Step Controls */}
        <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
          <button
            type="button"
            disabled={guidedStep === 0}
            onClick={() => applyDrugStep(guidedStep - 1)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-semibold border border-slate-700 text-slate-200 hover:bg-slate-800 disabled:opacity-40"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            Previous Step
          </button>
          <div className="flex flex-wrap gap-1">
            {drugSteps.map((st, idx) => (
              <button
                key={st.label}
                type="button"
                onClick={() => applyDrugStep(idx)}
                className={`px-2 py-1 rounded-md text-[11px] font-semibold ${
                  guidedStep === idx ? 'bg-teal-700 text-white' : 'bg-slate-800 text-slate-300'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => applyDrugStep(guidedStep < drugSteps.length - 1 ? guidedStep + 1 : 0)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg font-semibold bg-teal-600 hover:bg-teal-500 text-white"
          >
            {guidedStep < drugSteps.length - 1 ? 'Next Step' : 'Restart'}
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
