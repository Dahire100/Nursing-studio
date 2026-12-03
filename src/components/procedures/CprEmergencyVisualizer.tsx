import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Activity, HeartPulse, Pause, Play, RotateCcw } from 'lucide-react';
import { Stage3DWrapper } from '../animations/Stage3DWrapper';

export const CprEmergencyVisualizer: React.FC = () => {
  const [taps, setTaps] = useState<number[]>([]);
  const [pushCount, setPushCount] = useState<number>(0);
  const [metronomeOn, setMetronomeOn] = useState<boolean>(false);
  const [metronomeBeat, setMetronomeBeat] = useState<number>(0);

  // 110 BPM Guided AHA Metronome
  useEffect(() => {
    if (!metronomeOn) return;
    const intervalMs = Math.round(60000 / 110);
    const id = window.setInterval(() => {
      setMetronomeBeat((b) => b + 1);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [metronomeOn]);

  const handleCompress = () => {
    const now = Date.now();
    setTaps((prev) => [...prev.slice(-7), now]);
    setPushCount((c) => c + 1);
  };

  const measuredBpm = (() => {
    if (taps.length < 2) return 0;
    const span = taps[taps.length - 1] - taps[0];
    if (span <= 0) return 0;
    return Math.round(((taps.length - 1) / span) * 60000);
  })();

  const inTarget = measuredBpm >= 100 && measuredBpm <= 120;
  const cycleCount = pushCount % 30;
  const activeKey = metronomeOn ? `metro-${metronomeBeat}` : `push-${pushCount}`;
  const shouldCompress = metronomeOn ? metronomeBeat > 0 : pushCount > 0;

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950 text-slate-100 overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-800 bg-slate-900/90 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <HeartPulse className="w-4 h-4 text-rose-400" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-100">
            Animated CPR Chest Compression &amp; Cerebral Perfusion Visualizer
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMetronomeOn((m) => !m)}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors ${
              metronomeOn
                ? 'bg-emerald-700 border-emerald-600 text-white'
                : 'bg-slate-800 border-slate-700 text-slate-200 hover:border-teal-500'
            }`}
          >
            {metronomeOn ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3 fill-current" />}
            {metronomeOn ? 'Stop 110 BPM Guide' : 'Play 110 BPM Guide'}
          </button>
          <button
            type="button"
            onClick={() => {
              setTaps([]);
              setPushCount(0);
              setMetronomeOn(false);
            }}
            aria-label="Reset CPR counter"
            className="p-1.5 rounded-md border border-slate-700 bg-slate-900 text-slate-300"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        {/* Left: 3D Anatomical Torso Compression & Brain Perfusion Cross-Section */}
        <Stage3DWrapper className="lg:col-span-7 rounded-xl">
          <svg
            viewBox="0 0 460 190"
            className="w-full h-48 rounded-xl bg-slate-900 border border-slate-800 select-none"
            role="img"
            aria-label="Animated CPR sternum compression squeezing heart and sending blood to brain"
          >
            <text x="14" y="20" fontSize="9.5" fill="#94a3b8" fontFamily="monospace">
              THORACIC COMPRESSION PUMP (TARGET DEPTH 5–6 cm · FULL RECOIL)
            </text>

            {/* Carotid Artery to Brain */}
            <path
              d="M 190 105 C 245 105, 290 70, 365 70"
              fill="none"
              stroke="#be123c"
              strokeWidth="8"
              strokeOpacity="0.4"
              strokeLinecap="round"
            />
            {/* Brain Node */}
            <ellipse cx="395" cy="70" rx="34" ry="24" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
            <text x="395" y="67" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#e0f2fe" fontFamily="monospace">
              CEREBRAL
            </text>
            <text x="395" y="80" textAnchor="middle" fontSize="8.5" fill="#7dd3fc" fontFamily="monospace">
              PERFUSION
            </text>

            {/* Animated Oxygenated Blood Pulse Traveling to Brain on Each Compression */}
            {shouldCompress && (
              <motion.circle
                key={`blood-${activeKey}`}
                r="6"
                fill="#fb7185"
                initial={{ cx: 195, cy: 105, opacity: 1 }}
                animate={{ cx: 375, cy: 70, opacity: 0.15 }}
                transition={{ duration: 0.45, ease: 'easeOut' }}
              />
            )}

            {/* Spine Base */}
            <rect x="44" y="152" width="212" height="18" rx="6" fill="#334155" stroke="#64748b" />
            <text x="150" y="164" textAnchor="middle" fontSize="8.5" fill="#cbd5e1" fontFamily="monospace">
              THORACIC SPINE (RIGID BACKBOARD)
            </text>

            {/* Heart Chambers Squeezed Between Sternum & Spine */}
            <motion.g
              key={`heart-${activeKey}`}
              initial={{ scaleY: shouldCompress ? 0.68 : 1, scaleX: shouldCompress ? 1.18 : 1 }}
              animate={{ scaleY: 1, scaleX: 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 18 }}
              style={{ transformOrigin: '150px 124px' }}
            >
              <ellipse cx="150" cy="124" rx="36" ry="22" fill="#be123c" stroke="#fda4af" strokeWidth="2" />
              <text x="150" y="128" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#fff" fontFamily="monospace">
                HEART
              </text>
            </motion.g>

            {/* Compressing Sternum & Rescuer Hands */}
            <motion.g
              key={`sternum-${activeKey}`}
              initial={{ y: shouldCompress ? 22 : 0 }}
              animate={{ y: 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 18 }}
            >
              <rect x="64" y="76" width="172" height="22" rx="9" fill="#0f766e" stroke="#5eead4" strokeWidth="2" />
              <text x="150" y="90" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#fff" fontFamily="monospace">
                STERNUM (5–6 cm DEPTH)
              </text>
              {/* Downward Force Indicator */}
              <path d="M 150 42 L 150 68 M 142 60 L 150 68 L 158 60" fill="none" stroke="#fbbf24" strokeWidth="2.5" strokeLinecap="round" />
            </motion.g>

            {/* Recoil Quality Note */}
            <text x="395" y="128" textAnchor="middle" fontSize="8.5" fill="#94a3b8" fontFamily="monospace">
              30 COMPRESSIONS : 2 BREATHS
            </text>
            <text x="395" y="144" textAnchor="middle" fontSize="11" fontWeight="700" fill="#34d399" fontFamily="monospace">
              CYCLE: {cycleCount}/30
            </text>
          </svg>
        </Stage3DWrapper>

        {/* Right: Interactive Tactile Compression Pad & Live Metrics */}
        <div className="lg:col-span-5 space-y-4">
          <motion.button
            type="button"
            whileTap={{ scale: 0.93 }}
            onClick={handleCompress}
            className="w-full py-4 px-5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-sm shadow-md flex items-center justify-center gap-2"
          >
            <Activity className="w-4 h-4" />
            Compress Chest (Tap at 100–120/min)
          </motion.button>

          <div className="grid grid-cols-2 gap-3 font-mono">
            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
              <p className="text-[10px] text-slate-400">MEASURED RATE</p>
              <p
                className={`text-2xl font-bold tabular-nums ${
                  measuredBpm === 0
                    ? 'text-slate-400'
                    : inTarget
                    ? 'text-emerald-400'
                    : 'text-amber-300'
                }`}
              >
                {measuredBpm > 0 ? `${measuredBpm}` : '--'} <span className="text-xs">/min</span>
              </p>
            </div>
            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
              <p className="text-[10px] text-slate-400">COMPRESSIONS</p>
              <p className="text-2xl font-bold text-teal-400 tabular-nums">{pushCount}</p>
            </div>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            {measuredBpm === 0
              ? 'Tap the button repeatedly—or press Play 110 BPM Guide—to visualize sternal compression, ventricular ejection, cerebral blood flow, and full elastic chest recoil.'
              : inTarget
              ? '● Optimal AHA cadence (100–120/min). Minimize interruptions to < 10 seconds and allow full chest wall recoil between compressions.'
              : measuredBpm < 100
              ? '▲ Cadence below 100/min — increase compression speed to maintain coronary & cerebral perfusion pressure.'
              : '▲ Cadence above 120/min — excessive rate reduces diastolic ventricular filling and recoil.'}
          </p>
        </div>
      </div>
    </div>
  );
};
