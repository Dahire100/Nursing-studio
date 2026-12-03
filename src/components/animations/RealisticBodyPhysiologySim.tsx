import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Activity, ChevronLeft, ChevronRight, HeartPulse, Pause, Play, RotateCcw, Stethoscope, Wind } from 'lucide-react';

export type BodySimFocus = 'cardiac' | 'respiratory' | 'full-body';

interface RealisticBodyPhysiologySimProps {
  initialFocus?: BodySimFocus;
  title?: string;
}

export const RealisticBodyPhysiologySim: React.FC<RealisticBodyPhysiologySimProps> = ({
  initialFocus = 'cardiac',
  title,
}) => {
  const [focus, setFocus] = useState<BodySimFocus>(initialFocus);
  const [playing, setPlaying] = useState(true);
  const [clinicalState, setClinicalState] = useState<'healthy' | 'acute' | 'treated'>('healthy');
  const [selectedPart, setSelectedPart] = useState<'heart' | 'lungs' | 'coronary' | 'brain'>(
    initialFocus === 'respiratory' ? 'lungs' : 'heart'
  );
  const [guidedStep, setGuidedStep] = useState<number>(0);

  const stepStates: ('healthy' | 'acute' | 'treated')[] = ['healthy', 'acute', 'treated'];
  const applyStep = (idx: number) => {
    const clamped = Math.max(0, Math.min(2, idx));
    setGuidedStep(clamped);
    setClinicalState(stepStates[clamped]);
    setCustomHr(null);
    setCustomRr(null);
  };
  const [customHr, setCustomHr] = useState<number | null>(null);
  const [customRr, setCustomRr] = useState<number | null>(null);
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });

  // Dynamic physiological metrics driven by mode, treatment, or manual slider override
  const presetHr =
    focus === 'cardiac'
      ? clinicalState === 'acute'
        ? 124
        : clinicalState === 'treated'
        ? 78
        : 72
      : clinicalState === 'acute'
      ? 116
      : 76;
  const presetRr =
    focus === 'respiratory' && clinicalState === 'acute'
      ? 32
      : clinicalState === 'treated'
      ? 18
      : 15;

  const hr = customHr ?? presetHr;
  const rr = customRr ?? presetRr;

  const spo2 =
    focus === 'respiratory'
      ? clinicalState === 'acute'
        ? Math.max(82, Math.min(91, 85 + Math.round((32 - rr) * 0.2)))
        : clinicalState === 'treated'
        ? 96
        : 99
      : clinicalState === 'acute'
      ? 91
      : 98;

  const beatSec = Math.max(0.38, 60 / hr);
  const breathSec = Math.max(1.5, 60 / rr);
  const airwayOpenFactor =
    focus === 'respiratory'
      ? clinicalState === 'acute'
        ? 0.42
        : clinicalState === 'treated'
        ? 0.88
        : 1
      : 1;
  const coronaryBlocked = focus === 'cardiac' && clinicalState === 'acute';
  const coronaryDilated = focus === 'cardiac' && clinicalState === 'treated';

  const organFindings: Record<typeof selectedPart, { heading: string; sound: string; clinical: string }> = {
    heart: {
      heading: '4-Chamber Myocardium & Valves',
      sound: clinicalState === 'acute' ? 'Tachycardic S1/S2 + S3 gallop cue' : 'Crisp S1 ("lub") & S2 ("dub") at 5th ICS MCL',
      clinical:
        coronaryBlocked
          ? 'Anterior LV wall showing reduced systolic excursion due to coronary plaque occlusion (ST-elevation risk).'
          : coronaryDilated
          ? 'Nitroglycerin venodilation lowers preload & dilates coronary collaterals—LV contractility recovering.'
          : 'Coordinated atrial-to-ventricular contraction pumping ~5.0 L/min oxygenated cardiac output.',
    },
    coronary: {
      heading: 'Left Anterior Descending (LAD) Coronary Artery',
      sound: 'Microvascular perfusion pressure = Diastolic BP − LVEDP',
      clinical:
        coronaryBlocked
          ? 'Atherosclerotic thrombus narrows lumen >80%, starving downstream cardiomyocytes of oxygen.'
          : coronaryDilated
          ? 'Sublingual Nitroglycerin releases nitric oxide (NO) → vascular smooth muscle relaxes, restoring flow.'
          : 'Smooth endothelial wall delivering rich oxygenated blood during ventricular diastole.',
    },
    lungs: {
      heading: 'Bilateral Bronchial Tree & Alveolar-Capillary Units',
      sound:
        focus === 'respiratory' && clinicalState === 'acute'
          ? 'Expiratory polyphonic wheezing + prolonged expiration'
          : 'Clear vesicular breath sounds bilaterally',
      clinical:
        focus === 'respiratory' && clinicalState === 'acute'
          ? 'Bronchial smooth muscle spasm + mucosal edema narrows lumen, trapping CO2 and dropping SpO2 to 85%.'
          : focus === 'respiratory' && clinicalState === 'treated'
          ? 'Nebulized Salbutamol (β2-agonist) + High-Fowler positioning relaxes bronchioles; SpO2 rises to 96%.'
          : 'Elastic recoil and surfactant maintain open alveoli for rapid O2/CO2 diffusion.',
    },
    brain: {
      heading: 'Cerebral Perfusion & Oxygenation',
      sound: 'Target MAP ≥ 65 mmHg · GCS 15 Alert & Oriented',
      clinical:
        clinicalState === 'acute'
          ? 'Hypoxemia or hypotension triggers sympathetic surge (restlessness, diaphoresis, tachycardia).'
          : 'Steady oxygenated carotid flow preserves clear cognition and brainstem respiratory drive.',
    },
  };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 overflow-hidden">
      {/* Top Studio Header */}
      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/90 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <HeartPulse className="w-4 h-4 text-rose-600 dark:text-rose-400" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100">
            {title || 'Realistic Human Body & Organ Physiology Simulator'}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-0.5 text-[11px] font-semibold">
            {(
              [
                ['cardiac', 'Heart & Coronary'],
                ['respiratory', 'Lungs & Airway'],
                ['full-body', 'Whole-Body Perfusion'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setFocus(id);
                  setSelectedPart(id === 'respiratory' ? 'lungs' : 'heart');
                }}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  focus === id
                    ? 'bg-teal-700 text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-teal-700 hover:bg-teal-800 text-white"
          >
            {playing ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3 fill-current" />}
            {playing ? 'Pause' : 'Play'}
          </button>
        </div>
      </div>

      {/* Interactive Anatomical Stage + Control Deck */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left: 3D Volumetric Anatomical Human Thorax & Organ Cross-Section */}
        <div
          style={{ perspective: '950px' }}
          onPointerMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            const nx = (e.clientX - rect.left) / rect.width - 0.5;
            const ny = (e.clientY - rect.top) / rect.height - 0.5;
            setTilt({ rx: -ny * 7, ry: nx * 9 });
          }}
          onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
          className="lg:col-span-7 bg-slate-950 p-4 border-b lg:border-b-0 lg:border-r border-slate-800 overflow-hidden"
        >
          <div
            style={{
              transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
              transition: 'transform 180ms ease-out',
            }}
          >
          <svg
            viewBox="0 0 540 310"
            className="w-full h-auto max-h-[300px] select-none drop-shadow-[0_12px_24px_rgba(0,0,0,0.65)]"
            role="img"
            aria-label="3D volumetric animated human thoracic anatomy with beating heart, lungs, coronary vessel, and airway cross-section"
          >
            <defs>
              <radialGradient id="skinGlow" cx="50%" cy="35%" r="60%">
                <stop offset="0%" stopColor="#334155" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#0f172a" stopOpacity="0.95" />
              </radialGradient>
              <radialGradient id="heartGrad" cx="38%" cy="32%" r="65%">
                <stop offset="0%" stopColor="#fb7185" />
                <stop offset="55%" stopColor="#be123c" />
                <stop offset="100%" stopColor="#4c0519" />
              </radialGradient>
              <radialGradient id="ischemicHeartGrad" cx="62%" cy="62%" r="60%">
                <stop offset="0%" stopColor="#881337" />
                <stop offset="55%" stopColor="#4c1d95" />
                <stop offset="100%" stopColor="#1e1b4b" />
              </radialGradient>
              <radialGradient id="lungGrad" cx="45%" cy="35%" r="70%">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.55" />
                <stop offset="65%" stopColor="#0369a1" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#0c4a6e" stopOpacity="0.7" />
              </radialGradient>
              <radialGradient id="distressLungGrad" cx="45%" cy="35%" r="70%">
                <stop offset="0%" stopColor="#fb7185" stopOpacity="0.45" />
                <stop offset="70%" stopColor="#881337" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#4c0519" stopOpacity="0.75" />
              </radialGradient>
              <linearGradient id="aortaGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f43f5e" />
                <stop offset="100%" stopColor="#9f1239" />
              </linearGradient>
              <linearGradient id="venaCavaGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#1d4ed8" />
              </linearGradient>
            </defs>

            {/* Realistic Sculpted Human Head, Neck, Shoulders & Torso Silhouette */}
            <g>
              {/* Head & Neck */}
              <path
                d="M 150 18 C 128 18, 114 34, 114 55 C 114 72, 124 85, 136 90 L 136 104 C 102 110, 68 122, 56 154 L 46 286 L 254 286 L 244 154 C 232 122, 198 110, 164 104 L 164 90 C 176 85, 186 72, 186 55 C 186 34, 172 18, 150 18 Z"
                fill="url(#skinGlow)"
                stroke="#475569"
                strokeWidth="1.5"
              />
              {/* Cerebral Cortex (Clickable) */}
              <g onClick={() => setSelectedPart('brain')} className="cursor-pointer">
                <path
                  d="M 126 50 C 126 32, 142 25, 150 25 C 158 25, 174 32, 174 50 C 174 62, 162 68, 150 66 C 138 68, 126 62, 126 50 Z"
                  fill={clinicalState === 'acute' ? '#7c3aed' : '#0ea5e9'}
                  fillOpacity="0.35"
                  stroke={selectedPart === 'brain' ? '#5eead4' : '#38bdf8'}
                  strokeWidth={selectedPart === 'brain' ? '2' : '1'}
                />
                {/* Carotid Arteries to Brain with Pulsatile Oxygenated RBCs */}
                <path d="M 144 128 L 144 68 M 156 128 L 156 68" stroke="#fb7185" strokeWidth="2.5" strokeOpacity="0.72" />
                {playing && (
                  <>
                    <circle r="2.2" fill="#fde047">
                      <animateMotion
                        dur={`${(beatSec * 1.4).toFixed(2)}s`}
                        repeatCount="indefinite"
                        path="M 144 134 L 144 64"
                      />
                    </circle>
                    <circle r="2.2" fill="#fde047">
                      <animateMotion
                        dur={`${(beatSec * 1.4).toFixed(2)}s`}
                        begin={`${(beatSec * 0.7).toFixed(2)}s`}
                        repeatCount="indefinite"
                        path="M 156 134 L 156 64"
                      />
                    </circle>
                  </>
                )}
              </g>

              {/* Trachea Rings */}
              <rect x="145" y="96" width="10" height="44" rx="4" fill="#475569" stroke="#94a3b8" strokeWidth="1" />
              {[104, 112, 120, 128].map((ry) => (
                <line key={ry} x1="145" y1={ry} x2="155" y2={ry} stroke="#cbd5e1" strokeWidth="1.2" />
              ))}

              {/* Realistic Bilateral Expanding Lungs (1:2 Inspiratory-to-Expiratory Natural Curve) */}
              <motion.g
                onClick={() => setSelectedPart('lungs')}
                className="cursor-pointer"
                animate={
                  playing
                    ? {
                        scaleX: [0.95, 1.07 * airwayOpenFactor + 0.03, 0.95],
                        scaleY: [0.96, 1.06, 0.96],
                      }
                    : { scaleX: 1, scaleY: 1 }
                }
                transition={{
                  duration: breathSec,
                  repeat: Infinity,
                  times: [0, 0.34, 1],
                  ease: ['easeOut', 'easeInOut'],
                }}
                style={{ transformOrigin: '150px 178px' }}
              >
                {/* Right Anatomical Lung (Viewer Left) */}
                <path
                  d="M 142 134 C 110 132, 82 162, 84 218 C 86 244, 126 242, 142 226 Z"
                  fill={focus === 'respiratory' && clinicalState === 'acute' ? 'url(#distressLungGrad)' : 'url(#lungGrad)'}
                  stroke={selectedPart === 'lungs' ? '#5eead4' : '#38bdf8'}
                  strokeWidth={selectedPart === 'lungs' ? '2.2' : '1.3'}
                />
                {/* Left Anatomical Lung (Viewer Right — with cardiac notch) */}
                <path
                  d="M 158 134 C 190 132, 218 162, 216 218 C 214 244, 178 242, 168 228 C 164 212, 174 196, 158 184 Z"
                  fill={focus === 'respiratory' && clinicalState === 'acute' ? 'url(#distressLungGrad)' : 'url(#lungGrad)'}
                  stroke={selectedPart === 'lungs' ? '#5eead4' : '#38bdf8'}
                  strokeWidth={selectedPart === 'lungs' ? '2.2' : '1.3'}
                />
                {/* Branching Bronchioles */}
                <path
                  d="M 150 138 L 122 162 M 122 162 L 104 186 M 122 162 L 126 196 M 150 138 L 178 162 M 178 162 L 196 188 M 178 162 L 176 198"
                  fill="none"
                  stroke="#bae6fd"
                  strokeWidth="1.6"
                  strokeOpacity="0.7"
                />
              </motion.g>

              {/* Sculpted Ribcage Overlay Expanding Gently With Inspiration */}
              <motion.g
                opacity="0.24"
                pointerEvents="none"
                animate={playing ? { scaleX: [0.985, 1.03, 0.985] } : { scaleX: 1 }}
                transition={{
                  duration: breathSec,
                  repeat: Infinity,
                  times: [0, 0.34, 1],
                  ease: ['easeOut', 'easeInOut'],
                }}
                style={{ transformOrigin: '150px 186px' }}
              >
                {[148, 168, 188, 208, 228].map((ry) => (
                  <g key={ry}>
                    <path d={`M 148 ${ry} Q 108 ${ry - 4} 84 ${ry + 12}`} fill="none" stroke="#e2e8f0" strokeWidth="2.4" strokeLinecap="round" />
                    <path d={`M 152 ${ry} Q 192 ${ry - 4} 216 ${ry + 12}`} fill="none" stroke="#e2e8f0" strokeWidth="2.4" strokeLinecap="round" />
                  </g>
                ))}
              </motion.g>

              {/* Realistic Anatomical 4-Chamber Beating Heart (Authentic Biphasic Lub-Dub Systole) */}
              <motion.g
                onClick={() => setSelectedPart('heart')}
                className="cursor-pointer"
                animate={
                  playing
                    ? { scale: [1, 1.11, 0.98, 1.045, 1] }
                    : { scale: 1 }
                }
                transition={{
                  duration: beatSec,
                  repeat: Infinity,
                  times: [0, 0.14, 0.28, 0.44, 1],
                  ease: 'easeOut',
                }}
                style={{ transformOrigin: '154px 186px' }}
              >
                {/* Superior Vena Cava */}
                <path d="M 136 142 L 136 170" stroke="url(#venaCavaGrad)" strokeWidth="8" strokeLinecap="round" />
                {/* Aortic Arch */}
                <path
                  d="M 150 172 C 150 144, 174 142, 174 166 L 174 232"
                  fill="none"
                  stroke="url(#aortaGrad)"
                  strokeWidth="7.5"
                  strokeLinecap="round"
                />
                {/* Sculpted Organic Heart Silhouette */}
                <path
                  d="M 148 164 C 132 158, 124 176, 132 195 C 140 212, 158 224, 166 226 C 176 220, 184 198, 180 178 C 176 162, 160 158, 148 164 Z"
                  fill={coronaryBlocked ? 'url(#ischemicHeartGrad)' : 'url(#heartGrad)'}
                  stroke={selectedPart === 'heart' ? '#5eead4' : '#fda4af'}
                  strokeWidth={selectedPart === 'heart' ? '2.2' : '1.4'}
                />
                {/* Coronary LAD Branch over Anterior Heart */}
                <path
                  d="M 152 168 Q 158 190 163 216 M 156 184 L 172 192"
                  fill="none"
                  stroke={coronaryBlocked ? '#fde047' : '#ffe4e6'}
                  strokeWidth="1.6"
                />
                {/* Multi-Corpuscle Oxygenated Arterial & Deoxygenated Venous Flow */}
                {playing && (
                  <>
                    <circle r="3" fill="#fef08a">
                      <animateMotion
                        dur={`${(beatSec * 1.65).toFixed(2)}s`}
                        repeatCount="indefinite"
                        path="M 150 172 C 150 144, 174 142, 174 166 L 174 252"
                      />
                    </circle>
                    <circle r="2.6" fill="#fda4af">
                      <animateMotion
                        dur={`${(beatSec * 1.65).toFixed(2)}s`}
                        begin={`${(beatSec * 0.82).toFixed(2)}s`}
                        repeatCount="indefinite"
                        path="M 150 172 C 150 144, 174 142, 174 166 L 174 252"
                      />
                    </circle>
                    <circle r="2.4" fill="#7dd3fc">
                      <animateMotion
                        dur={`${(beatSec * 1.9).toFixed(2)}s`}
                        repeatCount="indefinite"
                        path="M 136 132 L 136 172"
                      />
                    </circle>
                  </>
                )}
              </motion.g>

              {/* Animated Diaphragm Dome (Synchronized 1:2 Descent & Elastic Recoil) */}
              <motion.path
                d="M 80 248 Q 150 226 220 248"
                fill="none"
                stroke="#f59e0b"
                strokeWidth="3.5"
                strokeLinecap="round"
                animate={playing ? { y: [0, 10, 0] } : { y: 0 }}
                transition={{
                  duration: breathSec,
                  repeat: Infinity,
                  times: [0, 0.34, 1],
                  ease: ['easeOut', 'easeInOut'],
                }}
              />

              {/* Abdominal Organs (Liver & Kidneys outline for full-body realism) */}
              <path d="M 90 256 C 110 248, 140 252, 146 274 C 122 280, 94 276, 90 256 Z" fill="#7c2d12" fillOpacity="0.55" stroke="#c2410c" strokeWidth="1" />
              <ellipse cx="184" cy="268" rx="22" ry="12" fill="#854d0e" fillOpacity="0.45" stroke="#eab308" strokeWidth="1" />

              <text x="150" y="302" textAnchor="middle" fontSize="9.5" fill="#94a3b8" fontFamily="monospace">
                CLICK ANY ORGAN TO INSPECT BEDSIDE FINDINGS
              </text>
            </g>

            {/* Right Magnified Cross-Section Microscope Callout */}
            <g transform="translate(278, 18)">
              <rect x="0" y="0" width="246" height="274" rx="14" fill="#0f172a" stroke="#1e293b" strokeWidth="1.5" />
              <text x="14" y="22" fontSize="9.5" fontWeight="700" fill="#5eead4" fontFamily="monospace">
                {focus === 'respiratory'
                  ? 'MAGNIFIED BRONCHIOLE LUMEN'
                  : 'MAGNIFIED CORONARY VESSEL'}
              </text>

              {focus === 'respiratory' ? (
                /* Magnified Realistic Bronchiole Smooth Muscle + Mucus + Airflow */
                <g transform="translate(123, 130)" onClick={() => setSelectedPart('lungs')} className="cursor-pointer">
                  {/* Outer Bronchial Smooth Muscle Ring */}
                  <circle r="76" fill="#7f1d1d" fillOpacity="0.55" stroke="#fb7185" strokeWidth="2" />
                  {/* Inner Swollen Mucosa Layer */}
                  <motion.circle
                    animate={{ r: clinicalState === 'acute' ? 56 : clinicalState === 'treated' ? 62 : 66 }}
                    transition={{ type: 'spring', stiffness: 120 }}
                    fill="#9f1239"
                    fillOpacity="0.65"
                  />
                  {/* Open Airway Lumen (Dramatically widens when Salbutamol given!) */}
                  <motion.circle
                    animate={{ r: clinicalState === 'acute' ? 22 : clinicalState === 'treated' ? 48 : 54 }}
                    transition={{ type: 'spring', stiffness: 110, damping: 14 }}
                    fill="#020617"
                    stroke="#38bdf8"
                    strokeWidth="2.5"
                  />
                  {/* Mucus Plugs in Acute Asthma/COPD */}
                  {clinicalState === 'acute' && (
                    <motion.path
                      d="M -16 6 Q -4 20 14 10 Q 8 24 -12 18 Z"
                      fill="#facc15"
                      fillOpacity="0.85"
                      animate={{ scale: [0.95, 1.08, 0.95] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                    />
                  )}
                  {/* Flowing O2 Molecules */}
                  {playing && [-12, 0, 12].map((ox, i) => (
                    <motion.circle
                      key={`o2-${i}`}
                      cx={ox}
                      r="3.5"
                      fill="#38bdf8"
                      animate={{ cy: [-16, 16, -16], opacity: [0.35, 1, 0.35] }}
                      transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.25 }}
                    />
                  ))}
                  <text y="98" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#e2e8f0" fontFamily="monospace">
                    {clinicalState === 'acute'
                      ? 'BRONCHOSPASM + MUCUS (SpO2 85%)'
                      : clinicalState === 'treated'
                      ? 'SALBUTAMOL BRONCHODILATION (96%)'
                      : 'OPEN BRONCHIAL LUMEN (SpO2 99%)'}
                  </text>
                </g>
              ) : (
                /* Magnified Realistic Coronary Artery Plaque & RBC Perfusion */
                <g transform="translate(12, 54)" onClick={() => setSelectedPart('coronary')} className="cursor-pointer">
                  {/* Arterial Endothelium Top & Bottom Walls */}
                  <rect x="0" y="18" width="222" height="106" rx="14" fill="#4c0519" stroke="#fb7185" strokeWidth="2" />
                  <motion.rect
                    x="2"
                    width="218"
                    rx="10"
                    fill="#7f1d1d"
                    animate={{
                      y: coronaryDilated ? 24 : 34,
                      height: coronaryDilated ? 94 : 74,
                    }}
                    transition={{ type: 'spring', stiffness: 120 }}
                  />

                  {/* Atherosclerotic Plaque & Thrombus in Acute Ischemia */}
                  {coronaryBlocked && (
                    <motion.path
                      d="M 76 108 Q 112 42 152 108 Z"
                      fill="#facc15"
                      stroke="#fef08a"
                      strokeWidth="1.5"
                      initial={{ opacity: 0, scaleY: 0.2 }}
                      animate={{ opacity: 1, scaleY: 1 }}
                      style={{ transformOrigin: '112px 108px' }}
                    />
                  )}

                  {/* Animated Biconcave Red Blood Cells Traveling Through Vessel */}
                  {playing && [0, 0.25, 0.5, 0.75].map((delay) => (
                    <motion.ellipse
                      key={`rbc-${delay}`}
                      rx="9"
                      ry="5.5"
                      fill="#fb7185"
                      stroke="#ffe4e6"
                      strokeWidth="1"
                      animate={{
                        cx: coronaryBlocked ? [16, 82, 16] : [14, 210],
                        cy: coronaryBlocked ? [68, 48, 68] : 71 + (delay * 24 - 9),
                      }}
                      transition={{
                        duration: coronaryBlocked ? 2.4 : 1.5,
                        repeat: Infinity,
                        delay: delay * 1.5,
                        ease: 'linear',
                      }}
                    />
                  ))}

                  <text x="111" y="152" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#e2e8f0" fontFamily="monospace">
                    {coronaryBlocked
                      ? 'PLAQUE OCCLUSION → ISCHEMIA'
                      : coronaryDilated
                      ? 'NITROGLYCERIN VASODILATION'
                      : 'LAMINAR CORONARY PERFUSION'}
                  </text>
                  <text x="111" y="170" textAnchor="middle" fontSize="8.5" fill="#94a3b8" fontFamily="monospace">
                    {coronaryBlocked
                      ? 'Administer O2 + NTG + Aspirin per ACLS'
                      : 'Rich oxygenated erythrocytes feeding LV'}
                  </text>
                </g>
              )}
            </g>
          </svg>
          </div>
        </div>

        {/* Right: Clinical Treatment Triggers & Live Bedside Inspector */}
        <div className="lg:col-span-5 p-4 sm:p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              1. Trigger Clinical State &amp; Watch Real Body Response
            </p>
            <div className="grid grid-cols-1 gap-2">
              <button
                type="button"
                onClick={() => {
                  setClinicalState('healthy');
                  setCustomHr(null);
                  setCustomRr(null);
                }}
                className={`text-left px-3.5 py-2.5 rounded-lg border text-xs font-semibold transition-colors ${
                  clinicalState === 'healthy'
                    ? 'bg-emerald-700 border-emerald-700 text-white'
                    : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-teal-500'
                }`}
              >
                ● Baseline Healthy Physiology
              </button>
              <button
                type="button"
                onClick={() => {
                  setClinicalState('acute');
                  setCustomHr(null);
                  setCustomRr(null);
                }}
                className={`text-left px-3.5 py-2.5 rounded-lg border text-xs font-semibold transition-colors ${
                  clinicalState === 'acute'
                    ? 'bg-rose-700 border-rose-700 text-white'
                    : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-rose-500'
                }`}
              >
                ▲ Simulate Acute Pathology ({focus === 'respiratory' ? 'Bronchospasm / Hypoxia' : 'Coronary Ischemia / Tachycardia'})
              </button>
              <button
                type="button"
                onClick={() => {
                  setClinicalState('treated');
                  setCustomHr(null);
                  setCustomRr(null);
                }}
                className={`text-left px-3.5 py-2.5 rounded-lg border text-xs font-semibold transition-colors ${
                  clinicalState === 'treated'
                    ? 'bg-teal-700 border-teal-700 text-white'
                    : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-teal-500'
                }`}
              >
                ✦ Apply Nursing Intervention ({focus === 'respiratory' ? 'Salbutamol Neb + High-Fowler O2' : 'Nitroglycerin + O2 + Calm Rest'})
              </button>
            </div>
          </div>

          {/* Interactive Live Rate Fine-Tune Sliders */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
            <label className="space-y-1 text-[11px]">
              <div className="flex items-center justify-between font-mono text-slate-600 dark:text-slate-300">
                <span>Heart Rate</span>
                <span className="font-bold text-rose-600 dark:text-rose-400 tabular-nums">{hr} bpm</span>
              </div>
              <input
                type="range"
                min={48}
                max={150}
                value={hr}
                onChange={(e) => setCustomHr(Number(e.target.value))}
                className="w-full accent-rose-600 cursor-pointer"
              />
            </label>
            <label className="space-y-1 text-[11px]">
              <div className="flex items-center justify-between font-mono text-slate-600 dark:text-slate-300">
                <span>Breathing Rate</span>
                <span className="font-bold text-sky-600 dark:text-sky-400 tabular-nums">{rr} /min</span>
              </div>
              <input
                type="range"
                min={10}
                max={36}
                value={rr}
                onChange={(e) => setCustomRr(Number(e.target.value))}
                className="w-full accent-sky-600 cursor-pointer"
              />
            </label>
          </div>

          {/* Live Readout Strip */}
          <div className="grid grid-cols-3 gap-2 font-mono text-center">
            <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
              <p className="text-[10px] text-slate-400">HEART RATE</p>
              <p className="text-lg font-bold text-rose-400 tabular-nums">{hr} bpm</p>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
              <p className="text-[10px] text-slate-400">SpO2</p>
              <p className="text-lg font-bold text-sky-400 tabular-nums">{spo2}%</p>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
              <p className="text-[10px] text-slate-400">RESP RATE</p>
              <p className="text-lg font-bold text-amber-300 tabular-nums">{rr}/min</p>
            </div>
          </div>

          {/* Clickable Organ Assessment Card */}
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-teal-700 dark:text-teal-400 flex items-center gap-1.5">
                {selectedPart === 'lungs' ? (
                  <Wind className="w-3.5 h-3.5" />
                ) : selectedPart === 'heart' ? (
                  <Activity className="w-3.5 h-3.5" />
                ) : (
                  <Stethoscope className="w-3.5 h-3.5" />
                )}
                {organFindings[selectedPart].heading}
              </span>
              <button
                type="button"
                onClick={() => applyStep(0)}
                aria-label="Reset physiology"
                className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
              Auscultation / Cue: {organFindings[selectedPart].sound}
            </p>
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              {organFindings[selectedPart].clinical}
            </p>
          </div>

          {/* Structure Pin Buttons (1–4) + Guided Next Step Controls */}
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['heart', '1. Heart'],
                ['coronary', '2. Coronary'],
                ['lungs', '3. Lungs & Airway'],
                ['brain', '4. Brain'],
              ] as const
            ).map(([partId, label]) => (
              <button
                key={partId}
                type="button"
                onClick={() => setSelectedPart(partId)}
                className={`px-2 py-1 rounded-md text-[11px] font-semibold border transition-colors ${
                  selectedPart === partId
                    ? 'bg-teal-700 border-teal-500 text-white'
                    : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-teal-500'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-2 text-xs">
            <button
              type="button"
              disabled={guidedStep === 0}
              onClick={() => applyStep(guidedStep - 1)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-semibold border border-slate-700 text-slate-200 hover:bg-slate-800 disabled:opacity-40"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              Previous Step
            </button>
            <span className="text-[11px] font-mono text-teal-300">
              Step {guidedStep + 1}/3 · {clinicalState === 'healthy' ? 'Baseline' : clinicalState === 'acute' ? 'Acute' : 'Treated'}
            </span>
            <button
              type="button"
              onClick={() => applyStep(guidedStep < 2 ? guidedStep + 1 : 0)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg font-semibold bg-teal-600 hover:bg-teal-500 text-white"
            >
              {guidedStep < 2 ? 'Next Step' : 'Restart'}
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
