import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Stage3DWrapper } from './Stage3DWrapper';
import {
  Activity,
  CheckCircle2,
  Droplets,
  Hand,
  Layers,
  RotateCcw,
  Syringe,
} from 'lucide-react';

export type PracticalSkillMode =
  | 'im-injection'
  | 'bp-auscultation'
  | 'iv-cannulation'
  | 'ankle-venous-pump';

interface HandsOnProcedureSimulatorProps {
  initialMode?: PracticalSkillMode;
  compact?: boolean;
  hideModeSwitcher?: boolean;
}

export const HandsOnProcedureSimulator: React.FC<HandsOnProcedureSimulatorProps> = ({
  initialMode = 'im-injection',
  compact = false,
  hideModeSwitcher = false,
}) => {
  const [mode, setMode] = useState<PracticalSkillMode>(initialMode);

  // Shared interactive tissue-map curtain sweep (0..100%)
  const [tissueSweep, setTissueSweep] = useState<number>(62);

  // 1. IM Injection controls
  const [needleAngle, setNeedleAngle] = useState<number>(90);
  const [needleDepth, setNeedleDepth] = useState<number>(72);
  const [medicineDelivered, setMedicineDelivered] = useState<boolean>(false);

  // 2. BP Cuff Auscultation controls (patient true BP: 124 / 78 mmHg)
  const [cuffMmHg, setCuffMmHg] = useState<number>(112);

  // 3. IV Cannulation controls
  const [tourniquetOn, setTourniquetOn] = useState<boolean>(true);
  const [ivAngle, setIvAngle] = useState<number>(20);
  const [ivInserted, setIvInserted] = useState<boolean>(false);

  // 4. Ankle / Calf-Raise DVT Venous Pump controls (Nyxera0x/anatomy inspired)
  const [ankleDeg, setAnkleDeg] = useState<number>(18);

  const handleSwitchMode = (next: PracticalSkillMode) => {
    setMode(next);
    setMedicineDelivered(false);
    setIvInserted(false);
  };

  // --- Computed Clinical Feedback for Mode 1: Injection ---
  const injectionTipY = 48 + Math.sin((needleAngle * Math.PI) / 180) * (needleDepth * 1.35);
  const injectionLayer =
    injectionTipY < 76
      ? { name: 'Dermis (Intradermal — 10°–15°)', tone: 'sky', advice: 'Shallow dermis layer: used for TB skin tests and allergy testing.' }
      : injectionTipY < 114
      ? { name: 'Subcutaneous Fat (SC — 45°)', tone: 'amber', advice: 'Fatty tissue beneath skin: ideal for Insulin and Heparin injections.' }
      : injectionTipY < 168
      ? { name: 'Deltoid Muscle Belly (IM — 90°)', tone: 'emerald', advice: 'Safe deep muscle zone! Ideal for vaccines and intramuscular antibiotics.' }
      : { name: 'Too Deep — Near Humerus Bone!', tone: 'rose', advice: 'Pull back slightly: hitting bone causes severe pain and needle damage.' };

  // --- Computed Clinical Feedback for Mode 2: BP Cuff ---
  const trueSys = 124;
  const trueDia = 78;
  const arteryOpenPct =
    cuffMmHg > trueSys
      ? 0
      : cuffMmHg >= trueDia
      ? Math.round(((trueSys - cuffMmHg) / (trueSys - trueDia)) * 70 + 15)
      : 100;
  const korotkoffActive = cuffMmHg <= trueSys && cuffMmHg >= trueDia;
  const bpPlainExplanation =
    cuffMmHg > trueSys
      ? 'Cuff pressure is higher than the heartbeat — the arm artery is squeezed flat, so the stethoscope is silent.'
      : korotkoffActive
      ? 'Tapping heartbeat sounds heard! Blood squeezes through in pulses. The first tap (124) is Systolic; when tapping disappears (78) is Diastolic.'
      : 'Cuff pressure is below 78 mmHg — blood flows smoothly and silently again. Blood pressure reads 124 / 78 mmHg.';

  // --- Computed Clinical Feedback for Mode 3: IV Vein Access ---
  const ivSuccess = tourniquetOn && ivAngle >= 12 && ivAngle <= 28 && ivInserted;
  const ivTooSteep = ivAngle > 28 && ivInserted;

  // --- Computed Clinical Feedback for Mode 4: Ankle / Calf-Raise Venous Pump ---
  const achillesShortenMm = Math.round((ankleDeg / 32) * 24);
  const heelRiseMm = Math.round((ankleDeg / 32) * 70);
  const calfSqueezePct = Math.round((ankleDeg / 32) * 100);
  const venousFlowDur = Math.max(0.75, 2.5 - (ankleDeg / 32) * 1.6);

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-100 overflow-hidden">
      {/* Header Bar */}
      <div className="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-900/75">
        <div className="flex items-center gap-2 min-w-0">
          <Hand className="w-4 h-4 text-teal-400 shrink-0" />
          <div className="min-w-0">
            <p className="text-xs font-semibold text-teal-300 truncate">
              Hands-On Practical Lab · Try Moving the Controls Below
            </p>
          </div>
        </div>

        {!hideModeSwitcher && (
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['im-injection', '1. Injection Depth'],
                ['bp-auscultation', '2. BP Cuff & Artery'],
                ['iv-cannulation', '3. IV Vein Flashback'],
                ['ankle-venous-pump', '4. Calf Pump & DVT'],
              ] as [PracticalSkillMode, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => handleSwitchMode(id)}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors whitespace-nowrap ${
                  mode === id
                    ? 'bg-teal-700 border-teal-500 text-white'
                    : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-teal-500'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Two-Column Interactive Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 items-center">
        {/* Left: Live Animated 3D Tissue / Anatomy Canvas */}
        <div className="lg:col-span-7 space-y-2.5">
          <Stage3DWrapper className="rounded-xl bg-slate-900 border border-slate-800 p-1.5">
            {/* =============== MODE 1: INJECTION DEPTH & TISSUE CUTAWAY =============== */}
            {mode === 'im-injection' && (
              <svg
                viewBox="0 0 420 220"
                className={`w-full h-auto ${compact ? 'max-h-[220px]' : 'max-h-[260px]'}`}
                role="img"
                aria-label="Interactive injection angle and tissue layer cutaway"
              >
                <defs>
                  <clipPath id="injDeepClip">
                    <rect x="0" y="0" width={tissueSweep * 4.2} height="220" />
                  </clipPath>
                  <clipPath id="injSkinClip">
                    <rect x={tissueSweep * 4.2} y="0" width={420 - tissueSweep * 4.2} height="220" />
                  </clipPath>
                </defs>

                {/* Surface intact skin on right of divider */}
                <g clipPath="url(#injSkinClip)">
                  <rect x="0" y="54" width="420" height="166" fill="#c79572" />
                  <text x="342" y="132" textAnchor="middle" fill="#451a03" fontSize="10" fontFamily="monospace" fontWeight="700">
                    INTACT SKIN SURFACE
                  </text>
                </g>

                {/* Deep anatomical cutaway on left of divider */}
                <g clipPath="url(#injDeepClip)">
                  {/* Epidermis & Dermis */}
                  <rect x="0" y="54" width="420" height="24" fill="#d6a582" />
                  {/* Subcutaneous Fat (Adipose Lobules) */}
                  <rect x="0" y="78" width="420" height="36" fill="#ca8a04" fillOpacity="0.82" />
                  {[24, 62, 102, 144, 190, 238, 286, 338].map((fx) => (
                    <ellipse key={fx} cx={fx} cy="96" rx="16" ry="9" fill="#eab308" fillOpacity="0.45" />
                  ))}
                  {/* Striated Deltoid Muscle Layer */}
                  <rect x="0" y="114" width="420" height="58" fill="#991b1b" />
                  {[126, 138, 150, 162].map((my) => (
                    <line key={my} x1="0" y1={my} x2="420" y2={my} stroke="#dc2626" strokeWidth="2.5" strokeOpacity="0.55" />
                  ))}
                  {/* Deep Bone (Humerus) */}
                  <rect x="0" y="172" width="420" height="48" fill="#e2e8f0" />
                  <rect x="0" y="186" width="420" height="18" fill="#cbd5e1" />

                  <text x="12" y="70" fill="#451a03" fontSize="8.5" fontFamily="monospace" fontWeight="700">
                    1. SKIN (DERMIS)
                  </text>
                  <text x="12" y="100" fill="#422006" fontSize="8.5" fontFamily="monospace" fontWeight="700">
                    2. SUBCUTANEOUS FAT (45° SC)
                  </text>
                  <text x="12" y="146" fill="#fecaca" fontSize="8.5" fontFamily="monospace" fontWeight="700">
                    3. DELTOID MUSCLE (90° IM)
                  </text>
                  <text x="12" y="200" fill="#334155" fontSize="8.5" fontFamily="monospace" fontWeight="700">
                    4. BONE (AVOID HITTING)
                  </text>
                </g>

                {/* Tissue Cutaway Curtain Line */}
                <line
                  x1={tissueSweep * 4.2}
                  y1="54"
                  x2={tissueSweep * 4.2}
                  y2="220"
                  stroke="#2dd4bf"
                  strokeWidth="2"
                  strokeDasharray="4 3"
                />

                {/* Animated Rotating Syringe & Advancing Needle */}
                {(() => {
                  const entryX = 210;
                  const entryY = 54;
                  const rad = (needleAngle * Math.PI) / 180;
                  const needleLen = needleDepth * 1.35;
                  const tipX = entryX + Math.cos(rad) * needleLen;
                  const tipY = entryY + Math.sin(rad) * needleLen;
                  const barrelStartX = entryX - Math.cos(rad) * 14;
                  const barrelStartY = entryY - Math.sin(rad) * 14;
                  const barrelEndX = entryX - Math.cos(rad) * 58;
                  const barrelEndY = entryY - Math.sin(rad) * 58;
                  return (
                    <g>
                      {/* Medicine dispersion cloud when delivered */}
                      {medicineDelivered && (
                        <motion.circle
                          cx={tipX}
                          cy={tipY}
                          r="18"
                          fill="#38bdf8"
                          fillOpacity="0.45"
                          stroke="#7dd3fc"
                          strokeWidth="1.5"
                          initial={{ scale: 0.2, opacity: 0.9 }}
                          animate={{ scale: [0.6, 1.35, 1.1], opacity: [0.85, 0.45, 0.35] }}
                          transition={{ duration: 1.4, repeat: Infinity }}
                          style={{ transformOrigin: `${tipX}px ${tipY}px` }}
                        />
                      )}
                      {/* Steel Needle */}
                      <line
                        x1={barrelStartX}
                        y1={barrelStartY}
                        x2={tipX}
                        y2={tipY}
                        stroke="#f8fafc"
                        strokeWidth="2.8"
                        strokeLinecap="round"
                      />
                      {/* Syringe Barrel */}
                      <line
                        x1={barrelStartX}
                        y1={barrelStartY}
                        x2={barrelEndX}
                        y2={barrelEndY}
                        stroke="#e2e8f0"
                        strokeWidth="13"
                        strokeLinecap="round"
                      />
                      <line
                        x1={barrelStartX}
                        y1={barrelStartY}
                        x2={medicineDelivered ? barrelStartX : barrelEndX}
                        y2={medicineDelivered ? barrelStartY : barrelEndY}
                        stroke="#38bdf8"
                        strokeWidth="8"
                        strokeLinecap="round"
                      />
                      {/* Tip Target Dot */}
                      <circle cx={tipX} cy={tipY} r="4.5" fill="#14b8a6" stroke="#ffffff" strokeWidth="1.4" />
                    </g>
                  );
                })()}
              </svg>
            )}

            {/* =============== MODE 2: BP CUFF & BRACHIAL ARTERY AUSCULTATION =============== */}
            {mode === 'bp-auscultation' && (
              <svg
                viewBox="0 0 420 220"
                className={`w-full h-auto ${compact ? 'max-h-[220px]' : 'max-h-[260px]'}`}
                role="img"
                aria-label="Interactive blood pressure cuff compressing brachial artery"
              >
                {/* Upper Arm Soft Tissue Silhouette */}
                <rect x="20" y="34" width="380" height="150" rx="28" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
                {/* Inflated Blood Pressure Cuff Wrapping Around Middle Arm */}
                <motion.rect
                  x="130"
                  y="22"
                  width="150"
                  height="174"
                  rx="12"
                  fill="#0f766e"
                  fillOpacity={0.25 + (cuffMmHg / 200) * 0.45}
                  stroke="#2dd4bf"
                  strokeWidth="2"
                  animate={{ scaleY: 1 - (cuffMmHg / 200) * 0.08 }}
                  style={{ transformOrigin: '205px 109px' }}
                />
                <text x="205" y="40" textAnchor="middle" fill="#99f6e4" fontSize="9.5" fontFamily="monospace" fontWeight="700">
                  BP CUFF PRESSURE: {cuffMmHg} mmHg
                </text>

                {/* Brachial Artery Squeezing Under Cuff */}
                {(() => {
                  const squeezePx = (1 - arteryOpenPct / 100) * 14;
                  return (
                    <g>
                      <path
                        d={`M 26 94 L 130 94 Q 205 ${94 + squeezePx} 280 94 L 394 94 L 394 126 L 280 126 Q 205 ${126 - squeezePx} 130 126 L 26 126 Z`}
                        fill="#b91c1c"
                        stroke="#fda4af"
                        strokeWidth="1.8"
                      />
                      {/* Flowing Blood Cells (Blocked if cuff > 124, Turbulent Pulse if 78..124, Smooth if < 78) */}
                      {arteryOpenPct > 0 &&
                        [0, 0.33, 0.66].map((d, i) => (
                          <motion.circle
                            key={`${korotkoffActive}-${i}`}
                            cy={110 + (korotkoffActive ? (i - 1) * 4 : 0)}
                            r={korotkoffActive ? 4.2 : 5}
                            fill={korotkoffActive ? '#fde047' : '#fda4af'}
                            animate={{ cx: [34, 386] }}
                            transition={{
                              duration: korotkoffActive ? 1.1 : 1.7,
                              repeat: Infinity,
                              delay: d * (korotkoffActive ? 1.1 : 1.7),
                              ease: 'linear',
                            }}
                          />
                        ))}
                    </g>
                  );
                })()}

                {/* Stethoscope Bell Placed Distal to Cuff at Antecubital Fossa */}
                <circle cx="322" cy="144" r="18" fill="#0f172a" stroke="#94a3b8" strokeWidth="3" />
                <circle cx="322" cy="144" r="10" fill="#334155" />
                {korotkoffActive && (
                  <>
                    <motion.circle
                      cx="322"
                      cy="144"
                      r="24"
                      fill="none"
                      stroke="#fde047"
                      strokeWidth="2.5"
                      animate={{ scale: [0.85, 1.45], opacity: [0.95, 0] }}
                      transition={{ duration: 0.85, repeat: Infinity }}
                      style={{ transformOrigin: '322px 144px' }}
                    />
                    <text x="322" y="182" textAnchor="middle" fill="#fde047" fontSize="9.5" fontFamily="monospace" fontWeight="700">
                      ♪ KOROTKOFF TAP!
                    </text>
                  </>
                )}
                {!korotkoffActive && (
                  <text x="322" y="182" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="monospace">
                    {cuffMmHg > trueSys ? 'SILENT (OCCLUDED)' : 'SILENT (SMOOTH FLOW)'}
                  </text>
                )}
              </svg>
            )}

            {/* =============== MODE 3: IV VEIN CANNULATION & FLASHBACK =============== */}
            {mode === 'iv-cannulation' && (
              <svg
                viewBox="0 0 420 220"
                className={`w-full h-auto ${compact ? 'max-h-[220px]' : 'max-h-[260px]'}`}
                role="img"
                aria-label="Interactive IV catheter insertion and flashback chamber"
              >
                {/* Forearm Skin & Subcutaneous Bed */}
                <rect x="0" y="72" width="420" height="22" fill="#d6a582" />
                <rect x="0" y="94" width="420" height="126" fill="#7c2d12" fillOpacity="0.6" />

                {/* Tourniquet Band Upstream */}
                <rect
                  x="338"
                  y="62"
                  width="32"
                  height="38"
                  rx="4"
                  fill={tourniquetOn ? '#0284c7' : '#334155'}
                  stroke="#7dd3fc"
                  strokeWidth="1.5"
                />
                <text x="354" y="54" textAnchor="middle" fill="#bae6fd" fontSize="8.5" fontFamily="monospace">
                  TOURNIQUET {tourniquetOn ? 'ON' : 'OFF'}
                </text>

                {/* Peripheral Vein Distending When Tourniquet Is Tightened */}
                <motion.rect
                  x="0"
                  y={tourniquetOn ? 114 : 122}
                  width="420"
                  height={tourniquetOn ? 32 : 16}
                  rx="8"
                  fill="#1d4ed8"
                  fillOpacity="0.82"
                  stroke="#93c5fd"
                  strokeWidth="2"
                  transition={{ duration: 0.3 }}
                />
                <text x="16" y="133" fill="#dbeafe" fontSize="9" fontFamily="monospace" fontWeight="700">
                  PERIPHERAL VEIN ({tourniquetOn ? 'FULL & PALPABLE' : 'FLAT — APPLY TOURNIQUET'})
                </text>

                {/* IV Catheter + Flashback Chamber */}
                {(() => {
                  const rad = (ivAngle * Math.PI) / 180;
                  const advance = ivInserted ? 92 : 28;
                  const tipX = 128 + Math.cos(rad) * advance;
                  const tipY = 72 + Math.sin(rad) * advance;
                  const hubX = tipX - Math.cos(rad) * 76;
                  const hubY = tipY - Math.sin(rad) * 76;
                  return (
                    <g>
                      <line
                        x1={hubX}
                        y1={hubY}
                        x2={tipX}
                        y2={tipY}
                        stroke="#e2e8f0"
                        strokeWidth="4.2"
                        strokeLinecap="round"
                      />
                      {/* Transparent Flashback Chamber Filling With Blood on Vein Entry */}
                      <motion.circle
                        cx={hubX}
                        cy={hubY}
                        r="11"
                        fill={ivSuccess ? '#dc2626' : '#334155'}
                        stroke="#f8fafc"
                        strokeWidth="2"
                        animate={ivSuccess ? { scale: [1, 1.15, 1] } : { scale: 1 }}
                        transition={{ duration: 0.9, repeat: Infinity }}
                        style={{ transformOrigin: `${hubX}px ${hubY}px` }}
                      />
                      <text
                        x={hubX}
                        y={hubY - 17}
                        textAnchor="middle"
                        fill={ivSuccess ? '#fca5a5' : '#cbd5e1'}
                        fontSize="8.5"
                        fontFamily="monospace"
                        fontWeight="700"
                      >
                        {ivSuccess ? 'BLOOD FLASHBACK!' : ivTooSteep ? 'PUNCTURED THROUGH VEIN' : 'FLASHBACK CHAMBER'}
                      </text>
                    </g>
                  );
                })()}
              </svg>
            )}

            {/* =============== MODE 4: ANKLE CALF-RAISE & DVT VENOUS PUMP =============== */}
            {mode === 'ankle-venous-pump' && (
              <svg
                viewBox="0 0 420 220"
                className={`w-full h-auto ${compact ? 'max-h-[220px]' : 'max-h-[260px]'}`}
                role="img"
                aria-label="Interactive calf muscle venous pump preventing DVT"
              >
                <defs>
                  <clipPath id="calfDeepClip">
                    <rect x="0" y="0" width={tissueSweep * 4.2} height="220" />
                  </clipPath>
                  <clipPath id="calfSkinClip">
                    <rect x={tissueSweep * 4.2} y="0" width={420 - tissueSweep * 4.2} height="220" />
                  </clipPath>
                </defs>

                {/* Surface Leg Skin Right of Tissue Curtain */}
                <g clipPath="url(#calfSkinClip)">
                  <path
                    d="M 145 16 L 235 16 C 245 72, 232 128, 218 168 L 160 168 C 148 124, 138 72, 145 16 Z"
                    fill="#c79572"
                    fillOpacity="0.85"
                  />
                  <text x="315" y="112" textAnchor="middle" fill="#fde68a" fontSize="9" fontFamily="monospace">
                    SURFACE SKIN LAYER
                  </text>
                </g>

                {/* Deep Tibia, Gastrocnemius Calf Belly, Achilles Tendon & Deep Vein Left of Curtain */}
                <g clipPath="url(#calfDeepClip)">
                  {/* Tibia Bone */}
                  <rect x="176" y="16" width="22" height="148" rx="6" fill="#e2e8f0" stroke="#94a3b8" />

                  {/* Contracting Gastrocnemius / Soleus Calf Muscle */}
                  <path
                    d={`M 176 26 C ${134 - calfSqueezePct * 0.14} 58, ${138 - calfSqueezePct * 0.1} 102, 168 124 L 176 124 Z`}
                    fill="#b91c1c"
                    stroke="#fca5a5"
                    strokeWidth="1.4"
                  />
                  {/* Achilles Tendon Pulling Heel Upward */}
                  <line
                    x1="168"
                    y1="124"
                    x2="156"
                    y2={176 - heelRiseMm * 0.28}
                    stroke="#f8fafc"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />

                  {/* Deep Tibial Vein Pushing Blood Upward Through One-Way Valves */}
                  <path d="M 206 172 L 206 18" stroke="#1d4ed8" strokeWidth="10" strokeLinecap="round" />
                  {[60, 108, 148].map((vy) => (
                    <path
                      key={vy}
                      d={`M 201 ${vy + 4} L 206 ${vy - 3} L 211 ${vy + 4}`}
                      fill="none"
                      stroke="#93c5fd"
                      strokeWidth="1.8"
                    />
                  ))}
                  {[0, 0.35, 0.7].map((d, i) => (
                    <motion.circle
                      key={`${ankleDeg}-${i}`}
                      cx="206"
                      r="3.8"
                      fill="#7dd3fc"
                      animate={{ cy: [170, 20] }}
                      transition={{ duration: venousFlowDur, repeat: Infinity, delay: d * venousFlowDur, ease: 'linear' }}
                    />
                  ))}

                  {/* Articulated Foot & Calcaneus Pivoting on Ball of Foot */}
                  <g transform={`rotate(${-ankleDeg} 248 188)`}>
                    <path
                      d="M 148 182 L 252 182 C 266 182, 272 194, 258 198 L 154 198 C 142 196, 140 184, 148 182 Z"
                      fill="#e2e8f0"
                      stroke="#94a3b8"
                      strokeWidth="1.5"
                    />
                  </g>

                  <text x="16" y="34" fill="#fca5a5" fontSize="8.5" fontFamily="monospace" fontWeight="700">
                    CALF MUSCLE PUMP ({calfSqueezePct}% SQUEEZE)
                  </text>
                  <text x="16" y="50" fill="#7dd3fc" fontSize="8.5" fontFamily="monospace">
                    VENOUS BLOOD RETURN ↑ (PREVENTS CLOTS)
                  </text>
                </g>

                {/* Tissue Cutaway Line */}
                <line
                  x1={tissueSweep * 4.2}
                  y1="0"
                  x2={tissueSweep * 4.2}
                  y2="220"
                  stroke="#2dd4bf"
                  strokeWidth="2"
                  strokeDasharray="4 3"
                />
              </svg>
            )}
          </Stage3DWrapper>

          {/* Shared Tissue Cutaway Slider when relevant */}
          {(mode === 'im-injection' || mode === 'ankle-venous-pump') && (
            <label className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs">
              <span className="text-slate-300 flex items-center gap-1.5 whitespace-nowrap">
                <Layers className="w-3.5 h-3.5 text-teal-400" />
                Slide Skin-to-Deep Tissue Cutaway
              </span>
              <input
                type="range"
                min={15}
                max={95}
                value={tissueSweep}
                onChange={(e) => setTissueSweep(Number(e.target.value))}
                className="w-40 sm:w-52 accent-teal-400"
              />
            </label>
          )}
        </div>

        {/* Right: Simple Plain-English Hands-On Controls & Live Guidance */}
        <div className="lg:col-span-5 space-y-3 text-xs">
          {mode === 'im-injection' && (
            <>
              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                <label className="block space-y-1">
                  <div className="flex justify-between font-mono">
                    <span className="text-slate-300">Step 1: Tilt Needle Angle</span>
                    <span className="text-teal-300 font-bold tabular-nums">{needleAngle}°</span>
                  </div>
                  <input
                    type="range"
                    min={15}
                    max={90}
                    step={5}
                    value={needleAngle}
                    onChange={(e) => {
                      setNeedleAngle(Number(e.target.value));
                      setMedicineDelivered(false);
                    }}
                    className="w-full accent-teal-500"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                    <span>15° Skin</span>
                    <span>45° Fat (Insulin)</span>
                    <span>90° Muscle (IM)</span>
                  </div>
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between font-mono">
                    <span className="text-slate-300">Step 2: Advance Needle Depth</span>
                    <span className="text-sky-300 font-bold tabular-nums">{needleDepth}%</span>
                  </div>
                  <input
                    type="range"
                    min={20}
                    max={100}
                    value={needleDepth}
                    onChange={(e) => {
                      setNeedleDepth(Number(e.target.value));
                      setMedicineDelivered(false);
                    }}
                    className="w-full accent-sky-400"
                  />
                </label>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setMedicineDelivered(true)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-teal-700 hover:bg-teal-600 text-white font-semibold transition-colors"
                  >
                    <Syringe className="w-3.5 h-3.5" />
                    Step 3: Press Plunger
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setNeedleAngle(90);
                      setNeedleDepth(72);
                      setMedicineDelivered(false);
                    }}
                    className="px-3 py-2 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800"
                    aria-label="Reset injection"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                <p className="font-semibold text-teal-300 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  Needle Tip Location: {injectionLayer.name}
                </p>
                <p className="text-slate-300 leading-relaxed">{injectionLayer.advice}</p>
              </div>
            </>
          )}

          {mode === 'bp-auscultation' && (
            <>
              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                <label className="block space-y-1.5">
                  <div className="flex justify-between font-mono">
                    <span className="text-slate-300">Inflate / Slowly Deflate BP Cuff</span>
                    <span className="text-teal-300 font-bold tabular-nums">{cuffMmHg} mmHg</span>
                  </div>
                  <input
                    type="range"
                    min={40}
                    max={170}
                    step={2}
                    value={cuffMmHg}
                    onChange={(e) => setCuffMmHg(Number(e.target.value))}
                    className="w-full accent-teal-500"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                    <span>40 (Open)</span>
                    <span>78 (Diastolic)</span>
                    <span>124 (Systolic)</span>
                    <span>170 (Closed)</span>
                  </div>
                </label>

                <div className="flex gap-1.5">
                  {[
                    { label: 'Inflate 150', val: 150 },
                    { label: 'First Tap (124)', val: 122 },
                    { label: 'Last Tap (78)', val: 78 },
                    { label: 'Release (50)', val: 50 },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setCuffMmHg(preset.val)}
                      className="flex-1 py-1.5 px-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-slate-200 transition-colors"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                <p className={`font-semibold flex items-center gap-1.5 ${korotkoffActive ? 'text-amber-300' : 'text-teal-300'}`}>
                  <Activity className="w-3.5 h-3.5 shrink-0" />
                  What You Hear in Plain English
                </p>
                <p className="text-slate-300 leading-relaxed">{bpPlainExplanation}</p>
              </div>
            </>
          )}

          {mode === 'iv-cannulation' && (
            <>
              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-200 font-semibold">Step 1: Tourniquet Band</span>
                  <button
                    type="button"
                    onClick={() => setTourniquetOn((v) => !v)}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold ${
                      tourniquetOn ? 'bg-sky-600 text-white' : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {tourniquetOn ? 'Tourniquet Tight (Vein Full)' : 'Apply Tourniquet'}
                  </button>
                </div>

                <label className="block space-y-1">
                  <div className="flex justify-between font-mono">
                    <span className="text-slate-300">Step 2: Entry Angle (Aim 15°–25°)</span>
                    <span className="text-teal-300 font-bold tabular-nums">{ivAngle}°</span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={45}
                    value={ivAngle}
                    onChange={(e) => {
                      setIvAngle(Number(e.target.value));
                      setIvInserted(false);
                    }}
                    className="w-full accent-teal-500"
                  />
                </label>

                <button
                  type="button"
                  onClick={() => setIvInserted((v) => !v)}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-teal-700 hover:bg-teal-600 text-white font-semibold transition-colors"
                >
                  <Droplets className="w-3.5 h-3.5" />
                  {ivInserted ? 'Withdraw & Try Again' : 'Step 3: Advance IV Needle into Vein'}
                </button>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                <p className={`font-semibold ${ivSuccess ? 'text-emerald-400' : ivTooSteep ? 'text-rose-400' : 'text-sky-300'}`}>
                  {ivSuccess
                    ? 'Great! Blood Flashback Confirmed Inside Vein'
                    : ivTooSteep
                    ? 'Angle Too Steep — Needle Went Through the Back Wall'
                    : 'Plain-English Guide'}
                </p>
                <p className="text-slate-300 leading-relaxed">
                  {ivSuccess
                    ? 'Lower the catheter almost flat, advance the soft plastic cannula, release the tourniquet, and press the vein tip while removing the steel needle.'
                    : 'Tighten the tourniquet so the vein plumps up, hold the needle shallow at 15°–25° bevel-up, then advance until you see crimson blood flashback.'}
                </p>
              </div>
            </>
          )}

          {mode === 'ankle-venous-pump' && (
            <>
              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                <label className="block space-y-1.5">
                  <div className="flex justify-between font-mono">
                    <span className="text-slate-300">Drag Ankle Point / Calf Raise</span>
                    <span className="text-teal-300 font-bold tabular-nums">{ankleDeg}°</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={32}
                    value={ankleDeg}
                    onChange={(e) => setAnkleDeg(Number(e.target.value))}
                    className="w-full accent-teal-500"
                  />
                </label>

                <div className="grid grid-cols-2 gap-2 font-mono">
                  <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                    <p className="text-[10px] text-slate-400">HEEL RISE</p>
                    <p className="text-sm font-bold text-teal-300 tabular-nums">{heelRiseMm} mm</p>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                    <p className="text-[10px] text-slate-400">TENDON SHORTENS</p>
                    <p className="text-sm font-bold text-rose-300 tabular-nums">{achillesShortenMm} mm</p>
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                <p className="font-semibold text-teal-300">Why Nurses Teach Post-Op Ankle Pumps</p>
                <p className="text-slate-300 leading-relaxed">
                  Pointing the toes contracts the calf muscles like a second heart—squeezing deep leg veins through one-way valves to push blood back up and stop dangerous DVT clots from forming in bedridden patients.
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
