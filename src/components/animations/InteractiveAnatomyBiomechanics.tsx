import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Layers, Pause, Play, RotateCcw, SlidersHorizontal } from 'lucide-react';

export type SpecimenKind =
  | 'elbow-biceps'
  | 'elbow-triceps'
  | 'ankle-achilles'
  | 'thorax-breathing'
  | 'cardiac-valves';

const REAL_SPECIMEN_MEDIA: Partial<
  Record<SpecimenKind, { video: string; poster: string; label: string }>
> = {
  'elbow-biceps': {
    video: '/anatomy-models/biceps-curl/clip.mp4',
    poster: '/anatomy-models/biceps-curl/pose1.jpg',
    label: 'Real Wet-Dissection Specimen (Biceps Curl)',
  },
  'elbow-triceps': {
    video: '/anatomy-models/push-up/clip.mp4',
    poster: '/anatomy-models/push-up/pose1.jpg',
    label: 'Real Wet-Dissection Specimen (Triceps Push-Up)',
  },
  'ankle-achilles': {
    video: '/anatomy-models/calf-raise/clip.mp4',
    poster: '/anatomy-models/calf-raise/pose1.jpg',
    label: 'Real Wet-Dissection Specimen (Calf Raise & Achilles)',
  },
};

interface HotspotInfo {
  id: string;
  label: string;
  x: number;
  y: number;
  structureType: string;
  biomechanics: string;
  nursingPearl: string;
}

interface InteractiveAnatomyBiomechanicsProps {
  initialSpecimen?: SpecimenKind;
  compact?: boolean;
}

export const InteractiveAnatomyBiomechanics: React.FC<InteractiveAnatomyBiomechanicsProps> = ({
  initialSpecimen = 'elbow-biceps',
  compact = false,
}) => {
  const [specimen, setSpecimen] = useState<SpecimenKind>(initialSpecimen);
  const [playing, setPlaying] = useState<boolean>(true);
  // 0..1 normalized biomechanical phase
  const [phase, setPhase] = useState<number>(0.35);
  // 0..100 interactive tissue-map curtain sweep
  const [tissueSweep, setTissueSweep] = useState<number>(52);
  const [selectedHotspotId, setSelectedHotspotId] = useState<string>('primary');
  const [isDraggingJoint, setIsDraggingJoint] = useState<boolean>(false);
  const [guidedStepIndex, setGuidedStepIndex] = useState<number>(0);
  const [viewMode, setViewMode] = useState<'real-3d' | 'cutaway-3d'>('real-3d');
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const realMedia = REAL_SPECIMEN_MEDIA[specimen];
  const showingRealSpecimen = Boolean(realMedia) && viewMode === 'real-3d';

  // Sync real specimen video playback / frame scrubbing with phase & playing state
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || !showingRealSpecimen) return;
    if (playing) {
      vid.play().catch(() => {
        // Autoplay might be blocked until user gesture; ignore safely
      });
    } else {
      vid.pause();
      if (Number.isFinite(vid.duration) && vid.duration > 0) {
        // First half of loop (0 -> duration/2) corresponds to phase 0 -> 1
        vid.currentTime = Math.min(vid.duration * 0.49, Math.max(0, phase * (vid.duration * 0.5)));
      }
    }
  }, [playing, phase, showingRealSpecimen, specimen]);

  const guidedSteps = [
    {
      step: 1,
      shortTitle: 'Rest',
      title: 'Step 1 · Starting Rest Position',
      summary:
        specimen === 'elbow-biceps'
          ? 'Look at the arm relaxed at 145°. Notice how the skin and surface fascia cover the muscle and bone underneath.'
          : specimen === 'elbow-triceps'
          ? 'At the bottom of a push-up or bed push-off (83°), the elbow is bent and the triceps muscle is stretched.'
          : specimen === 'ankle-achilles'
          ? 'With the foot flat on the floor (0°), the calf muscle and Achilles tendon are at their resting length.'
          : specimen === 'thorax-breathing'
          ? 'At the end of a normal breath out, the diaphragm dome sits high and the ribcage rests inward.'
          : 'During heart relaxation (diastole), the mitral valve opens so blood fills the left ventricle.',
      targetPhase: 0.08,
      targetSweep: 65,
      targetHotspot: 'primary',
    },
    {
      step: 2,
      shortTitle: 'Move',
      title: 'Step 2 · Active Muscle Movement',
      summary:
        specimen === 'elbow-biceps'
          ? 'Watch the biceps muscle belly bulge and shorten as it pulls the forearm bones upward to flex the elbow.'
          : specimen === 'elbow-triceps'
          ? 'The triceps muscle contracts behind the upper arm, pulling the elbow open from 83° toward 163°.'
          : specimen === 'ankle-achilles'
          ? 'The calf muscle shortens 22 mm to lift the heel 69 mm off the ground—squeezing deep leg veins to push blood back to the heart.'
          : specimen === 'thorax-breathing'
          ? 'The diaphragm flattens downward and ribs lift outward, creating negative pressure that draws ~500 mL of air into the lungs.'
          : 'The thick left ventricular muscle squeezes (systole), raising pressure to pump blood out through the aortic valve.',
      targetPhase: 0.85,
      targetSweep: 75,
      targetHotspot: 'primary',
    },
    {
      step: 3,
      shortTitle: 'Lever',
      title: 'Step 3 · Tendon, Lever & Joint Mechanics',
      summary:
        specimen === 'elbow-biceps'
          ? 'Follow the white distal biceps tendon inserting on the radius—this short lever arm generates strong forearm lift.'
          : specimen === 'elbow-triceps'
          ? 'The triceps tendon pulls on the olecranon tip behind the elbow—a 2 cm lever working against the whole forearm.'
          : specimen === 'ankle-achilles'
          ? 'The thick Achilles tendon pulls across a 5.6 cm heel lever, carrying over 2× body weight when rising on one foot.'
          : specimen === 'thorax-breathing'
          ? 'Air travels down the ringed trachea into branching bronchi and alveoli where oxygen enters the blood.'
          : 'Listen for S1 ("lub") when the mitral valve closes and S2 ("dub") when the aortic valve snaps shut.',
      targetPhase: 0.55,
      targetSweep: 84,
      targetHotspot: 'tendon',
    },
    {
      step: 4,
      shortTitle: 'Nursing Check',
      title: 'Step 4 · Skin-to-Bone & Bedside Safety Check',
      summary:
        specimen === 'elbow-biceps'
          ? 'Slide the Skin-to-Bone divider to compare surface landmarks with deep vessels: locate the brachial artery medial to the biceps tendon before taking BP.'
          : specimen === 'elbow-triceps'
          ? 'Check triceps push-off strength (C7–C8) before crutch walking, and pad the bony olecranon to protect the ulnar nerve in bedbound patients.'
          : specimen === 'ankle-achilles'
          ? 'Palpate the dorsalis pedis & posterior tibial pulses, check capillary refill (< 2 sec), and encourage ankle pumps to prevent DVT.'
          : specimen === 'thorax-breathing'
          ? 'Compare surface rib movement with deep lung expansion—watch for unequal chest rise or intercostal retractions.'
          : 'Count the apical pulse at the 5th intercostal space (left midclavicular line) for 1 full minute before giving cardiac medicines.',
      targetPhase: 0.42,
      targetSweep: 50,
      targetHotspot: 'vessel',
    },
  ];

  const activeGuidedStep = guidedSteps[guidedStepIndex] || guidedSteps[0];

  const applyGuidedStep = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(guidedSteps.length - 1, nextIdx));
    const step = guidedSteps[clamped];
    setGuidedStepIndex(clamped);
    setPlaying(false);
    setPhase(step.targetPhase);
    setTissueSweep(step.targetSweep);
    setSelectedHotspotId(step.targetHotspot);
  };

  // Natural biomechanical phase loop (smooth rest -> rise -> brief hold -> elastic fall)
  useEffect(() => {
    if (!playing) return;
    let rafId = 0;
    let start: number | null = null;
    const cycleMs =
      specimen === 'cardiac-valves'
        ? 1150
        : specimen === 'elbow-biceps' || specimen === 'elbow-triceps'
        ? 3800
        : 4200;

    const tick = (ts: number) => {
      if (start === null) start = ts;
      const u = ((ts - start) % cycleMs) / cycleMs;

      let val = 0;
      if (specimen === 'cardiac-valves') {
        // Rapid systolic contraction (0..0.28), brief ejection hold (0.28..0.38), smooth diastolic relaxation (0.38..0.82), pause (0.82..1)
        if (u < 0.28) {
          val = Math.sin((u / 0.28) * (Math.PI / 2));
        } else if (u < 0.38) {
          val = 1;
        } else if (u < 0.82) {
          val = Math.cos(((u - 0.38) / 0.44) * (Math.PI / 2));
        } else {
          val = 0;
        }
      } else if (specimen === 'thorax-breathing') {
        // Active inspiration (40% of cycle) -> passive elastic expiration (60% of cycle)
        if (u < 0.4) {
          val = 0.5 - 0.5 * Math.cos((u / 0.4) * Math.PI);
        } else {
          val = 0.5 + 0.5 * Math.cos(((u - 0.4) / 0.6) * Math.PI);
        }
      } else {
        // Smooth joint flexion/extension with gentle end-range pause
        val = 0.5 - 0.5 * Math.cos(u * Math.PI * 2);
      }

      setPhase(val);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [playing, specimen]);

  // Derived biomechanical measurements (calibrated to Nyxera0x/anatomy models)
  const elbowAngleDeg = Math.round(145 - phase * 82); // 145 deg extended -> 63 deg flexed
  const leverArmCm = (1.8 + Math.sin(((180 - elbowAngleDeg) * Math.PI) / 180) * 2.8).toFixed(1);
  const muscleShorteningMm = Math.round(phase * 34);
  const forearmRotateDeg = -phase * 82;

  // Push-Up Triceps Extension (83° bottom -> 163° extended, 1.7-2.4 cm lever, 29 mm shortening, ~13x push)
  const tricepsAngleDeg = Math.round(83 + phase * 80);
  const tricepsLeverCm = (1.7 + Math.sin(phase * Math.PI * 0.85) * 0.7).toFixed(1);
  const tricepsShorteningMm = Math.round(phase * 29);
  const tricepsLoadRatio = (14.2 - phase * 2.4).toFixed(1);
  const tricepsForearmDeg = (1 - phase) * 80;

  // Calf-Raise Ankle & Achilles (0° neutral -> 22° plantarflexion, 69 mm heel rise, 5.6 cm lever, 22 mm shortening, 2.3x BW)
  const ankleAngleDeg = Math.round(phase * 22);
  const heelRiseMm = Math.round(phase * 69);
  const achillesLeverCm = (5.6 - phase * 0.3).toFixed(1);
  const achillesShorteningMm = Math.round(phase * 22);
  const achillesLoadBw = (1.0 + phase * 1.3).toFixed(1);

  const cyclePhaseLabel =
    phase < 0.12 ? 'Rest' : phase < 0.65 ? 'Rise' : phase < 0.85 ? 'Hold' : 'Fall';

  const handleSvgPointerScrub = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width) return;
    const rel = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    setPlaying(false);
    setPhase(rel);
  };

  const diaphragmDropCm = (phase * 3.8).toFixed(1);
  const pleuralPressure = (-5 - phase * 3.2).toFixed(1);
  const tidalVolMl = Math.round(phase * 500);

  const valvePhaseLabel =
    phase < 0.15
      ? 'Diastolic Filling (Mitral Open)'
      : phase < 0.65
      ? 'Ventricular Systole (S1 · Aortic Ejection)'
      : 'Isovolumetric Peak (S2 Closure)';
  const lvPressureMmHg = Math.round(10 + phase * 112);

  const hotspotsMap: Record<SpecimenKind, HotspotInfo[]> = {
    'elbow-biceps': [
      {
        id: 'primary',
        label: 'Biceps Brachii Belly',
        x: 158,
        y: 96,
        structureType: 'Skeletal Muscle (Fusiform)',
        biomechanics: `Shortens ${muscleShorteningMm} mm during elbow flexion; sarcomere overlap peaks near 90° elbow flexion.`,
        nursingPearl: 'Assess bilateral biceps motor strength (C5–C6 myotome) and biceps tendon reflex during neurovascular exams.',
      },
      {
        id: 'tendon',
        label: 'Distal Biceps Tendon & Lever',
        x: 215,
        y: 158,
        structureType: 'Dense Collagenous Tendon',
        biomechanics: `Moment arm = ${leverArmCm} cm anterior to the trochlear pivot; inserts onto radial tuberosity for flexion & supination.`,
        nursingPearl: 'Palpate medial to the biceps tendon in the antecubital fossa to locate the brachial artery before BP cuff placement.',
      },
      {
        id: 'vessel',
        label: 'Brachial Artery & Median Cubital Vein',
        x: 202,
        y: 138,
        structureType: 'Neurovascular Bundle',
        biomechanics: 'Courses along the medial humerus and bifurcates into radial and ulnar arteries just distal to the elbow crease.',
        nursingPearl: 'Primary site for manual blood pressure auscultation (Korotkoff sounds) and antecubital venipuncture (avoid arterial puncture).',
      },
    ],
    'elbow-triceps': [
      {
        id: 'primary',
        label: 'Triceps Brachii Belly',
        x: 150,
        y: 84,
        structureType: 'Skeletal Muscle (3 Heads · Radial Nerve C7–C8)',
        biomechanics: `Extends elbow from 83° to 163° (${tricepsAngleDeg}° live); shortens ${tricepsShorteningMm} mm while pulling ~${tricepsLoadRatio}× hand push force.`,
        nursingPearl: 'Test triceps push-off strength (C7–C8) before clearing patients for crutch walking, walker ambulation, or independent bed transfers.',
      },
      {
        id: 'tendon',
        label: 'Triceps Tendon & Olecranon Lever',
        x: 158,
        y: 156,
        structureType: 'Dense Tendon Insertion on Olecranon',
        biomechanics: `Moment arm = ${tricepsLeverCm} cm posterior to trochlear pivot against a 25 cm forearm load arm.`,
        nursingPearl: 'Pad the olecranon process on immobile or comatose patients to prevent pressure ulcers and olecranon bursitis.',
      },
      {
        id: 'vessel',
        label: 'Ulnar Nerve (Cubital Tunnel)',
        x: 138,
        y: 146,
        structureType: 'Peripheral Nerve in Medial Epicondyle Groove',
        biomechanics: 'Courses superficially behind the medial epicondyle; stretched during deep elbow flexion (< 90°).',
        nursingPearl: 'Avoid prolonged > 90° elbow flexion or hard armrest compression in bedbound/ICU patients to prevent ulnar neuropathy ("claw hand").',
      },
    ],
    'ankle-achilles': [
      {
        id: 'primary',
        label: 'Gastrocnemius & Soleus (Calf Pump)',
        x: 134,
        y: 78,
        structureType: 'Plantarflexor Muscle-Tendon Unit (Tibial Nerve S1–S2)',
        biomechanics: `Shortens ${achillesShorteningMm} mm to plantarflex ankle ${ankleAngleDeg}° and lift heel ${heelRiseMm} mm off the floor.`,
        nursingPearl: 'Active calf-pump contractions compress deep tibial veins to drive venous return and prevent deep vein thrombosis (DVT) post-operatively.',
      },
      {
        id: 'tendon',
        label: 'Achilles (Calcaneal) Tendon',
        x: 130,
        y: 148,
        structureType: 'Thickest Tendon in Human Body',
        biomechanics: `Operates across a ${achillesLeverCm} cm calcaneal lever arm against the ball of the foot, carrying ~${achillesLoadBw}× body weight on single-leg rise.`,
        nursingPearl: 'Inspect for Achilles tightness/contracture in prolonged bedrest (use footboards/ankle-foot orthoses to prevent foot drop).',
      },
      {
        id: 'vessel',
        label: 'Posterior Tibial & Dorsalis Pedis Vessels',
        x: 186,
        y: 178,
        structureType: 'Distal Neurovascular & Pulse Checkpoints',
        biomechanics: 'Posterior tibial artery passes behind medial malleolus; dorsalis pedis runs lateral to extensor hallucis longus tendon.',
        nursingPearl: 'Palpate bilateral dorsalis pedis and posterior tibial pulses, warmth, and capillary refill (< 2 sec) in peripheral arterial disease or cast checks.',
      },
    ],
    'thorax-breathing': [
      {
        id: 'primary',
        label: 'Diaphragm Dome',
        x: 200,
        y: 184 + phase * 14,
        structureType: 'Primary Inspiratory Muscle (Phrenic Nerve C3–C5)',
        biomechanics: `Descends ${diaphragmDropCm} cm during quiet inspiration, creating ${pleuralPressure} cmH2O negative intrapleural pressure.`,
        nursingPearl: 'In COPD/asthma distress, watch for paradoxical inward abdominal movement (diaphragmatic fatigue) and accessory SCM use.',
      },
      {
        id: 'tendon',
        label: 'Bronchial Tree & Alveolar Units',
        x: 148,
        y: 118,
        structureType: 'Conducting & Respiratory Airways',
        biomechanics: `Draws ~${tidalVolMl} mL tidal volume per breath; surfactant lowers surface tension to prevent alveolar collapse.`,
        nursingPearl: 'Auscultate vesicular breath sounds peripherally and coach incentive spirometry post-operatively to prevent atelectasis.',
      },
      {
        id: 'vessel',
        label: 'External Intercostal Ribcage',
        x: 266,
        y: 118,
        structureType: 'Thoracic Pump (Bucket-Handle Elevation)',
        biomechanics: 'Elevates ribs laterally and anteriorly during inspiration to expand anteroposterior thoracic diameter.',
        nursingPearl: 'Inspect for asymmetric chest rise (pneumothorax/hemothorax) or intercostal retractions in pediatric/acute dyspnea.',
      },
    ],
    'cardiac-valves': [
      {
        id: 'primary',
        label: 'Left Ventricular Myocardium',
        x: 222,
        y: 142,
        structureType: 'Thick-Walled Systemic Pump (12–15 mm)',
        biomechanics: `Generates ${lvPressureMmHg} mmHg systolic pressure to perfuse systemic arteries (~62% ejection fraction).`,
        nursingPearl: 'Auscultate apical pulse at the 5th intercostal space, left midclavicular line for 1 full minute before giving Digoxin or beta-blockers.',
      },
      {
        id: 'tendon',
        label: 'Mitral (Bicuspid) & Aortic Valves',
        x: 196,
        y: 110,
        structureType: 'Unidirectional Fibrous Leaflets',
        biomechanics: 'Mitral closure initiates S1 ("lub") at start of systole; aortic closure initiates S2 ("dub") at start of diastole.',
        nursingPearl: 'Listen for systolic murmurs (aortic stenosis / mitral regurgitation) and S3 ventricular gallops signaling fluid overload.',
      },
      {
        id: 'vessel',
        label: 'Aortic Arch & Coronary Ostia',
        x: 204,
        y: 62,
        structureType: 'Elastic Windkessel Artery',
        biomechanics: 'Elastic recoil during diastole maintains diastolic blood pressure and drives retrograde blood into coronary arteries.',
        nursingPearl: 'Coronary perfusion occurs primarily during diastole—severe tachycardia shortens diastole and precipitates myocardial ischemia.',
      },
    ],
  };

  const hotspots = hotspotsMap[specimen];
  const activeHotspot = hotspots.find((h) => h.id === selectedHotspotId) || hotspots[0];

  const handleSpecimenChange = (next: SpecimenKind) => {
    setSpecimen(next);
    setSelectedHotspotId('primary');
    setGuidedStepIndex(0);
  };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-100 overflow-hidden">
      {/* Top Specimen Bar */}
      <div className="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-900/70">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-teal-400 shrink-0" />
          <span className="text-xs font-mono font-semibold text-teal-300">
            Interactive Live Anatomy &amp; Tissue-Depth Dissection
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              ['elbow-biceps', 'Elbow & Biceps'],
              ['elbow-triceps', 'Triceps Push-Up'],
              ['ankle-achilles', 'Ankle & Achilles'],
              ['thorax-breathing', 'Thorax & Diaphragm'],
              ['cardiac-valves', 'Heart & Valves'],
            ] as [SpecimenKind, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => handleSpecimenChange(id)}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors whitespace-nowrap ${
                specimen === id
                  ? 'bg-teal-700 border-teal-500 text-white'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-teal-500'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 items-start">
        {/* Left Interactive Anatomical Viewport with Tissue-Depth Curtain */}
        <div className="lg:col-span-7 space-y-3">
          <div className="relative rounded-xl bg-slate-900/90 border border-slate-800 overflow-hidden select-none">
            <div className="px-3 py-1.5 bg-slate-950/80 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
              <span className="text-slate-300">
                {showingRealSpecimen
                  ? 'Real 3D Specimen · Drag to scrub pose · Click pins (1, 2, 3)'
                  : '3D Anatomical Cutaway · Drag to move · Click pins (1, 2, 3)'}
              </span>
              <div className="flex items-center gap-1.5">
                {realMedia && (
                  <button
                    type="button"
                    onClick={() => setViewMode((m) => (m === 'real-3d' ? 'cutaway-3d' : 'real-3d'))}
                    className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-sky-300 border border-slate-700 font-semibold"
                  >
                    {viewMode === 'real-3d' ? 'Switch to 3D Layer Cutaway' : 'Switch to Real Specimen'}
                  </button>
                )}
                <span className="px-2 py-0.5 rounded bg-teal-950 text-teal-300 border border-teal-800 font-semibold">
                  {cyclePhaseLabel} · Step {activeGuidedStep.step}/4
                </span>
              </div>
            </div>
            <div
              style={{
                perspective: '900px',
              }}
              onPointerMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                if (!rect.width || !rect.height) return;
                const nx = (e.clientX - rect.left) / rect.width - 0.5;
                const ny = (e.clientY - rect.top) / rect.height - 0.5;
                setTilt({ rx: -ny * 6, ry: nx * 8 });
              }}
              onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
              className="relative overflow-hidden bg-slate-950"
            >
              <div
                style={{
                  transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                  transition: isDraggingJoint ? 'none' : 'transform 180ms ease-out',
                }}
                className="relative w-full"
              >
                {showingRealSpecimen && realMedia && (
                  <video
                    ref={videoRef}
                    key={realMedia.video}
                    src={realMedia.video}
                    poster={realMedia.poster}
                    autoPlay={playing}
                    loop
                    muted
                    playsInline
                    onTimeUpdate={(e) => {
                      if (!playing) return;
                      const vid = e.currentTarget;
                      if (!vid.duration) return;
                      const u = (vid.currentTime % vid.duration) / vid.duration;
                      const nextPhase = u <= 0.5 ? u * 2 : (1 - u) * 2;
                      setPhase(Math.min(1, Math.max(0, nextPhase)));
                    }}
                    className={`w-full object-cover ${
                      compact ? 'max-h-[250px]' : 'max-h-[300px]'
                    }`}
                  />
                )}
            <svg
              viewBox="0 0 400 245"
              onPointerDown={(e) => {
                setIsDraggingJoint(true);
                handleSvgPointerScrub(e);
              }}
              onPointerMove={(e) => {
                if (isDraggingJoint) handleSvgPointerScrub(e);
              }}
              onPointerUp={() => setIsDraggingJoint(false)}
              onPointerLeave={() => setIsDraggingJoint(false)}
              className={`${
                showingRealSpecimen
                  ? 'absolute inset-0 w-full h-full pointer-events-auto'
                  : `w-full h-auto ${compact ? 'max-h-[250px]' : 'max-h-[300px]'}`
              } cursor-ew-resize touch-none`}
              style={
                showingRealSpecimen
                  ? { opacity: Math.max(0.28, (100 - tissueSweep) / 100 + 0.15) }
                  : undefined
              }
              role="img"
              aria-label="Interactive biomechanical anatomy specimen"
            >
              <defs>
                <filter id="specimenDepthShadow" x="-10%" y="-10%" width="120%" height="120%">
                  <feDropShadow dx="0" dy="2" stdDeviation="2.2" floodColor="#020617" floodOpacity="0.65" />
                </filter>
                <linearGradient id="boneIvoryGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#cbd5e1" />
                  <stop offset="35%" stopColor="#f8fafc" />
                  <stop offset="70%" stopColor="#e2e8f0" />
                  <stop offset="100%" stopColor="#94a3b8" />
                </linearGradient>
                <linearGradient id="cartilageCapGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#e0f2fe" />
                  <stop offset="100%" stopColor="#93c5fd" />
                </linearGradient>
                <linearGradient id="muscleTissueGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#7f1d1d" />
                  <stop offset="38%" stopColor="#dc2626" />
                  <stop offset="68%" stopColor="#b91c1c" />
                  <stop offset="100%" stopColor="#450a0a" />
                </linearGradient>
                <linearGradient id="skinFasciaGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#e5b899" stopOpacity="0.92" />
                  <stop offset="55%" stopColor="#c98e6b" stopOpacity="0.94" />
                  <stop offset="100%" stopColor="#9c6444" stopOpacity="0.95" />
                </linearGradient>
                <radialGradient id="lungParenchymaGrad" cx="50%" cy="45%" r="55%">
                  <stop offset="0%" stopColor="#fda4af" stopOpacity="0.6" />
                  <stop offset="100%" stopColor="#be123c" stopOpacity="0.72" />
                </radialGradient>
                {/* Dynamic clip path for the user-controlled tissue-map sweep */}
                <clipPath id="deepCutawayClip">
                  <rect x="0" y="0" width={tissueSweep * 4} height="245" />
                </clipPath>
                <clipPath id="surfaceSkinClip">
                  <rect x={tissueSweep * 4} y="0" width={400 - tissueSweep * 4} height="245" />
                </clipPath>
              </defs>

              {/* Subtle anatomical measurement grid */}
              <g stroke="#1e293b" strokeWidth="0.6">
                {[50, 100, 150, 200, 250, 300, 350].map((x) => (
                  <line key={`vx-${x}`} x1={x} y1="0" x2={x} y2="245" />
                ))}
                {[45, 95, 145, 195].map((y) => (
                  <line key={`hy-${y}`} x1="0" y1={y} x2="400" y2={y} />
                ))}
              </g>

              {/* ==================== SPECIMEN 1: ELBOW & BICEPS LEVER ==================== */}
              {specimen === 'elbow-biceps' && (
                <g>
                  {/* Surface Skin / Fascia Silhouette (Right of Tissue Divider) */}
                  <g clipPath="url(#surfaceSkinClip)">
                    <path
                      d="M 105 18 L 165 18 C 178 65, 186 112, 184 156 L 122 156 C 115 112, 108 65, 105 18 Z"
                      fill="url(#skinFasciaGrad)"
                      stroke="#fde68a"
                      strokeOpacity="0.3"
                    />
                    <g
                      transform={`rotate(${forearmRotateDeg} 162 156)`}
                    >
                      <path
                        d="M 150 138 L 325 144 C 340 152, 340 168, 325 176 L 154 176 Z"
                        fill="url(#skinFasciaGrad)"
                        stroke="#fde68a"
                        strokeOpacity="0.3"
                      />
                    </g>
                    <text x="310" y="26" fill="#fde68a" fontSize="9" fontFamily="monospace">
                      SURFACE FASCIA
                    </text>
                  </g>

                  {/* Deep Wet-Dissection Anatomy Layer (Left of Tissue Divider) */}
                  <g clipPath="url(#deepCutawayClip)">
                    {/* Upper Arm Bone: Humerus */}
                    <path
                      d="M 134 18 L 156 18 L 160 144 C 166 154, 166 164, 154 168 C 142 168, 134 160, 136 144 Z"
                      fill="url(#boneIvoryGrad)"
                      stroke="#94a3b8"
                      strokeWidth="1.2"
                    />

                    {/* Rotating Forearm Bones: Radius & Ulna hinging around Elbow Joint Pivot (152, 156) */}
                    <g transform={`rotate(${forearmRotateDeg} 152 156)`}>
                      {/* Ulna & Olecranon */}
                      <path
                        d="M 140 154 C 142 146, 156 146, 164 152 L 326 160 L 326 172 L 152 168 C 142 166, 138 160, 140 154 Z"
                        fill="url(#boneIvoryGrad)"
                        stroke="#94a3b8"
                        strokeWidth="1.1"
                      />
                      {/* Radius */}
                      <path
                        d="M 164 148 L 322 144 L 322 155 L 164 156 Z"
                        fill="#f1f5f9"
                        stroke="#94a3b8"
                        strokeWidth="1"
                      />
                      {/* Lever Arm Measurement Line */}
                      <line
                        x1="152"
                        y1="156"
                        x2="206"
                        y2="152"
                        stroke="#38bdf8"
                        strokeWidth="1.6"
                        strokeDasharray="3 2"
                      />
                    </g>

                    {/* Bulging & Shortening Biceps Brachii Muscle Belly + Striations */}
                    {(() => {
                      const rad = (forearmRotateDeg * Math.PI) / 180;
                      const insX = 152 + Math.cos(rad) * 52;
                      const insY = 156 + Math.sin(rad) * 52;
                      const bulge = 18 + phase * 14;
                      const bellyMidY = 88 - phase * 10;
                      return (
                        <g>
                          {/* Distal Biceps Tendon */}
                          <line
                            x1="168"
                            y1="126"
                            x2={insX}
                            y2={insY}
                            stroke="#f8fafc"
                            strokeWidth="5"
                            strokeLinecap="round"
                          />
                          {/* Muscle Belly */}
                          <path
                            d={`M 152 30 C ${164 + bulge} ${bellyMidY - 26}, ${172 + bulge} ${bellyMidY + 22}, 168 128 C 156 122, 152 94, 152 30 Z`}
                            fill="url(#muscleTissueGrad)"
                            stroke="#fca5a5"
                            strokeWidth="1.2"
                          />
                          {/* Muscle Striation Lines */}
                          <path
                            d={`M 156 44 Q ${162 + bulge * 0.7} ${bellyMidY} 165 118`}
                            fill="none"
                            stroke="#fecaca"
                            strokeOpacity="0.45"
                            strokeWidth="1.2"
                          />
                          <path
                            d={`M 160 52 Q ${168 + bulge * 0.85} ${bellyMidY} 168 116`}
                            fill="none"
                            stroke="#fecaca"
                            strokeOpacity="0.35"
                            strokeWidth="1"
                          />
                          {/* Brachial Artery Pulsing Vessel */}
                          <path
                            d={`M 145 28 Q 160 94 172 146 L ${insX - 4} ${insY + 8}`}
                            fill="none"
                            stroke="#fb7185"
                            strokeWidth="2.4"
                            strokeOpacity="0.85"
                          />
                        </g>
                      );
                    })()}

                    {/* Elbow Pivot Marker */}
                    <circle cx="152" cy="156" r="5" fill="#14b8a6" stroke="#ffffff" strokeWidth="1.5" />
                    <text x="16" y="26" fill="#5eead4" fontSize="9" fontFamily="monospace">
                      DEEP MUSCULOSKELETAL CUTAWAY
                    </text>
                  </g>
                </g>
              )}

              {/* ==================== SPECIMEN 1B: ELBOW & TRICEPS PUSH-UP ==================== */}
              {specimen === 'elbow-triceps' && (
                <g>
                  {/* Surface Skin / Fascia Silhouette (Right of Tissue Divider) */}
                  <g clipPath="url(#surfaceSkinClip)">
                    <path
                      d="M 118 20 L 176 20 C 182 68, 184 114, 178 158 L 122 158 C 114 114, 114 68, 118 20 Z"
                      fill="url(#skinFasciaGrad)"
                      stroke="#fde68a"
                      strokeOpacity="0.3"
                    />
                    <g transform={`rotate(${tricepsForearmDeg} 152 156)`}>
                      <path
                        d="M 148 140 L 325 144 C 340 152, 340 168, 325 176 L 152 176 Z"
                        fill="url(#skinFasciaGrad)"
                        stroke="#fde68a"
                        strokeOpacity="0.3"
                      />
                    </g>
                    <text x="310" y="26" fill="#fde68a" fontSize="9" fontFamily="monospace">
                      SURFACE FASCIA
                    </text>
                  </g>

                  {/* Deep Wet-Dissection Anatomy Layer (Left of Tissue Divider) */}
                  <g clipPath="url(#deepCutawayClip)">
                    {/* Humerus */}
                    <path
                      d="M 142 18 L 164 18 L 164 146 C 170 156, 168 166, 156 168 C 144 168, 138 158, 140 144 Z"
                      fill="url(#boneIvoryGrad)"
                      stroke="#94a3b8"
                      strokeWidth="1.2"
                    />
                    {/* Rotating Forearm & Olecranon Extension */}
                    <g transform={`rotate(${tricepsForearmDeg} 154 156)`}>
                      <path
                        d="M 136 154 C 138 146, 156 146, 166 152 L 326 156 L 326 170 L 152 168 C 140 166, 134 160, 136 154 Z"
                        fill="url(#boneIvoryGrad)"
                        stroke="#94a3b8"
                        strokeWidth="1.1"
                      />
                      {/* Lever Arm Line (Olecranon to Joint Pivot) */}
                      <line
                        x1="136"
                        y1="158"
                        x2="154"
                        y2="156"
                        stroke="#38bdf8"
                        strokeWidth="2"
                        strokeDasharray="3 2"
                      />
                    </g>
                    {/* Posterior Triceps Brachii Muscle Belly & Tendon */}
                    {(() => {
                      const bulge = 14 + phase * 15;
                      const rad = (tricepsForearmDeg * Math.PI) / 180;
                      const olecX = 154 - Math.cos(rad) * 18;
                      const olecY = 156 - Math.sin(rad) * 18;
                      return (
                        <g>
                          <line
                            x1="142"
                            y1="126"
                            x2={olecX}
                            y2={olecY}
                            stroke="#f8fafc"
                            strokeWidth="5.5"
                            strokeLinecap="round"
                          />
                          <path
                            d={`M 148 26 C ${134 - bulge} 56, ${130 - bulge} 102, 142 128 C 154 122, 154 84, 148 26 Z`}
                            fill="url(#muscleTissueGrad)"
                            stroke="#fca5a5"
                            strokeWidth="1.2"
                          />
                          <path
                            d={`M 144 40 Q ${134 - bulge * 0.75} 78 142 118`}
                            fill="none"
                            stroke="#fecaca"
                            strokeOpacity="0.45"
                            strokeWidth="1.2"
                          />
                          {/* Ulnar Nerve in Cubital Tunnel */}
                          <path
                            d="M 140 32 Q 134 108 138 148 L 158 176"
                            fill="none"
                            stroke="#facc15"
                            strokeWidth="1.8"
                            strokeDasharray="4 2"
                          />
                        </g>
                      );
                    })()}
                    <circle cx="154" cy="156" r="5" fill="#14b8a6" stroke="#ffffff" strokeWidth="1.5" />
                    <text x="16" y="26" fill="#5eead4" fontSize="9" fontFamily="monospace">
                      TRICEPS EXTENSION · 83°→163°
                    </text>
                  </g>
                </g>
              )}

              {/* ==================== SPECIMEN 1C: ANKLE & ACHILLES CALF-RAISE ==================== */}
              {specimen === 'ankle-achilles' && (
                <g>
                  {/* Surface Skin / Fascia Silhouette */}
                  <g clipPath="url(#surfaceSkinClip)">
                    <path
                      d="M 122 24 L 182 24 C 192 64, 184 114, 174 166 L 136 166 C 122 118, 114 72, 122 24 Z"
                      fill="url(#skinFasciaGrad)"
                      stroke="#fde68a"
                      strokeOpacity="0.3"
                    />
                    <g transform={`translate(0, ${-phase * 18}) rotate(${-ankleAngleDeg} 246 196)`}>
                      <path
                        d="M 124 168 L 266 184 C 278 192, 276 206, 258 208 L 124 198 C 114 194, 114 176, 124 168 Z"
                        fill="url(#skinFasciaGrad)"
                        stroke="#fde68a"
                        strokeOpacity="0.3"
                      />
                    </g>
                    <text x="310" y="26" fill="#fde68a" fontSize="9" fontFamily="monospace">
                      SURFACE FASCIA
                    </text>
                  </g>

                  {/* Deep Musculoskeletal Cutaway */}
                  <g clipPath="url(#deepCutawayClip)">
                    {/* Floor / Ground Plane */}
                    <line x1="70" y1="208" x2="330" y2="208" stroke="#475569" strokeWidth="1.5" strokeDasharray="4 3" />
                    {/* Tibia & Fibula */}
                    <path
                      d="M 148 22 L 172 22 L 170 168 C 174 176, 166 182, 156 182 C 146 182, 144 174, 146 166 Z"
                      fill="url(#boneIvoryGrad)"
                      stroke="#94a3b8"
                      strokeWidth="1.2"
                    />
                    {/* Foot Skeleton (Calcaneus + Metatarsals) pivoting on ball of foot */}
                    <g transform={`translate(0, ${-phase * 18}) rotate(${-ankleAngleDeg} 246 196)`}>
                      <path
                        d="M 124 176 C 120 176, 116 186, 122 196 L 254 202 C 266 202, 268 190, 254 186 L 166 174 Z"
                        fill="url(#boneIvoryGrad)"
                        stroke="#94a3b8"
                        strokeWidth="1.1"
                      />
                      {/* Achilles 5.6 cm Lever Arm Line */}
                      <line
                        x1="124"
                        y1="184"
                        x2="158"
                        y2="180"
                        stroke="#38bdf8"
                        strokeWidth="1.8"
                        strokeDasharray="3 2"
                      />
                    </g>

                    {/* Gastrocnemius / Soleus + Achilles Tendon */}
                    {(() => {
                      const bulge = 14 + phase * 14;
                      const calcY = 182 - phase * 22;
                      return (
                        <g>
                          <line
                            x1="132"
                            y1="118"
                            x2="124"
                            y2={calcY}
                            stroke="#f8fafc"
                            strokeWidth="6"
                            strokeLinecap="round"
                          />
                          <path
                            d={`M 146 28 C ${120 - bulge} 54, ${118 - bulge} 96, 132 120 C 144 116, 148 84, 146 28 Z`}
                            fill="url(#muscleTissueGrad)"
                            stroke="#fca5a5"
                            strokeWidth="1.2"
                          />
                          <path
                            d={`M 140 42 Q ${122 - bulge * 0.75} 76 132 112`}
                            fill="none"
                            stroke="#fecaca"
                            strokeOpacity="0.45"
                            strokeWidth="1.2"
                          />
                          {/* Posterior Tibial & Dorsalis Pedis Artery */}
                          <path
                            d="M 164 34 L 162 168 L 234 190"
                            fill="none"
                            stroke="#fb7185"
                            strokeWidth="2.2"
                            strokeOpacity="0.85"
                          />
                        </g>
                      );
                    })()}
                    <circle cx="158" cy="176" r="5" fill="#14b8a6" stroke="#ffffff" strokeWidth="1.5" />
                    <text x="16" y="26" fill="#5eead4" fontSize="9" fontFamily="monospace">
                      CALF PUMP · 0°→22° · 69mm RISE
                    </text>
                  </g>
                </g>
              )}

              {/* ==================== SPECIMEN 2: THORAX & DIAPHRAGM ==================== */}
              {specimen === 'thorax-breathing' && (
                <g>
                  {/* Surface Ribcage Layer (Right of Tissue Divider) */}
                  <g clipPath="url(#surfaceSkinClip)">
                    <path
                      d="M 118 42 C 94 74, 90 156, 108 198 L 292 198 C 310 156, 306 74, 282 42 Z"
                      fill="#1e293b"
                      stroke="#64748b"
                      strokeWidth="1.5"
                    />
                    {[66, 92, 118, 144, 170].map((ry, idx) => (
                      <path
                        key={ry}
                        d={`M 200 ${ry} C 242 ${ry - 4 - phase * 4}, 276 ${ry + 6 - phase * 5}, 288 ${ry + 14 - phase * 4}`}
                        fill="none"
                        stroke="url(#boneIvoryGrad)"
                        strokeWidth={6 - idx * 0.35}
                        strokeLinecap="round"
                        opacity="0.82"
                      />
                    ))}
                    <text x="276" y="26" fill="#cbd5e1" fontSize="9" fontFamily="monospace">
                      THORACIC CAGE
                    </text>
                  </g>

                  {/* Deep Pulmonary & Diaphragm Layer (Left of Tissue Divider) */}
                  <g clipPath="url(#deepCutawayClip)">
                    {/* Trachea & Cartilage Rings */}
                    <rect x="191" y="20" width="18" height="58" rx="4" fill="#334155" stroke="#94a3b8" />
                    {[28, 38, 48, 58, 68].map((ty) => (
                      <line key={ty} x1="191" y1={ty} x2="209" y2={ty} stroke="#cbd5e1" strokeWidth="1.8" />
                    ))}

                    {/* Expanding Left & Right Lungs */}
                    <g
                      transform={`translate(200 120) scale(${1 + phase * 0.09}, ${1 + phase * 0.11}) translate(-200 -120)`}
                    >
                      <path
                        d="M 188 74 C 145 70, 112 108, 114 166 C 138 176, 176 172, 190 158 Z"
                        fill="url(#lungParenchymaGrad)"
                        stroke="#fda4af"
                        strokeWidth="1.5"
                      />
                      <path
                        d="M 212 74 C 255 70, 288 108, 286 166 C 262 176, 224 172, 210 158 Z"
                        fill="url(#lungParenchymaGrad)"
                        stroke="#fda4af"
                        strokeWidth="1.5"
                      />
                      {/* Bronchial Branches */}
                      <path
                        d="M 196 76 L 164 102 M 164 102 L 138 124 M 164 102 L 154 142 M 204 76 L 236 102 M 236 102 L 262 124 M 236 102 L 246 142"
                        stroke="#7dd3fc"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                    </g>

                    {/* Animated Airflow O2 Molecules */}
                    {[0, 0.35, 0.7].map((offset, idx) => (
                      <motion.circle
                        key={idx}
                        r="3"
                        fill="#38bdf8"
                        animate={{
                          cx: [200, 200, idx % 2 === 0 ? 156 : 244],
                          cy: [24, 76, 126],
                          opacity: [0, 1, 0],
                        }}
                        transition={{ duration: 2.2, repeat: Infinity, delay: offset * 2.2 }}
                      />
                    ))}

                    {/* Dome-Shaped Diaphragm Flattening Downward on Inspiration */}
                    <path
                      d={`M 106 196 Q 200 ${154 + phase * 28} 294 196`}
                      fill="none"
                      stroke="#f43f5e"
                      strokeWidth="9"
                      strokeLinecap="round"
                    />
                    <text x="16" y="26" fill="#5eead4" fontSize="9" fontFamily="monospace">
                      PULMONARY &amp; DIAPHRAGM EXCURSION
                    </text>
                  </g>
                </g>
              )}

              {/* ==================== SPECIMEN 3: HEART & VALVE MECHANICS ==================== */}
              {specimen === 'cardiac-valves' && (
                <g>
                  {/* Surface Pericardium & Coronary Vessels (Right of Divider) */}
                  <g clipPath="url(#surfaceSkinClip)">
                    <g
                      transform={`translate(200 130) scale(${1 - phase * 0.06}) translate(-200 -130)`}
                    >
                      <path
                        d="M 196 68 C 148 64, 124 104, 134 150 C 144 192, 198 214, 214 218 C 240 202, 272 162, 264 114 C 258 80, 232 66, 196 68 Z"
                        fill="url(#muscleTissueGrad)"
                        stroke="#fda4af"
                        strokeWidth="1.6"
                      />
                      {/* LAD Coronary Artery */}
                      <path
                        d="M 198 86 Q 204 134 212 198 M 204 128 L 236 146"
                        fill="none"
                        stroke="#fb7185"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                    </g>
                    <text x="272" y="26" fill="#fda4af" fontSize="9" fontFamily="monospace">
                      EPICARDIAL SURFACE
                    </text>
                  </g>

                  {/* Deep 4-Chamber Cutaway & Moving Valves (Left of Divider) */}
                  <g clipPath="url(#deepCutawayClip)">
                    {/* Aortic Arch */}
                    <path
                      d="M 188 86 C 184 36, 238 30, 242 74 L 222 76 C 218 52, 204 54, 206 86 Z"
                      fill="#b91c1c"
                      stroke="#fca5a5"
                      strokeWidth="1.4"
                    />
                    {/* Contracting Ventricular Chambers */}
                    <g
                      transform={`translate(200 136) scale(${1 - phase * 0.08}, ${1 - phase * 0.06}) translate(-200 -136)`}
                    >
                      <path
                        d="M 196 70 C 148 66, 126 106, 136 152 C 146 192, 198 212, 214 216 C 240 200, 270 162, 262 116 C 256 82, 232 68, 196 70 Z"
                        fill="#7f1d1d"
                        stroke="#fb7185"
                        strokeWidth="2"
                      />
                      {/* Right & Left Ventricular Cavities */}
                      <path d="M 152 122 C 148 156, 174 186, 192 190 L 194 122 Z" fill="#1e3a8a" fillOpacity="0.85" />
                      <path d="M 206 122 L 208 194 C 234 182, 250 152, 246 122 Z" fill="#be123c" fillOpacity="0.9" />
                      {/* Interventricular Septum */}
                      <rect x="194" y="114" width="12" height="82" rx="5" fill="#991b1b" />

                      {/* Dynamic Mitral Valve Leaflets (Open in Diastole, Snapped Closed in Systole) */}
                      <line
                        x1="208"
                        y1="118"
                        x2={224}
                        y2={118 + (1 - phase) * 14}
                        stroke="#f8fafc"
                        strokeWidth="3.2"
                        strokeLinecap="round"
                      />
                      <line
                        x1="244"
                        y1="118"
                        x2={228}
                        y2={118 + (1 - phase) * 14}
                        stroke="#f8fafc"
                        strokeWidth="3.2"
                        strokeLinecap="round"
                      />
                    </g>
                    <text x="16" y="26" fill="#5eead4" fontSize="9" fontFamily="monospace">
                      4-CHAMBER VALVULAR CUTAWAY
                    </text>
                  </g>
                </g>
              )}

              {/* Interactive Tissue-Map Sweep Curtain Line */}
              <line
                x1={tissueSweep * 4}
                y1="0"
                x2={tissueSweep * 4}
                y2="245"
                stroke="#2dd4bf"
                strokeWidth="2"
                strokeDasharray="4 3"
              />
              <circle cx={tissueSweep * 4} cy="122" r="8" fill="#0f766e" stroke="#5eead4" strokeWidth="1.6" />
              <text
                x={tissueSweep * 4}
                y="125"
                textAnchor="middle"
                fill="#ffffff"
                fontSize="8"
                fontFamily="monospace"
                fontWeight="700"
              >
                ↔
              </text>

              {/* Clickable Anatomical Structure Hotspots */}
              {hotspots.map((spot, idx) => {
                const active = spot.id === activeHotspot.id;
                return (
                  <g
                    key={spot.id}
                    onClick={() => setSelectedHotspotId(spot.id)}
                    className="cursor-pointer"
                  >
                    <motion.circle
                      cx={spot.x}
                      cy={spot.y}
                      r={active ? 11 : 8}
                      fill={active ? '#14b8a6' : '#0f172a'}
                      fillOpacity={active ? 0.35 : 0.6}
                      stroke={active ? '#5eead4' : '#cbd5e1'}
                      strokeWidth="1.5"
                      animate={active ? { scale: [1, 1.18, 1] } : { scale: 1 }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                      style={{ transformOrigin: `${spot.x}px ${spot.y}px` }}
                    />
                    <text
                      x={spot.x}
                      y={spot.y + 3.5}
                      textAnchor="middle"
                      fill="#ffffff"
                      fontSize="9"
                      fontFamily="monospace"
                      fontWeight="700"
                    >
                      {idx + 1}
                    </text>
                  </g>
                );
              })}
            </svg>
              </div>
            </div>
          </div>

          {/* Interactive Sliders: Joint / Cycle Scrub + Tissue-Map Depth Curtain */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xl bg-slate-900 border border-slate-800 text-xs">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between font-mono">
                <span className="text-slate-300 flex items-center gap-1.5">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-teal-400" />
                  {specimen === 'elbow-biceps'
                    ? `Elbow Flexion: ${elbowAngleDeg}°`
                    : specimen === 'elbow-triceps'
                    ? `Elbow Extension: ${tricepsAngleDeg}°`
                    : specimen === 'ankle-achilles'
                    ? `Plantarflexion: ${ankleAngleDeg}°`
                    : specimen === 'thorax-breathing'
                    ? `Inspiration: ${Math.round(phase * 100)}%`
                    : `Cardiac Phase: ${Math.round(phase * 100)}%`}
                </span>
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-teal-300 font-semibold"
                >
                  {playing ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                  {playing ? 'Pause' : 'Play'}
                </button>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(phase * 100)}
                onChange={(e) => {
                  setPlaying(false);
                  setPhase(Number(e.target.value) / 100);
                }}
                aria-label="Drag joint or physiological cycle"
                className="w-full accent-teal-500"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between font-mono">
                <span className="text-slate-300">Skin-to-Bone Layer Slider</span>
                <span className="text-teal-300 font-bold tabular-nums">{tissueSweep}%</span>
              </div>
              <input
                type="range"
                min={8}
                max={92}
                value={tissueSweep}
                onChange={(e) => setTissueSweep(Number(e.target.value))}
                aria-label="Slide tissue map depth divider"
                className="w-full accent-sky-400"
              />
            </div>
          </div>
          {/* Easy Bottom Step-by-Step Navigation Bar */}
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              disabled={guidedStepIndex === 0}
              onClick={() => applyGuidedStep(guidedStepIndex - 1)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-700 text-slate-200 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              Prev
            </button>

            <div className="flex flex-wrap items-center gap-1">
              {guidedSteps.map((st, idx) => (
                <button
                  key={st.step}
                  type="button"
                  onClick={() => applyGuidedStep(idx)}
                  className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                    guidedStepIndex === idx
                      ? 'bg-teal-700 text-white'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {st.step}. {st.shortTitle}
                </button>
              ))}
            </div>

            {guidedStepIndex < guidedSteps.length - 1 ? (
              <button
                type="button"
                onClick={() => applyGuidedStep(guidedStepIndex + 1)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-teal-600 hover:bg-teal-500 text-white transition-colors"
              >
                Next Step
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => applyGuidedStep(0)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-teal-300 border border-teal-700 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Restart
              </button>
            )}
          </div>
        </div>

        {/* Right Guided Step & Biomechanical Readout + Structure Inspector */}
        <div className="lg:col-span-5 space-y-3">
          {/* Synchronized Guided Step Card */}
          <div className="p-3.5 rounded-xl bg-teal-950/50 border border-teal-800/80 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-teal-300">{activeGuidedStep.title}</p>
              <span className="text-[10px] font-mono text-teal-400">
                {guidedStepIndex + 1} / {guidedSteps.length}
              </span>
            </div>
            <p className="text-xs text-slate-200 leading-relaxed">{activeGuidedStep.summary}</p>
          </div>
          {/* Live Measured Biomechanics Strip */}
          <div className="grid grid-cols-3 gap-2 text-xs font-mono">
            {specimen === 'elbow-biceps' ? (
              <>
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <p className="text-[10px] text-slate-400">JOINT ANGLE</p>
                  <p className="text-base font-bold text-teal-300 tabular-nums">{elbowAngleDeg}°</p>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <p className="text-[10px] text-slate-400">LEVER ARM</p>
                  <p className="text-base font-bold text-sky-300 tabular-nums">{leverArmCm} cm</p>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <p className="text-[10px] text-slate-400">SHORTENING</p>
                  <p className="text-base font-bold text-rose-300 tabular-nums">{muscleShorteningMm} mm</p>
                </div>
              </>
            ) : specimen === 'elbow-triceps' ? (
              <>
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <p className="text-[10px] text-slate-400">ANGLE (83–163°)</p>
                  <p className="text-base font-bold text-teal-300 tabular-nums">{tricepsAngleDeg}°</p>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <p className="text-[10px] text-slate-400">LEVER · LOAD</p>
                  <p className="text-sm font-bold text-sky-300 tabular-nums">{tricepsLeverCm}cm · {tricepsLoadRatio}×</p>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <p className="text-[10px] text-slate-400">SHORTENING</p>
                  <p className="text-base font-bold text-rose-300 tabular-nums">{tricepsShorteningMm} mm</p>
                </div>
              </>
            ) : specimen === 'ankle-achilles' ? (
              <>
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <p className="text-[10px] text-slate-400">ANKLE · HEEL</p>
                  <p className="text-sm font-bold text-teal-300 tabular-nums">{ankleAngleDeg}° · {heelRiseMm}mm</p>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <p className="text-[10px] text-slate-400">LEVER · LOAD</p>
                  <p className="text-sm font-bold text-sky-300 tabular-nums">{achillesLeverCm}cm · {achillesLoadBw}×BW</p>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <p className="text-[10px] text-slate-400">SHORTENING</p>
                  <p className="text-base font-bold text-rose-300 tabular-nums">{achillesShorteningMm} mm</p>
                </div>
              </>
            ) : specimen === 'thorax-breathing' ? (
              <>
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <p className="text-[10px] text-slate-400">DIAPHRAGM</p>
                  <p className="text-base font-bold text-rose-300 tabular-nums">-{diaphragmDropCm} cm</p>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <p className="text-[10px] text-slate-400">PLEURAL P</p>
                  <p className="text-base font-bold text-sky-300 tabular-nums">{pleuralPressure}</p>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <p className="text-[10px] text-slate-400">TIDAL VOL</p>
                  <p className="text-base font-bold text-teal-300 tabular-nums">{tidalVolMl} mL</p>
                </div>
              </>
            ) : (
              <>
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <p className="text-[10px] text-slate-400">LV PRESSURE</p>
                  <p className="text-base font-bold text-rose-300 tabular-nums">{lvPressureMmHg}</p>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <p className="text-[10px] text-slate-400">EJECTION</p>
                  <p className="text-base font-bold text-teal-300 tabular-nums">62%</p>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <p className="text-[10px] text-slate-400">SOUNDS</p>
                  <p className="text-xs font-bold text-amber-300 mt-1">
                    {phase > 0.25 && phase < 0.7 ? 'S1 Lub' : 'S2 Dub'}
                  </p>
                </div>
              </>
            )}
          </div>

          {specimen === 'cardiac-valves' && (
            <p className="text-[11px] font-mono text-teal-300 px-1">{valvePhaseLabel}</p>
          )}

          {/* Structure Selector Buttons */}
          <div className="flex flex-wrap gap-1.5">
            {hotspots.map((spot, idx) => (
              <button
                key={spot.id}
                type="button"
                onClick={() => setSelectedHotspotId(spot.id)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  spot.id === activeHotspot.id
                    ? 'bg-teal-700 border-teal-500 text-white'
                    : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-teal-600'
                }`}
              >
                {idx + 1}. {spot.label}
              </button>
            ))}
          </div>

          {/* Active Hotspot Anatomical, How It Works & Next Step Button */}
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
            <div>
              <p className="font-mono text-[11px] text-teal-400">{activeHotspot.structureType}</p>
              <h4 className="text-sm font-bold text-white mt-0.5">{activeHotspot.label}</h4>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-0.5">
                How It Works
              </p>
              <p className="text-slate-200 leading-relaxed">{activeHotspot.biomechanics}</p>
            </div>
            <div className="pt-2 border-t border-slate-800 text-teal-200 leading-relaxed">
              <span className="font-semibold text-teal-400">Information &amp; Bedside Link: </span>
              {activeHotspot.nursingPearl}
            </div>
            <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2">
              <span className="text-[11px] font-mono text-slate-400">
                Step {guidedStepIndex + 1} of {guidedSteps.length}
              </span>
              {guidedStepIndex < guidedSteps.length - 1 ? (
                <button
                  type="button"
                  onClick={() => applyGuidedStep(guidedStepIndex + 1)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-teal-600 hover:bg-teal-500 text-white transition-colors"
                >
                  Next Step
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => applyGuidedStep(0)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-teal-300 border border-teal-700 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Restart Steps
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
