import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Bone, Dumbbell, Eye, HeartPulse, Layers, Pause, Play } from 'lucide-react';
import { ANATOMY_SYSTEMS } from '../../data/anatomySystems';
import { InteractiveAnatomyBiomechanics } from '../animations/InteractiveAnatomyBiomechanics';
import { Stage3DWrapper } from '../animations/Stage3DWrapper';

type AnatomyLayerId = 'all' | 'skin' | 'muscle' | 'skeletal';

interface RegionTissueDetail {
  skin: {
    structures: string;
    depthMm: string;
    clinicalCue: string;
  };
  muscle: {
    structures: string;
    depthMm: string;
    clinicalCue: string;
  };
  skeletal: {
    structures: string;
    depthMm: string;
    clinicalCue: string;
  };
}

function getRegionTissueLayers(region: string, organName: string): RegionTissueDetail {
  const r = `${region} ${organName}`.toLowerCase();

  if (r.includes('head') || r.includes('brain') || r.includes('crani') || r.includes('neck') || r.includes('thyroid')) {
    return {
      skin: {
        structures: 'Scalp / Cervical epidermis, rich superficial capillary plexus, external jugular landmark',
        depthMm: '1.5 – 3.5 mm',
        clinicalCue: 'Inspect facial symmetry, jugular venous distension (JVD at 30–45°), and central cyanosis on lips/oral mucosa.',
      },
      muscle: {
        structures: 'Sternocleidomastoid (SCM), scalenes, strap muscles, temporalis & epicranial aponeurosis',
        depthMm: '4 – 14 mm',
        clinicalCue: 'Watch for SCM accessory muscle recruitment in respiratory distress and palpate carotid pulse medial to SCM.',
      },
      skeletal: {
        structures: 'Cranium (frontal/parietal/occipital vault), cervical vertebrae (C1–C7), hyoid & tracheal cartilage',
        depthMm: '15 – 42 mm',
        clinicalCue: 'Maintain neutral cervical spine immobilization in suspected head/neck trauma and assess midline tracheal position.',
      },
    };
  }

  if (r.includes('thorax') || r.includes('chest') || r.includes('heart') || r.includes('lung') || r.includes('mediastin') || r.includes('cardio')) {
    return {
      skin: {
        structures: 'Thoracic epidermis, subcutaneous adipose layer, mammary landmarks, 5th ICS MCL surface point',
        depthMm: '3 – 12 mm',
        clinicalCue: 'Check skin warmth, diaphoresis (acute coronary cue), ECG lead placement points, and surgical sternotomy dressing.',
      },
      muscle: {
        structures: 'Pectoralis major/minor, external & internal intercostals, serratus anterior, thoracic diaphragm',
        depthMm: '12 – 28 mm',
        clinicalCue: 'Observe intercostal retractions during acute bronchospasm and teach diaphragmatic breathing post-operatively.',
      },
      skeletal: {
        structures: 'Manubrium & sternal body, 12 pairs of ribs, costal cartilages, thoracic vertebrae (T1–T12)',
        depthMm: '28 – 55 mm',
        clinicalCue: 'Landmark lower half of sternum for CPR compressions (5–6 cm depth) and 2nd/5th intercostal spaces for auscultation.',
      },
    };
  }

  if (r.includes('abdom') || r.includes('pelv') || r.includes('kidney') || r.includes('renal') || r.includes('liver') || r.includes('stomach') || r.includes('bladder')) {
    return {
      skin: {
        structures: 'Abdominal dermis, periumbilical subcutaneous fat (preferred insulin SC zone), linea alba',
        depthMm: '5 – 22 mm',
        clinicalCue: 'Rotate subcutaneous insulin/heparin sites ≥ 5 cm from umbilicus; inspect for striae, distension, or bruising.',
      },
      muscle: {
        structures: 'Rectus abdominis, external/internal obliques, transversus abdominis, pelvic floor sling',
        depthMm: '16 – 34 mm',
        clinicalCue: 'Palpate gently across 4 quadrants for involuntary guarding or board-like rigidity (peritonitis warning sign).',
      },
      skeletal: {
        structures: 'Lumbar vertebrae (L1–L5), iliac crest, sacrum, pubic symphysis & lower floating ribs (11–12)',
        depthMm: '40 – 95 mm',
        clinicalCue: 'Locate anterior superior iliac spine & greater trochanter for safe ventrogluteal IM injection site.',
      },
    };
  }

  return {
    skin: {
      structures: 'Peripheral epidermis, superficial venous network (cephalic/basilic/dorsal veins), capillary nailbeds',
      depthMm: '1.5 – 6 mm',
      clinicalCue: 'Assess capillary refill (< 2 sec), peripheral edema pitting grade, and IV cannula site for phlebitis/infiltration.',
    },
    muscle: {
      structures: 'Deltoid, biceps/triceps brachii, vastus lateralis, quadriceps & gastrocnemius fascia compartments',
      depthMm: '10 – 32 mm',
      clinicalCue: 'Use deltoid (2–3 fingerbreadths below acromion) or vastus lateralis (middle third lateral thigh) for safe IM dosing.',
    },
    skeletal: {
      structures: 'Humerus, radius/ulna, femur, tibia/fibula, articular cartilage & synovial joint capsules',
      depthMm: '24 – 55 mm',
      clinicalCue: 'Perform 6P neurovascular checks (Pain, Pallor, Pulselessness, Paresthesia, Paralysis, Poikilothermia) after fractures.',
    },
  };
}

export const AnatomyExplorerView: React.FC = () => {
  const [studioMode, setStudioMode] = useState<'atlas' | 'dissection'>('dissection');
  const [selectedSystemId, setSelectedSystemId] = useState<string>(ANATOMY_SYSTEMS[0].id);
  const activeSystem =
    ANATOMY_SYSTEMS.find((s) => s.id === selectedSystemId) || ANATOMY_SYSTEMS[0];

  const [selectedOrganId, setSelectedOrganId] = useState<string>(activeSystem.organs[0].id);
  const [hoveredOrganId, setHoveredOrganId] = useState<string | null>(null);
  const [activeLayer, setActiveLayer] = useState<AnatomyLayerId>('all');
  const [animatePhysiology, setAnimatePhysiology] = useState(true);

  const activeOrgan =
    activeSystem.organs.find((o) => o.id === selectedOrganId) || activeSystem.organs[0];
  const hoveredOrgan =
    hoveredOrganId ? activeSystem.organs.find((o) => o.id === hoveredOrganId) || null : null;

  const regionLayers = getRegionTissueLayers(activeOrgan.region, activeOrgan.name);

  const handleSelectSystem = (sysId: string) => {
    setSelectedSystemId(sysId);
    setHoveredOrganId(null);
    const nextSys = ANATOMY_SYSTEMS.find((s) => s.id === sysId);
    if (nextSys && nextSys.organs[0]) {
      setSelectedOrganId(nextSys.organs[0].id);
    }
  };

  const handleClickOrgan = (organId: string) => {
    setSelectedOrganId(organId);
    // Automatically highlight tissue layers when inspecting a structure
    if (activeLayer === 'all') {
      setActiveLayer('all');
    }
  };

  /**
   * Distinct, anatomically organic live motion layer for ALL 8 human organ systems.
   */
  const renderAnimatedSystemLayer = () => {
    const sys = activeSystem.id;

    if (sys === 'cardiovascular') {
      return (
        <g pointerEvents="none">
          <path
            d="M 52 33 C 47 26, 42 29, 44 37 L 44 58 L 41 86 M 52 33 C 58 29, 60 44, 57 58 L 59 86 M 48 28 L 49 16 M 44 32 L 31 46 M 56 32 L 69 46"
            fill="none"
            stroke="#f43f5e"
            strokeWidth="1.25"
            strokeOpacity="0.72"
            strokeLinecap="round"
          />
          <path
            d="M 48 34 L 47 58 L 43 86 M 54 34 L 55 58 L 57 86"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="0.95"
            strokeOpacity="0.55"
          />
          <motion.path
            d="M 51 30 C 48 29, 46 32, 47 35 C 48 38, 52 40, 54 41 C 56 39, 57 35, 56 32 C 55 30, 53 29, 51 30 Z"
            fill="#e11d48"
            stroke="#fda4af"
            strokeWidth="0.6"
            animate={animatePhysiology ? { scale: [1, 1.18, 0.96, 1] } : { scale: 1 }}
            transition={{ duration: 0.85, times: [0, 0.16, 0.34, 1], repeat: Infinity }}
            style={{ transformOrigin: '51px 35px' }}
          />
          {animatePhysiology &&
            [0, 0.33, 0.66].map((d) => (
              <circle key={d} r="1.15" fill="#fda4af">
                <animateMotion
                  dur="2.3s"
                  begin={`${-d * 2.3}s`}
                  repeatCount="indefinite"
                  path="M 52 33 C 47 26, 42 29, 44 37 L 44 58 L 41 86"
                />
              </circle>
            ))}
        </g>
      );
    }

    if (sys === 'respiratory') {
      return (
        <g pointerEvents="none">
          <line x1="50" y1="19" x2="50" y2="30" stroke="#94a3b8" strokeWidth="2.1" strokeLinecap="round" />
          <motion.g
            animate={animatePhysiology ? { scale: [0.95, 1.07, 0.95] } : { scale: 1 }}
            transition={{ duration: 3.8, times: [0, 0.4, 1], repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '50px 34px' }}
          >
            <path
              d="M 48 28 C 41 28, 37 34, 38 43 C 41 45, 46 44, 48 41 Z"
              fill="#0ea5e9"
              fillOpacity="0.38"
              stroke="#7dd3fc"
              strokeWidth="0.7"
            />
            <path
              d="M 52 28 C 59 28, 63 34, 62 43 C 59 45, 54 44, 52 41 Z"
              fill="#0ea5e9"
              fillOpacity="0.38"
              stroke="#7dd3fc"
              strokeWidth="0.7"
            />
            <path
              d="M 50 29 L 44 35 M 44 35 L 41 40 M 50 29 L 56 35 M 56 35 L 59 40"
              stroke="#bae6fd"
              strokeWidth="0.8"
            />
          </motion.g>
          <motion.path
            d="M 38 45 Q 50 41 62 45"
            fill="none"
            stroke="#fb7185"
            strokeWidth="1.4"
            strokeLinecap="round"
            animate={animatePhysiology ? { y: [0, 2.2, 0] } : { y: 0 }}
            transition={{ duration: 3.8, times: [0, 0.4, 1], repeat: Infinity, ease: 'easeInOut' }}
          />
        </g>
      );
    }

    if (sys === 'nervous') {
      return (
        <g pointerEvents="none">
          <ellipse cx="50" cy="10.5" rx="5.5" ry="4.4" fill="#7c3aed" fillOpacity="0.55" stroke="#c4b5fd" strokeWidth="0.6" />
          <path
            d="M 50 15 L 50 56 M 50 26 L 31 44 M 50 26 L 69 44 M 50 53 L 43 85 M 50 53 L 57 85"
            fill="none"
            stroke="#a855f7"
            strokeWidth="1.05"
            strokeOpacity="0.7"
            strokeLinecap="round"
          />
          {animatePhysiology &&
            [
              'M 50 13 L 50 55',
              'M 50 26 L 31 44',
              'M 50 26 L 69 44',
              'M 50 53 L 43 85',
            ].map((p, i) => (
              <circle key={i} r="1.2" fill="#e9d5ff">
                <animateMotion dur="1.7s" begin={`${i * 0.35}s`} repeatCount="indefinite" path={p} />
              </circle>
            ))}
        </g>
      );
    }

    if (sys === 'digestive') {
      return (
        <g pointerEvents="none">
          <path d="M 50 20 L 50 38" stroke="#f59e0b" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M 41 40 Q 47 37 52 41 L 47 45 Z" fill="#9a3412" fillOpacity="0.75" />
          <motion.path
            d="M 51 39 C 58 38, 60 46, 53 48 C 48 49, 49 43, 51 39 Z"
            fill="#ea580c"
            fillOpacity="0.65"
            animate={animatePhysiology ? { scale: [1, 1.08, 0.96, 1] } : { scale: 1 }}
            transition={{ duration: 2.8, repeat: Infinity }}
            style={{ transformOrigin: '54px 44px' }}
          />
          <path
            d="M 43 49 L 57 49 L 57 56 L 44 56 L 44 52 L 54 52"
            fill="none"
            stroke="#fb923c"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {animatePhysiology && (
            <circle r="1.2" fill="#fde047">
              <animateMotion
                dur="3.4s"
                repeatCount="indefinite"
                path="M 50 20 L 50 40 L 55 46 L 43 49 L 57 49 L 57 56 L 44 56"
              />
            </circle>
          )}
        </g>
      );
    }

    if (sys === 'urinary') {
      return (
        <g pointerEvents="none">
          <ellipse cx="43.5" cy="45" rx="2.6" ry="4" fill="#b45309" stroke="#fcd34d" strokeWidth="0.6" />
          <ellipse cx="56.5" cy="45" rx="2.6" ry="4" fill="#b45309" stroke="#fcd34d" strokeWidth="0.6" />
          <path d="M 44 49 L 48 58 M 56 49 L 52 58" stroke="#38bdf8" strokeWidth="0.9" />
          <motion.ellipse
            cx="50"
            cy="59.5"
            rx="3.8"
            ry="2.8"
            fill="#0284c7"
            fillOpacity="0.65"
            animate={animatePhysiology ? { scale: [0.9, 1.15, 0.9] } : { scale: 1 }}
            transition={{ duration: 3.2, repeat: Infinity }}
            style={{ transformOrigin: '50px 59.5px' }}
          />
        </g>
      );
    }

    if (sys === 'endocrine') {
      return (
        <g pointerEvents="none">
          {[
            { cx: 50, cy: 11.5, r: 2.2, color: '#c084fc' },
            { cx: 50, cy: 21.5, r: 3.1, color: '#2dd4bf' },
            { cx: 44, cy: 42.5, r: 2.1, color: '#fbbf24' },
            { cx: 56, cy: 42.5, r: 2.1, color: '#fbbf24' },
            { cx: 52, cy: 46, r: 2.6, color: '#38bdf8' },
          ].map((gland, i) => (
            <motion.circle
              key={i}
              cx={gland.cx}
              cy={gland.cy}
              r={gland.r}
              fill={gland.color}
              fillOpacity="0.72"
              animate={animatePhysiology ? { scale: [1, 1.45, 1], opacity: [0.5, 1, 0.5] } : { scale: 1 }}
              transition={{ duration: 2.2, repeat: Infinity, delay: i * 0.3 }}
              style={{ transformOrigin: `${gland.cx}px ${gland.cy}px` }}
            />
          ))}
        </g>
      );
    }

    return null;
  };

  const showSkinLayer = activeLayer === 'skin' || activeLayer === 'all';
  const showMuscleLayer = activeLayer === 'muscle' || activeLayer === 'all' || activeSystem.id === 'muscular';
  const showSkeletalLayer = activeLayer === 'skeletal' || activeLayer === 'all' || activeSystem.id === 'skeletal';

  const layerCards: {
    id: Exclude<AnatomyLayerId, 'all'>;
    label: string;
    icon: React.ReactNode;
    accentClass: string;
    data: { structures: string; depthMm: string; clinicalCue: string };
  }[] = [
    {
      id: 'skin',
      label: 'Skin & Superficial Fascia',
      icon: <Eye className="w-4 h-4 text-amber-600 dark:text-amber-400" />,
      accentClass: 'border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30',
      data: regionLayers.skin,
    },
    {
      id: 'muscle',
      label: 'Skeletal Muscle & Deep Fascia',
      icon: <Dumbbell className="w-4 h-4 text-rose-600 dark:text-rose-400" />,
      accentClass: 'border-rose-300 dark:border-rose-800 bg-rose-50/70 dark:bg-rose-950/30',
      data: regionLayers.muscle,
    },
    {
      id: 'skeletal',
      label: 'Skeletal Framework & Bone',
      icon: <Bone className="w-4 h-4 text-sky-600 dark:text-sky-400" />,
      accentClass: 'border-sky-300 dark:border-sky-800 bg-sky-50/70 dark:bg-sky-950/30',
      data: regionLayers.skeletal,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400">
            Interactive Animated Anatomical Atlas
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 mt-1">
            Human Anatomy &amp; Multi-Layer Dissection Explorer
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Hover and click any anatomical structure to peel between skin, muscle, and skeletal layers or scrub live joint biomechanics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setStudioMode('atlas')}
              className={`px-3 py-1.5 rounded-md transition-colors whitespace-nowrap ${
                studioMode === 'atlas'
                  ? 'bg-teal-700 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              8-System Layered Atlas
            </button>
            <button
              type="button"
              onClick={() => setStudioMode('dissection')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-colors whitespace-nowrap ${
                studioMode === 'dissection'
                  ? 'bg-teal-700 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              Joint &amp; Tissue Dissection
            </button>
          </div>

          {studioMode === 'atlas' && (
            <button
              type="button"
              onClick={() => setAnimatePhysiology((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 whitespace-nowrap"
            >
              {animatePhysiology ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {animatePhysiology ? 'Pause Motion' : 'Play Motion'}
            </button>
          )}
        </div>
      </div>

      {studioMode === 'dissection' ? (
        <InteractiveAnatomyBiomechanics initialSpecimen="elbow-biceps" />
      ) : (
        <>
          {/* 8 Organ System Tabs */}
          <div className="flex flex-wrap gap-2">
            {ANATOMY_SYSTEMS.map((sys) => (
              <motion.button
                key={sys.id}
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleSelectSystem(sys.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
                  activeSystem.id === sys.id
                    ? 'bg-teal-700 border-teal-700 text-white'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-teal-500'
                }`}
              >
                {sys.name}
              </motion.button>
            ))}
          </div>

          {/* Two-Zone Interactive Explorer */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Interactive Multi-Layer Animated Body Atlas */}
            <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
              {/* Tissue Layer Peel Controls (Skin / Muscle / Skeletal) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    Anatomical Layer Peel
                  </span>
                  <span className="font-mono text-[11px] text-teal-700 dark:text-teal-400">
                    Hover &amp; click landmarks
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-[11px] font-semibold">
                  {(
                    [
                      ['all', 'All Layers'],
                      ['skin', 'Skin'],
                      ['muscle', 'Muscle'],
                      ['skeletal', 'Skeletal'],
                    ] as [AnatomyLayerId, string][]
                  ).map(([layerId, label]) => (
                    <button
                      key={layerId}
                      type="button"
                      onClick={() => setActiveLayer(layerId)}
                      className={`py-1.5 px-2 rounded-md transition-colors whitespace-nowrap ${
                        activeLayer === layerId
                          ? 'bg-teal-700 text-white'
                          : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Hover Preview Banner */}
              <div className="relative">
                <AnimatePresence>
                  {hoveredOrgan && (
                    <motion.div
                      key={hoveredOrgan.id}
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.14 }}
                      className="mb-2 px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-800 text-slate-100 text-xs flex items-center justify-between"
                    >
                      <span className="font-semibold truncate">{hoveredOrgan.name}</span>
                      <span className="font-mono text-[10px] text-teal-300 shrink-0 ml-2">
                        Click to inspect layers
                      </span>
                    </motion.div>
                  )}
                </AnimatePresence>

                <Stage3DWrapper className="rounded-xl">
                <svg
                  viewBox="0 0 100 100"
                  className="w-full max-w-[330px] mx-auto h-auto rounded-xl bg-slate-950 border border-slate-800 p-2 select-none"
                  role="img"
                  aria-label={`${activeSystem.name} multi-layer 3D anatomical diagram`}
                >
                  <defs>
                    <filter id="atlas3DShadow" x="-15%" y="-15%" width="130%" height="130%">
                      <feDropShadow dx="0" dy="1.2" stdDeviation="1.1" floodColor="#000000" floodOpacity="0.65" />
                    </filter>
                    <radialGradient id="atlasBodyBase" cx="44%" cy="32%" r="68%">
                      <stop offset="0%" stopColor="#334155" />
                      <stop offset="55%" stopColor="#1e293b" />
                      <stop offset="100%" stopColor="#090d16" />
                    </radialGradient>
                    <radialGradient id="skinTintGrad" cx="42%" cy="28%" r="70%">
                      <stop offset="0%" stopColor="#f1c5a4" stopOpacity="0.82" />
                      <stop offset="55%" stopColor="#c98e6b" stopOpacity="0.72" />
                      <stop offset="100%" stopColor="#7c4a30" stopOpacity="0.68" />
                    </radialGradient>
                    <linearGradient id="muscle3DGrad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#ef4444" />
                      <stop offset="48%" stopColor="#b91c1c" />
                      <stop offset="100%" stopColor="#450a0a" />
                    </linearGradient>
                    <linearGradient id="bone3DGrad" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#cbd5e1" />
                      <stop offset="45%" stopColor="#f8fafc" />
                      <stop offset="100%" stopColor="#94a3b8" />
                    </linearGradient>
                  </defs>

                  {/* Sculpted 3D Human Body Silhouette */}
                  <path
                    d="M 50 4.2 C 54.6 4.2, 57.2 7.8, 56.6 12.6 C 56.1 15.8, 54.2 17.6, 53.6 19.3 L 53.6 22.3 C 60.2 23.6, 66.8 26.2, 69.2 32.2 L 75.2 54.5 C 75.5 55.8, 74.2 56.8, 73 56.6 L 70.2 56.2 L 65.8 38.2 C 64.8 44.5, 64.2 51.5, 63.6 58.2 L 61.6 92.2 L 55.4 92.2 L 52.8 66.5 C 51.8 62.5, 51.2 61.8, 50 61.8 C 48.8 61.8, 48.2 62.5, 47.2 66.5 L 44.6 92.2 L 38.4 92.2 L 36.4 58.2 C 35.8 51.5, 35.2 44.5, 34.2 38.2 L 29.8 56.2 L 27 56.6 C 25.8 56.8, 24.5 55.8, 24.8 54.5 L 30.8 32.2 C 33.2 26.2, 39.8 23.6, 46.4 22.3 L 46.4 19.3 C 45.8 17.6, 43.9 15.8, 43.4 12.6 C 42.8 7.8, 45.4 4.2, 50 4.2 Z"
                    fill="url(#atlasBodyBase)"
                    stroke="#64748b"
                    strokeOpacity="0.65"
                    strokeWidth="0.6"
                    filter="url(#atlas3DShadow)"
                  />

                  {/* LAYER 1: 3D Skin & Superficial Fascia Overlay */}
                  <motion.path
                    d="M 50 4.2 C 54.6 4.2, 57.2 7.8, 56.6 12.6 C 56.1 15.8, 54.2 17.6, 53.6 19.3 L 53.6 22.3 C 60.2 23.6, 66.8 26.2, 69.2 32.2 L 75.2 54.5 C 75.5 55.8, 74.2 56.8, 73 56.6 L 70.2 56.2 L 65.8 38.2 C 64.8 44.5, 64.2 51.5, 63.6 58.2 L 61.6 92.2 L 55.4 92.2 L 52.8 66.5 C 51.8 62.5, 51.2 61.8, 50 61.8 C 48.8 61.8, 48.2 62.5, 47.2 66.5 L 44.6 92.2 L 38.4 92.2 L 36.4 58.2 C 35.8 51.5, 35.2 44.5, 34.2 38.2 L 29.8 56.2 L 27 56.6 C 25.8 56.8, 24.5 55.8, 24.8 54.5 L 30.8 32.2 C 33.2 26.2, 39.8 23.6, 46.4 22.3 L 46.4 19.3 C 45.8 17.6, 43.9 15.8, 43.4 12.6 C 42.8 7.8, 45.4 4.2, 50 4.2 Z"
                    fill="url(#skinTintGrad)"
                    stroke="#fde68a"
                    strokeOpacity="0.45"
                    strokeWidth="0.45"
                    pointerEvents="none"
                    initial={false}
                    animate={{
                      opacity: activeLayer === 'skin' ? 0.9 : showSkinLayer ? 0.24 : 0,
                    }}
                    transition={{ duration: 0.35, ease: 'easeOut' }}
                  />

                  {/* LAYER 2: Sculpted 3D Skeletal Muscle Groups & Striations */}
                  <motion.g
                    pointerEvents="none"
                    filter="url(#atlas3DShadow)"
                    initial={false}
                    animate={{
                      opacity: activeLayer === 'muscle' ? 0.96 : showMuscleLayer ? 0.45 : 0,
                      scale: activeLayer === 'muscle' ? 1.012 : 1,
                    }}
                    transition={{ duration: 0.35, ease: 'easeOut' }}
                    style={{ transformOrigin: '50px 50px' }}
                  >
                    {/* Left & Right Pectoralis Major */}
                    <path d="M 49.5 25.5 C 45 25.2, 40 26.5, 37.5 30 C 39.5 34.2, 45.5 34.5, 49.5 33 Z" fill="url(#muscle3DGrad)" stroke="#fca5a5" strokeOpacity="0.35" strokeWidth="0.3" />
                    <path d="M 50.5 25.5 C 55 25.2, 60 26.5, 62.5 30 C 60.5 34.2, 54.5 34.5, 50.5 33 Z" fill="url(#muscle3DGrad)" stroke="#fca5a5" strokeOpacity="0.35" strokeWidth="0.3" />
                    {/* Deltoids & Biceps */}
                    <path d="M 36.8 25.8 C 32.5 26.5, 30.8 30.5, 32.2 35.5 C 34.2 36, 36.5 33.5, 36.8 25.8 Z" fill="url(#muscle3DGrad)" />
                    <path d="M 63.2 25.8 C 67.5 26.5, 69.2 30.5, 67.8 35.5 C 65.8 36, 63.5 33.5, 63.2 25.8 Z" fill="url(#muscle3DGrad)" />
                    <path d="M 32.2 36.2 C 30.5 40.5, 29.5 44.5, 28.5 48.5 C 30.8 48.8, 32.5 44.2, 33.5 38.2 Z" fill="url(#muscle3DGrad)" />
                    <path d="M 67.8 36.2 C 69.5 40.5, 70.5 44.5, 71.5 48.5 C 69.2 48.8, 67.5 44.2, 66.5 38.2 Z" fill="url(#muscle3DGrad)" />
                    {/* Rectus Abdominis + Obliques */}
                    <path d="M 45.5 35.2 L 54.5 35.2 L 53.8 53.5 L 46.2 53.5 Z" fill="url(#muscle3DGrad)" stroke="#fca5a5" strokeOpacity="0.3" strokeWidth="0.3" />
                    <line x1="50" y1="35.5" x2="50" y2="53" stroke="#fecaca" strokeOpacity="0.45" strokeWidth="0.35" />
                    {[39.5, 44, 48.5].map((ay) => (
                      <line key={ay} x1="46" y1={ay} x2="54" y2={ay} stroke="#fecaca" strokeOpacity="0.4" strokeWidth="0.3" />
                    ))}
                    {/* Quadriceps (Rectus Femoris / Vastus Lateralis) */}
                    <path d="M 39.2 57.5 C 37.8 64.5, 38.5 72.5, 41.2 77.5 C 44.2 77.5, 46.5 70.5, 46.2 59.5 Z" fill="url(#muscle3DGrad)" stroke="#fca5a5" strokeOpacity="0.3" strokeWidth="0.3" />
                    <path d="M 60.8 57.5 C 62.2 64.5, 61.5 72.5, 58.8 77.5 C 55.8 77.5, 53.5 70.5, 53.8 59.5 Z" fill="url(#muscle3DGrad)" stroke="#fca5a5" strokeOpacity="0.3" strokeWidth="0.3" />
                    {/* Gastrocnemius / Tibialis */}
                    <path d="M 40 79.5 C 38.8 83.5, 39.2 87.5, 40.8 90.5 L 43.2 90.5 C 44.2 86.5, 44 82.5, 42.5 79.5 Z" fill="url(#muscle3DGrad)" />
                    <path d="M 60 79.5 C 61.2 83.5, 60.8 87.5, 59.2 90.5 L 56.8 90.5 C 55.8 86.5, 56 82.5, 57.5 79.5 Z" fill="url(#muscle3DGrad)" />
                  </motion.g>

                  {/* LAYER 3: Anatomical 3D Skeletal Framework */}
                  <motion.g
                    pointerEvents="none"
                    stroke="url(#bone3DGrad)"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={false}
                    animate={{
                      opacity: activeLayer === 'skeletal' ? 0.98 : showSkeletalLayer ? 0.48 : 0,
                    }}
                    transition={{ duration: 0.35, ease: 'easeOut' }}
                  >
                    {/* Cranium & Jaw */}
                    <path d="M 50 5.5 C 53.5 5.5, 55.5 8, 55 11.8 C 54.6 14.5, 52.8 16.5, 50 16.8 C 47.2 16.5, 45.4 14.5, 45 11.8 C 44.5 8, 46.5 5.5, 50 5.5 Z" fill="none" strokeWidth="1.05" />
                    {/* Clavicles & Sternum */}
                    <path d="M 38.5 25 C 43 24, 47 24.8, 50 25.5 C 53 24.8, 57 24, 61.5 25" fill="none" strokeWidth="1.1" />
                    <line x1="50" y1="17.5" x2="50" y2="52" strokeWidth="1.4" strokeDasharray="1.6 1.1" />
                    {/* Ribcage */}
                    {[28, 31.2, 34.4, 37.6, 40.8].map((ry, i) => (
                      <path
                        key={ry}
                        d={`M ${41.5 + i * 0.5} ${ry} Q 50 ${ry - 1.8} ${58.5 - i * 0.5} ${ry}`}
                        fill="none"
                        strokeWidth="1.0"
                      />
                    ))}
                    {/* Pelvis */}
                    <path d="M 40.5 52.5 C 42 57.5, 46.5 58.5, 50 56.5 C 53.5 58.5, 58 57.5, 59.5 52.5 C 56 50.8, 52.5 52.2, 50 53.5 C 47.5 52.2, 44 50.8, 40.5 52.5 Z" fill="none" strokeWidth="1.2" />
                    {/* Femur + Patella + Tibia */}
                    <line x1="42.5" y1="56.5" x2="41.8" y2="75.5" strokeWidth="1.7" />
                    <circle cx="41.8" cy="77.2" r="1.2" fill="#e2e8f0" strokeWidth="0.4" />
                    <line x1="41.8" y1="78.8" x2="41.5" y2="90.5" strokeWidth="1.5" />

                    <line x1="57.5" y1="56.5" x2="58.2" y2="75.5" strokeWidth="1.7" />
                    <circle cx="58.2" cy="77.2" r="1.2" fill="#e2e8f0" strokeWidth="0.4" />
                    <line x1="58.2" y1="78.8" x2="58.5" y2="90.5" strokeWidth="1.5" />

                    {/* Humerus + Radius/Ulna */}
                    <line x1="35.5" y1="26.5" x2="32" y2="40" strokeWidth="1.4" />
                    <line x1="32" y1="40.8" x2="28.5" y2="53" strokeWidth="1.2" />
                    <line x1="64.5" y1="26.5" x2="68" y2="40" strokeWidth="1.4" />
                    <line x1="68" y1="40.8" x2="71.5" y2="53" strokeWidth="1.2" />
                  </motion.g>

                  {/* Active System Physiological Motion Layer */}
                  {renderAnimatedSystemLayer()}

                  {/* Interactive Hover + Click Anatomical Structure Landmarks */}
                  {activeSystem.organs.map((organ, idx) => {
                    const isSelected = organ.id === activeOrgan.id;
                    const isHovered = organ.id === hoveredOrganId;
                    return (
                      <motion.g
                        key={organ.id}
                        onClick={() => handleClickOrgan(organ.id)}
                        onMouseEnter={() => setHoveredOrganId(organ.id)}
                        onMouseLeave={() => setHoveredOrganId((prev) => (prev === organ.id ? null : prev))}
                        whileHover={{ scale: 1.2 }}
                        whileTap={{ scale: 0.92 }}
                        transition={{ type: 'spring', stiffness: 320, damping: 20 }}
                        style={{ transformOrigin: `${organ.x}px ${organ.y}px` }}
                        className="cursor-pointer"
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleClickOrgan(organ.id);
                          }
                        }}
                        aria-label={organ.name}
                      >
                        {(isSelected || isHovered) && (
                          <motion.circle
                            cx={organ.x}
                            cy={organ.y}
                            r="6.2"
                            className={
                              isSelected
                                ? 'fill-teal-400/25 stroke-teal-400'
                                : 'fill-sky-400/20 stroke-sky-300'
                            }
                            strokeWidth="0.65"
                            animate={{ scale: [0.92, 1.24, 0.92] }}
                            transition={{ duration: 1.5, repeat: Infinity }}
                            style={{ transformOrigin: `${organ.x}px ${organ.y}px` }}
                          />
                        )}
                        <circle
                          cx={organ.x}
                          cy={organ.y}
                          r="3.6"
                          className={
                            isSelected
                              ? 'fill-teal-500 stroke-white'
                              : isHovered
                              ? 'fill-sky-400 stroke-white'
                              : 'fill-slate-200 stroke-slate-900'
                          }
                          strokeWidth="0.6"
                        />
                        <text
                          x={organ.x}
                          y={organ.y + 1.1}
                          textAnchor="middle"
                          fontSize="3.1"
                          fontWeight="700"
                          className={isSelected || isHovered ? 'fill-white' : 'fill-slate-950'}
                        >
                          {idx + 1}
                        </text>
                      </motion.g>
                    );
                  })}
                </svg>
                </Stage3DWrapper>
              </div>

              {/* Interactive Structure List with Hover/Click Sync */}
              <div className="space-y-1.5">
                {activeSystem.organs.map((organ, idx) => {
                  const selected = organ.id === activeOrgan.id;
                  return (
                    <motion.button
                      key={organ.id}
                      type="button"
                      whileHover={{ x: 3 }}
                      whileTap={{ scale: 0.99 }}
                      onMouseEnter={() => setHoveredOrganId(organ.id)}
                      onMouseLeave={() => setHoveredOrganId(null)}
                      onClick={() => handleClickOrgan(organ.id)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium flex items-center justify-between transition-colors ${
                        selected
                          ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 font-semibold'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <span>
                        <span className="font-mono mr-2">{idx + 1}.</span>
                        {organ.name}
                      </span>
                      <span className="text-[11px] text-slate-400">{organ.region}</span>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Right: Structure Inspector + Animated 3-Layer Tissue Breakdown (Skin / Muscle / Skeletal) */}
            <section className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 overflow-hidden space-y-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${activeOrgan.id}-${activeLayer}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                  className="space-y-5"
                >
                  <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
                    <p className="text-xs font-mono text-teal-700 dark:text-teal-400">
                      {activeSystem.name} · Anatomical Region: {activeOrgan.region}
                    </p>
                    <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-50 mt-0.5 flex items-center gap-2">
                      <HeartPulse className="w-5 h-5 text-teal-700 dark:text-teal-400 shrink-0" />
                      {activeOrgan.name}
                    </h3>
                    <p className="text-sm text-slate-700 dark:text-slate-300 mt-2 leading-relaxed">
                      {activeOrgan.functionSummary}
                    </p>
                  </div>

                  {/* Interactive Detailed Tissue Layers (Skin -> Muscle -> Skeletal) */}
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                        Anatomical Tissue Layers at {activeOrgan.region}
                      </h4>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        Click a layer to isolate it on the body atlas
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-2.5">
                      {layerCards.map((card, idx) => {
                        const isFocused = activeLayer === card.id;
                        const isDimmed = activeLayer !== 'all' && activeLayer !== card.id;
                        return (
                          <motion.button
                            key={card.id}
                            type="button"
                            initial={{ opacity: 0, x: 10 }}
                            animate={{ opacity: isDimmed ? 0.55 : 1, x: 0 }}
                            transition={{ delay: idx * 0.05, duration: 0.2 }}
                            whileHover={{ scale: 1.01 }}
                            whileTap={{ scale: 0.99 }}
                            onClick={() =>
                              setActiveLayer((prev) => (prev === card.id ? 'all' : card.id))
                            }
                            className={`w-full text-left p-3.5 rounded-xl border transition-all space-y-1.5 ${
                              isFocused
                                ? `${card.accentClass} ring-1 ring-teal-500`
                                : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 hover:border-teal-500'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                                {card.icon}
                                {card.label}
                              </span>
                              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                                Depth: {card.data.depthMm}
                              </span>
                            </div>
                            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                              <span className="font-semibold text-slate-900 dark:text-slate-100">
                                Structures:{' '}
                              </span>
                              {card.data.structures}
                            </p>
                            <p className="text-xs text-teal-800 dark:text-teal-300 leading-relaxed">
                              <span className="font-semibold">Nursing Check: </span>
                              {card.data.clinicalCue}
                            </p>
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Key Physiological Functions
                    </h4>
                    <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300 list-disc pl-5">
                      {activeOrgan.physiologicalKeyPoints.map((pt, i) => (
                        <li key={i} className="leading-relaxed">
                          {pt}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-4 rounded-xl bg-teal-50/60 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-900 space-y-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-teal-800 dark:text-teal-300">
                      Bedside Nursing Assessments
                    </h4>
                    <ul className="space-y-1.5 text-sm text-teal-950 dark:text-teal-100 list-disc pl-5">
                      {activeOrgan.nursingAssessment.map((item, i) => (
                        <li key={i} className="leading-relaxed">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-1.5">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Common Clinical Pathologies
                    </h4>
                    <p className="text-sm text-slate-700 dark:text-slate-300">
                      {activeOrgan.commonPathologies.join(' · ')}
                    </p>
                  </div>
                </motion.div>
              </AnimatePresence>
            </section>
          </div>
        </>
      )}
    </div>
  );
};
