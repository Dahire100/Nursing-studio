import React, { useState } from 'react';
import { motion } from 'motion/react';
import { PracticeLab } from '../../types/education';
import { LiveBedsideMonitor, MonitorRhythm } from '../animations/LiveBedsideMonitor';
import { RealisticBodyPhysiologySim } from '../animations/RealisticBodyPhysiologySim';
import { DrugActionPharmacologySim } from '../animations/DrugActionPharmacologySim';
import { TopicMatchedAnimationStage } from '../animations/TopicMatchedAnimationStage';
import { InteractiveAnatomyBiomechanics } from '../animations/InteractiveAnatomyBiomechanics';
import {
  CprEmergencyVisualizer,
  HandHygienePpeVisualizer,
  InjectionTechniqueVisualizer,
  IvDripRateVisualizer,
  MedicationRightsVisualizer,
  PulseCheckVisualizer,
} from '../procedures';

interface LabVisualStageProps {
  lab: PracticeLab;
}

export const LabVisualStage: React.FC<LabVisualStageProps> = ({ lab }) => {
  const [vitalSubMode, setVitalSubMode] = useState<'pulse' | 'monitor'>('pulse');
  const [injectionSubMode, setInjectionSubMode] = useState<'injection' | 'iv-drip'>('injection');
  const [medSubMode, setMedSubMode] = useState<'syringe-mar' | 'drug-receptor'>('syringe-mar');
  const [maternalSubMode, setMaternalSubMode] = useState<'uterus' | 'ctg'>('uterus');
  const [anatomySubMode, setAnatomySubMode] = useState<'dissection' | 'physiology'>('dissection');
  const [cuffPressure, setCuffPressure] = useState(145);
  const [ctgPattern, setCtgPattern] = useState<'normal' | 'early' | 'variable' | 'late'>('normal');
  const [apgar, setApgar] = useState({ a: 2, p: 2, g: 2, ac: 2, r: 2 });
  const [ecgRhythm, setEcgRhythm] = useState<MonitorRhythm>('NSR');
  const [o2Device, setO2Device] = useState<'NC' | 'MASK' | 'NRB'>('NC');
  const [gcs, setGcs] = useState({ eye: 4, verbal: 5, motor: 6 });
  const [penlightOn, setPenlightOn] = useState(false);
  const [ioValues, setIoValues] = useState({ iv: 1200, oral: 600, urine: 1150, drain: 150 });
  const [selectedBin, setSelectedBin] = useState<'yellow' | 'red' | 'white' | 'blue'>('yellow');

  // 1. VITAL SIGNS LAB — PulseCheckVisualizer + Live Canvas Monitor & BP Cuff
  if (lab.labType === 'vital-signs') {
    const v = lab.clinicalScenario.vitalsSnapshot || {
      tempC: 38.4,
      hr: 108,
      rr: 24,
      bp: '138/86',
      spo2: 94,
    };
    const korotkoffActive = cuffPressure <= 138 && cuffPressure >= 86;
    const korotkoffState =
      cuffPressure > 138
        ? 'Brachial artery occluded — No Korotkoff sounds audible'
        : korotkoffActive
        ? 'THUMP · Korotkoff sounds audible (Systolic 138 → Diastolic 86 mmHg)'
        : 'Below Diastolic (86 mmHg) — Laminar flow restored, silence';

    return (
      <div className="space-y-3">
        <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setVitalSubMode('pulse')}
            className={`px-3 py-1.5 rounded-md transition-colors ${
              vitalSubMode === 'pulse'
                ? 'bg-teal-700 text-white'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Animated Pulse Check Trainer
          </button>
          <button
            type="button"
            onClick={() => setVitalSubMode('monitor')}
            className={`px-3 py-1.5 rounded-md transition-colors ${
              vitalSubMode === 'monitor'
                ? 'bg-teal-700 text-white'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Live Telemetry &amp; BP Cuff
          </button>
        </div>

        {vitalSubMode === 'pulse' ? (
          <PulseCheckVisualizer />
        ) : (
          <div className="space-y-3">
            <LiveBedsideMonitor
              hr={v.hr}
              rr={v.rr}
              spo2={v.spo2}
              bp={`${v.bp} mmHg`}
              temp={`${v.tempC} °C`}
              statusLabel="Live Vital Signs Telemetry"
              statusTone={v.spo2 < 95 || v.hr > 100 ? 'caution' : 'nominal'}
              compact
            />

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                <span className="text-slate-300">INTERACTIVE SPHYGMOMANOMETER &amp; KOROTKOFF SOUNDS</span>
                <span className="text-amber-300 font-bold tabular-nums">{cuffPressure} mmHg</span>
              </div>

              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min={50}
                  max={180}
                  value={cuffPressure}
                  onChange={(e) => setCuffPressure(Number(e.target.value))}
                  aria-label="Manual blood pressure cuff pressure"
                  className="flex-1 accent-teal-500"
                />
                <div className="flex items-end gap-1 h-7 w-16 justify-center">
                  {[0.5, 1, 0.7, 0.9, 0.4].map((scale, i) => (
                    <motion.span
                      key={i}
                      className={`w-1.5 rounded-full ${korotkoffActive ? 'bg-emerald-400' : 'bg-slate-700'}`}
                      animate={korotkoffActive ? { height: [6, 26 * scale, 6] } : { height: 5 }}
                      transition={{ duration: 0.55, repeat: Infinity, delay: i * 0.08 }}
                    />
                  ))}
                </div>
              </div>
              <p className={`text-xs font-medium ${korotkoffActive ? 'text-emerald-300' : 'text-slate-400'}`}>
                {korotkoffState}
              </p>
            </div>
          </div>
        )}
      </div>
    );
  }

  // 2. INJECTION & IV THERAPY LAB — Full InjectionTechniqueVisualizer + IvDripRateVisualizer
  if (lab.labType === 'injection-iv') {
    return (
      <div className="space-y-3">
        <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setInjectionSubMode('injection')}
            className={`px-3 py-1.5 rounded-md transition-colors ${
              injectionSubMode === 'injection'
                ? 'bg-teal-700 text-white'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Injection Techniques (IM · SC · ID · IV)
          </button>
          <button
            type="button"
            onClick={() => setInjectionSubMode('iv-drip')}
            className={`px-3 py-1.5 rounded-md transition-colors ${
              injectionSubMode === 'iv-drip'
                ? 'bg-teal-700 text-white'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            IV Drip Rate &amp; Roller Clamp Lab
          </button>
        </div>

        {injectionSubMode === 'injection' ? (
          <InjectionTechniqueVisualizer />
        ) : (
          <IvDripRateVisualizer />
        )}
      </div>
    );
  }

  // 3. FIRST AID & EMERGENCY LAB — Full CprEmergencyVisualizer
  if (lab.labType === 'first-aid-emergency') {
    return <CprEmergencyVisualizer />;
  }

  // 4. MEDICATION ADMIN LAB — Syringe & Barcode MAR + Molecular Drug Receptor Action
  if (lab.labType === 'medication-admin') {
    return (
      <div className="space-y-3">
        <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setMedSubMode('syringe-mar')}
            className={`px-3 py-1.5 rounded-md transition-colors ${
              medSubMode === 'syringe-mar'
                ? 'bg-teal-700 text-white'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Syringe Draw &amp; Barcode MAR
          </button>
          <button
            type="button"
            onClick={() => setMedSubMode('drug-receptor')}
            className={`px-3 py-1.5 rounded-md transition-colors ${
              medSubMode === 'drug-receptor'
                ? 'bg-teal-700 text-white'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            How Medicines Act on Cells
          </button>
        </div>

        {medSubMode === 'syringe-mar' ? (
          <MedicationRightsVisualizer />
        ) : (
          <DrugActionPharmacologySim initialDrug="insulin" />
        )}
      </div>
    );
  }

  // 5. NURSING PROCEDURES LAB — Full HandHygienePpeVisualizer
  if (lab.labType === 'nursing-procedures') {
    return <HandHygienePpeVisualizer />;
  }

  // 6. INFECTION CONTROL LAB — HandHygienePpeVisualizer + BMW Segregation Inspector
  if (lab.labType === 'infection-control') {
    const bins: Record<typeof selectedBin, { title: string; color: string; items: string }> = {
      yellow: {
        title: 'Yellow Bag (Infectious / Anatomical Waste)',
        color: 'bg-amber-400 text-slate-950',
        items: 'Blood-soaked dressings, cotton swabs, anatomical waste, expired cytotoxic medicines.',
      },
      red: {
        title: 'Red Bag (Contaminated Recyclable Plastics)',
        color: 'bg-rose-600 text-white',
        items: 'Used IV tubing, catheters, syringes without needles, uro-bags, disposable contaminated gloves.',
      },
      white: {
        title: 'White Translucent Puncture-Proof Container (Sharps)',
        color: 'bg-slate-200 text-slate-950',
        items: 'Needles, scalpels, lancets, fixed-needle syringes — never recap or overfill past 3/4 mark.',
      },
      blue: {
        title: 'Blue Cardboard Box / Puncture-Proof (Glassware)',
        color: 'bg-sky-600 text-white',
        items: 'Broken/discarded glass ampoules, non-cytotoxic medicine vials, metallic implants.',
      },
    };
    const b = bins[selectedBin];
    return (
      <div className="space-y-4">
        <HandHygienePpeVisualizer />
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-4 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400">
            Biomedical Waste (BMW) Segregation Inspector
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {(['yellow', 'red', 'white', 'blue'] as const).map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => setSelectedBin(color)}
                className={`py-2 px-3 rounded-lg text-xs font-bold capitalize border transition-all ${
                  selectedBin === color
                    ? `${bins[color].color} border-slate-900 dark:border-white`
                    : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                }`}
              >
                {color} Bin
              </button>
            ))}
          </div>
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs space-y-1">
            <p className="font-semibold text-slate-900 dark:text-slate-100">{b.title}</p>
            <p className="text-slate-600 dark:text-slate-300">{b.items}</p>
          </div>
        </div>
      </div>
    );
  }

  // 7. MATERNAL NURSING LAB — Live Animated CTG Fetal Heart Rate Strip
  if (lab.labType === 'maternal-nursing') {
    const ctgInfo: Record<typeof ctgPattern, { label: string; fhr: number; cause: string; action: string; path: string }> = {
      normal: {
        label: 'Reassuring Baseline (135 bpm, Moderate Variability)',
        fhr: 135,
        cause: 'Well-oxygenated fetus with intact autonomic nervous system.',
        action: 'Continue routine partograph & maternal-fetal monitoring.',
        path: 'M 0 42 Q 40 36 80 44 T 160 40 T 240 42 T 320 38 T 420 42',
      },
      early: {
        label: 'Early Decelerations (Mirror Contraction)',
        fhr: 122,
        cause: 'Benign fetal head compression during active labour.',
        action: 'Reassure mother and monitor normal labour progression.',
        path: 'M 0 38 L 90 38 Q 140 72 190 38 L 280 38 Q 330 72 380 38 L 420 38',
      },
      variable: {
        label: 'Variable Decelerations (Abrupt V/W Drop)',
        fhr: 96,
        cause: 'Umbilical cord compression.',
        action: 'Reposition mother laterally, rule out cord prolapse, IV fluid/O2 per protocol.',
        path: 'M 0 38 L 110 38 L 125 84 L 145 38 L 270 38 L 288 86 L 308 38 L 420 38',
      },
      late: {
        label: 'Late Decelerations (Nadir After Contraction Peak)',
        fhr: 102,
        cause: 'Uteroplacental insufficiency — non-reassuring Category II/III pattern.',
        action: 'Left lateral position, STOP oxytocin immediately, IV bolus, O2, notify OB.',
        path: 'M 0 38 L 135 38 Q 190 80 245 38 L 320 38 Q 370 80 415 38',
      },
    };
    const c = ctgInfo[ctgPattern];
    return (
      <div className="space-y-3">
        <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setMaternalSubMode('uterus')}
            className={`px-3 py-1.5 rounded-md transition-colors ${
              maternalSubMode === 'uterus'
                ? 'bg-teal-700 text-white'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Gravid Uterus &amp; Fetal Perfusion
          </button>
          <button
            type="button"
            onClick={() => setMaternalSubMode('ctg')}
            className={`px-3 py-1.5 rounded-md transition-colors ${
              maternalSubMode === 'ctg'
                ? 'bg-teal-700 text-white'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Live CTG Fetal Heart Strip
          </button>
        </div>

        {maternalSubMode === 'uterus' ? (
          <TopicMatchedAnimationStage
            courseId="nur-10"
            lessonTitle="Antenatal & Labour Uteroplacental Perfusion"
            diagramKind="maternal-labour"
          />
        ) : (
      <div className="rounded-xl border border-slate-800 bg-slate-950 text-slate-100 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <motion.span
              className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block"
              animate={{ scale: [1, 1.5, 1] }}
              transition={{ duration: 60 / c.fhr, repeat: Infinity }}
            />
            <span className="text-xs font-mono text-rose-300 font-bold">
              LIVE CTG MONITOR · FHR {c.fhr} bpm
            </span>
          </div>
          <div className="flex flex-wrap gap-1">
            {(['normal', 'early', 'variable', 'late'] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setCtgPattern(p)}
                className={`px-2.5 py-1 rounded text-xs font-semibold capitalize ${
                  ctgPattern === p ? 'bg-teal-600 text-white' : 'bg-slate-800 text-slate-300'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
        <svg viewBox="0 0 420 100" className="w-full h-24 rounded-lg bg-slate-900 border border-slate-800">
          <line x1="0" y1="25" x2="420" y2="25" strokeDasharray="3 3" stroke="#334155" />
          <line x1="0" y1="55" x2="420" y2="55" strokeDasharray="3 3" stroke="#334155" />
          <motion.path
            key={ctgPattern}
            d={c.path}
            fill="none"
            strokeWidth="2.5"
            stroke={ctgPattern === 'normal' ? '#34d399' : ctgPattern === 'early' ? '#38bdf8' : '#fb7185'}
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
          />
        </svg>
        <div className="text-xs space-y-1">
          <p className="font-semibold text-white">{c.label}</p>
          <p className="text-slate-400">Physiology: {c.cause}</p>
          <p className="text-teal-300 font-medium">Priority Action: {c.action}</p>
        </div>
      </div>
        )}
      </div>
    );
  }

  // 8. PEDIATRIC NURSING LAB — Live Animated APGAR Monitor
  if (lab.labType === 'pediatric-nursing') {
    const total = apgar.a + apgar.p + apgar.g + apgar.ac + apgar.r;
    const status =
      total >= 7
        ? '● Normal newborn transition (7–10) — Warm, dry, skin-to-skin & early breastfeeding.'
        : total >= 4
        ? '▲ Moderately depressed (4–6) — Tactile stimulation, clear airway, PPV readiness.'
        : '▲ Severely depressed (0–3) — Immediate neonatal resuscitation (NRP protocol).';
    const fields: { key: keyof typeof apgar; label: string }[] = [
      { key: 'a', label: 'Appearance' },
      { key: 'p', label: 'Pulse' },
      { key: 'g', label: 'Grimace' },
      { key: 'ac', label: 'Activity' },
      { key: 'r', label: 'Respiration' },
    ];
    return (
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400">
            Interactive Newborn APGAR Vital Simulator
          </p>
          <div className="flex items-center gap-2 font-mono text-sm font-bold tabular-nums">
            <motion.span
              className={`w-3 h-3 rounded-full ${
                total >= 7 ? 'bg-emerald-500' : total >= 4 ? 'bg-amber-500' : 'bg-rose-600'
              }`}
              animate={{ scale: [1, 1.45, 1] }}
              transition={{ duration: apgar.p === 2 ? 0.45 : apgar.p === 1 ? 0.85 : 1.8, repeat: Infinity }}
            />
            <span className="text-slate-900 dark:text-slate-100">APGAR: {total} / 10</span>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {fields.map((f) => (
            <div key={f.key} className="p-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <p className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5">{f.label}</p>
              <div className="flex gap-1">
                {[0, 1, 2].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setApgar((prev) => ({ ...prev, [f.key]: val }))}
                    className={`flex-1 py-1 rounded text-xs font-mono font-semibold ${
                      apgar[f.key] === val
                        ? 'bg-teal-700 text-white'
                        : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <motion.div
            className={`h-full ${total >= 7 ? 'bg-emerald-500' : total >= 4 ? 'bg-amber-500' : 'bg-rose-600'}`}
            animate={{ width: `${(total / 10) * 100}%` }}
            transition={{ type: 'spring', stiffness: 120 }}
          />
        </div>
        <p className="text-xs text-slate-700 dark:text-slate-300 font-medium">{status}</p>
      </div>
    );
  }

  // 9. CRITICAL CARE LAB — LiveBedsideMonitor + O2 Delivery Devices
  if (lab.labType === 'critical-care') {
    const o2Meta: Record<typeof o2Device, { name: string; flow: string; fio2: string }> = {
      NC: { name: 'Nasal Cannula', flow: '1–6 L/min', fio2: '24%–44% FiO2' },
      MASK: { name: 'Simple Face Mask', flow: '6–10 L/min', fio2: '35%–55% FiO2' },
      NRB: { name: 'Non-Rebreather Mask', flow: '10–15 L/min', fio2: '80%–95% FiO2' },
    };
    const hrForRhythm =
      ecgRhythm === 'VT' ? 168 : ecgRhythm === 'AFIB' ? 116 : ecgRhythm === 'STEMI' ? 98 : 74;

    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400">
            Select Live ICU Telemetry Rhythm
          </span>
          <div className="flex flex-wrap gap-1">
            {(['NSR', 'AFIB', 'STEMI', 'VT', 'VF', 'ASYSTOLE'] as MonitorRhythm[]).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setEcgRhythm(k)}
                className={`px-2.5 py-1 rounded text-xs font-mono font-semibold border ${
                  ecgRhythm === k
                    ? 'bg-emerald-700 border-emerald-700 text-white'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                {k}
              </button>
            ))}
          </div>
        </div>

        <LiveBedsideMonitor
          hr={hrForRhythm}
          rr={ecgRhythm === 'NSR' ? 16 : 26}
          spo2={o2Device === 'NRB' ? 98 : o2Device === 'MASK' ? 94 : 91}
          bp={ecgRhythm === 'VF' || ecgRhythm === 'ASYSTOLE' ? '0/0 mmHg' : '104/66 mmHg'}
          temp="37.1 °C"
          rhythm={ecgRhythm}
          statusLabel={
            ecgRhythm === 'VF' || ecgRhythm === 'VT'
              ? 'SHOCKABLE ARREST / CHECK PULSE'
              : ecgRhythm === 'ASYSTOLE'
              ? 'NON-SHOCKABLE — START CPR'
              : ecgRhythm === 'STEMI'
              ? 'ST ELEVATION — ACTIVATE CATH LAB'
              : `ICU Telemetry: ${ecgRhythm}`
          }
          statusTone={
            ecgRhythm === 'NSR' ? 'nominal' : ecgRhythm === 'AFIB' ? 'caution' : 'alert'
          }
        />

        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex gap-1.5">
            {(['NC', 'MASK', 'NRB'] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setO2Device(d)}
                className={`px-2.5 py-1 rounded font-semibold ${
                  o2Device === d
                    ? 'bg-teal-700 text-white'
                    : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                {o2Meta[d].name}
              </button>
            ))}
          </div>
          <span className="font-mono text-teal-800 dark:text-teal-300 font-semibold">
            {o2Meta[o2Device].flow} · {o2Meta[o2Device].fio2}
          </span>
        </div>
      </div>
    );
  }

  // 10. PATIENT ASSESSMENT LAB — Animated Pupillary Light Reflex (PERRLA) + GCS
  if (lab.labType === 'patient-assessment') {
    const gcsTotal = gcs.eye + gcs.verbal + gcs.motor;
    const pupilRadius = penlightOn ? (gcsTotal <= 8 ? 11 : 6) : 12;
    return (
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400">
            Animated Neurologic Pupil Reflex &amp; GCS Evaluator
          </p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setPenlightOn((v) => !v)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                penlightOn
                  ? 'bg-amber-400 border-amber-500 text-slate-950'
                  : 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200'
              }`}
            >
              {penlightOn ? '✦ Penlight ON' : 'Test Pupil Light Reflex'}
            </button>
            <span className="font-mono text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              GCS {gcsTotal}/15
            </span>
          </div>
        </div>

        <div className="flex items-center justify-center gap-8 p-3 rounded-xl bg-slate-950 border border-slate-800">
          {['LEFT (OS)', 'RIGHT (OD)'].map((eyeLabel) => (
            <div key={eyeLabel} className="text-center space-y-1">
              <svg viewBox="0 0 80 50" className="w-24 h-14">
                <ellipse cx="40" cy="25" rx="34" ry="20" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.5" />
                <circle cx="40" cy="25" r="15" fill="#0f766e" />
                <motion.circle
                  cx="40"
                  cy="25"
                  animate={{ r: pupilRadius }}
                  transition={{ duration: 0.25 }}
                  fill="#020617"
                />
                <circle cx="35" cy="20" r="2.2" fill="#ffffff" fillOpacity="0.85" />
              </svg>
              <p className="text-[10px] font-mono text-slate-400">{eyeLabel}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <label className="space-y-1">
            <span className="font-semibold text-slate-700 dark:text-slate-300">Eye Opening (1–4)</span>
            <select
              value={gcs.eye}
              onChange={(e) => setGcs((p) => ({ ...p, eye: Number(e.target.value) }))}
              className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
            >
              <option value={4}>4 — Spontaneous</option>
              <option value={3}>3 — To verbal</option>
              <option value={2}>2 — To pain</option>
              <option value={1}>1 — None</option>
            </select>
          </label>
          <label className="space-y-1">
            <span className="font-semibold text-slate-700 dark:text-slate-300">Verbal (1–5)</span>
            <select
              value={gcs.verbal}
              onChange={(e) => setGcs((p) => ({ ...p, verbal: Number(e.target.value) }))}
              className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
            >
              <option value={5}>5 — Oriented</option>
              <option value={4}>4 — Confused</option>
              <option value={3}>3 — Inappropriate</option>
              <option value={2}>2 — Incomprehensible</option>
              <option value={1}>1 — None</option>
            </select>
          </label>
          <label className="space-y-1">
            <span className="font-semibold text-slate-700 dark:text-slate-300">Motor (1–6)</span>
            <select
              value={gcs.motor}
              onChange={(e) => setGcs((p) => ({ ...p, motor: Number(e.target.value) }))}
              className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
            >
              <option value={6}>6 — Obeys commands</option>
              <option value={5}>5 — Localizes pain</option>
              <option value={4}>4 — Normal flexion</option>
              <option value={3}>3 — Decorticate</option>
              <option value={2}>2 — Decerebrate</option>
              <option value={1}>1 — None</option>
            </select>
          </label>
        </div>
      </div>
    );
  }

  // 11. NURSING DOCUMENTATION LAB — Animated 24-Hour I&O Fluid Balance Tanks
  if (lab.labType === 'nursing-documentation') {
    const intake = ioValues.iv + ioValues.oral;
    const output = ioValues.urine + ioValues.drain;
    const balance = intake - output;
    const maxScale = Math.max(2500, intake, output);

    return (
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-4 space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400">
            Animated 24-Hour Intake &amp; Output Fluid Tank
          </p>
          <span
            className={`font-mono text-sm font-bold tabular-nums ${
              balance >= 0 ? 'text-teal-700 dark:text-teal-400' : 'text-amber-700 dark:text-amber-400'
            }`}
          >
            Net Balance: {balance >= 0 ? `+${balance}` : balance} mL
          </span>
        </div>

        <div className="grid grid-cols-2 gap-4 p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-slate-200">
          <div className="space-y-1.5">
            <div className="flex justify-between">
              <span className="text-sky-300">TOTAL INTAKE</span>
              <span className="tabular-nums">{intake} mL</span>
            </div>
            <div className="h-5 rounded bg-slate-900 overflow-hidden border border-slate-800">
              <motion.div
                className="h-full bg-sky-500"
                animate={{ width: `${Math.min(100, (intake / maxScale) * 100)}%` }}
                transition={{ type: 'spring', stiffness: 120 }}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between">
              <span className="text-amber-300">TOTAL OUTPUT</span>
              <span className="tabular-nums">{output} mL</span>
            </div>
            <div className="h-5 rounded bg-slate-900 overflow-hidden border border-slate-800">
              <motion.div
                className="h-full bg-amber-500"
                animate={{ width: `${Math.min(100, (output / maxScale) * 100)}%` }}
                transition={{ type: 'spring', stiffness: 120 }}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          {(
            [
              ['iv', 'IV Fluids (mL)'],
              ['oral', 'Oral Intake (mL)'],
              ['urine', 'Urine Output (mL)'],
              ['drain', 'Drain / Emesis (mL)'],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="space-y-1">
              <span className="text-slate-600 dark:text-slate-400">{label}</span>
              <input
                type="number"
                value={ioValues[key]}
                onChange={(e) =>
                  setIoValues((prev) => ({
                    ...prev,
                    [key]: Math.max(0, Number(e.target.value) || 0),
                  }))
                }
                className="w-full px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono text-slate-900 dark:text-slate-100"
              />
            </label>
          ))}
        </div>
      </div>
    );
  }

  // 12. ANATOMY LAB — Interactive Joint & Tissue Dissection + Human Organ Physiology Simulator
  return (
    <div className="space-y-3">
      <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-1 text-xs font-semibold">
        <button
          type="button"
          onClick={() => setAnatomySubMode('dissection')}
          className={`px-3 py-1.5 rounded-md transition-colors ${
            anatomySubMode === 'dissection'
              ? 'bg-teal-700 text-white'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          Joint &amp; Tissue-Map Dissection
        </button>
        <button
          type="button"
          onClick={() => setAnatomySubMode('physiology')}
          className={`px-3 py-1.5 rounded-md transition-colors ${
            anatomySubMode === 'physiology'
              ? 'bg-teal-700 text-white'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          Heart, Coronary &amp; Lung Physiology
        </button>
      </div>

      {anatomySubMode === 'dissection' ? (
        <InteractiveAnatomyBiomechanics initialSpecimen="elbow-biceps" />
      ) : (
        <RealisticBodyPhysiologySim
          initialFocus="full-body"
          title="Interactive Human Body · Heart, Coronary & Bronchial Physiology"
        />
      )}
    </div>
  );
};
