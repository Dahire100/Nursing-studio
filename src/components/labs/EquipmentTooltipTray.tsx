import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Activity,
  Droplets,
  ExternalLink,
  Gauge,
  HeartPulse,
  Info,
  Scissors,
  ShieldCheck,
  Stethoscope,
  Syringe,
  Thermometer,
  Wind,
  Wrench,
  Zap,
} from 'lucide-react';
import { LabType } from '../../types/education';
import { useKnowledgeBase } from '../../context/KnowledgeBaseContext';

export type EquipmentId =
  | 'stethoscope'
  | 'pulse-oximeter'
  | 'ecg-monitor'
  | 'bp-cuff'
  | 'thermometer'
  | 'fetal-doppler'
  | 'sterile-forceps'
  | 'suture-kit'
  | 'iv-pump'
  | 'safety-syringe'
  | 'aed-defib'
  | 'ppe-barrier';

export interface MedicalEquipmentItem {
  id: EquipmentId;
  name: string;
  shortLabel: string;
  group: 'Monitoring' | 'Surgical & Sterile' | 'Infusion & Emergency';
  definition: string;
  keySpec: string;
  bedsideTip: string;
  icon: React.ComponentType<{ className?: string }>;
  accentClass: string;
}

export const MEDICAL_EQUIPMENT: Record<EquipmentId, MedicalEquipmentItem> = {
  stethoscope: {
    id: 'stethoscope',
    name: 'Dual-Head Acoustic Stethoscope',
    shortLabel: 'Stethoscope',
    group: 'Monitoring',
    definition:
      'Acoustic auscultation instrument with a flat diaphragm (high-pitched breath, bowel, and S1/S2 heart sounds) and a concave bell (low-pitched murmurs and S3/S4 gallops).',
    keySpec: 'Apical site: 5th ICS, Left MCL · Count 60s',
    bedsideTip:
      'Clean diaphragm with alcohol wipe between patients and warm it gently before placing directly on skin—never auscultate over clothing.',
    icon: Stethoscope,
    accentClass: 'text-teal-600 dark:text-teal-400',
  },
  'pulse-oximeter': {
    id: 'pulse-oximeter',
    name: 'SpO₂ Pulse Oximeter Sensor',
    shortLabel: 'Pulse Ox',
    group: 'Monitoring',
    definition:
      'Non-invasive optical sensor using red and infrared light absorption through a capillary bed to estimate arterial hemoglobin oxygen saturation.',
    keySpec: 'Normal: 95%–100% (COPD target 88%–92%)',
    bedsideTip:
      'Verify a clean plethysmograph wave before trusting the number; cold fingers, hypotension, or dark nail polish can cause falsely low readings.',
    icon: Wind,
    accentClass: 'text-sky-600 dark:text-sky-400',
  },
  'ecg-monitor': {
    id: 'ecg-monitor',
    name: '5-Lead Cardiac Telemetry Monitor',
    shortLabel: 'ECG Monitor',
    group: 'Monitoring',
    definition:
      'Continuous bedside electrocardiograph recording atrial depolarization (P wave), ventricular contraction (QRS), and repolarization (T wave).',
    keySpec: 'PR 0.12–0.20s · QRS < 0.12s · HR 60–100',
    bedsideTip:
      'Always assess the patient before treating the monitor—loose electrodes mimic ventricular fibrillation. Prep oily skin with dry gauze for crisp adhesion.',
    icon: Activity,
    accentClass: 'text-emerald-600 dark:text-emerald-400',
  },
  'bp-cuff': {
    id: 'bp-cuff',
    name: 'Sphygmomanometer (NIBP Cuff)',
    shortLabel: 'BP Cuff',
    group: 'Monitoring',
    definition:
      'Inflatable pneumatic bladder and pressure manometer that occludes the brachial artery to measure systolic (first Korotkoff tap) and diastolic pressures.',
    keySpec: 'Normal < 120/80 mmHg · Deflate 2–3 mmHg/s',
    bedsideTip:
      'A cuff that is too narrow gives a falsely high BP. Support the patient’s arm at heart level and never place a cuff on an arm with an AV fistula or lymphedema.',
    icon: Gauge,
    accentClass: 'text-indigo-600 dark:text-indigo-400',
  },
  thermometer: {
    id: 'thermometer',
    name: 'Clinical Core / Tympanic Thermometer',
    shortLabel: 'Thermometer',
    group: 'Monitoring',
    definition:
      'Electronic thermistor or infrared sensor measuring core body temperature to detect infection, sepsis hypothermia, or post-operative malignant hyperthermia.',
    keySpec: 'Normal: 36.5°C–37.5°C (97.7°F–99.5°F)',
    bedsideTip:
      'Wait 15–30 minutes after hot/cold drinks before oral checks. Remember elderly or septic patients may present with hypothermia (< 36.0°C) instead of fever.',
    icon: Thermometer,
    accentClass: 'text-amber-600 dark:text-amber-400',
  },
  'fetal-doppler': {
    id: 'fetal-doppler',
    name: 'Fetal Doppler & Tocodynamometer',
    shortLabel: 'Fetal Monitor',
    group: 'Monitoring',
    definition:
      'External obstetric transducers tracking fetal heart rate (FHR) baseline and variability alongside maternal uterine contraction frequency and duration.',
    keySpec: 'Baseline FHR: 110–160 bpm · Moderate Var.',
    bedsideTip:
      'Simultaneously palpate maternal radial pulse to confirm you are hearing fetal heart tones rather than the slower maternal abdominal aorta.',
    icon: HeartPulse,
    accentClass: 'text-rose-600 dark:text-rose-400',
  },
  'sterile-forceps': {
    id: 'sterile-forceps',
    name: 'Sterile Tissue Forceps & Dressing Tray',
    shortLabel: 'Sterile Forceps',
    group: 'Surgical & Sterile',
    definition:
      'Autoclaved surgical grasping instruments used to handle sterile gauze, pack wounds, and cleanse incision lines without introducing skin flora.',
    keySpec: '1-inch (2.5 cm) outer tray border = unsterile',
    bedsideTip:
      'Keep forceps tips pointed downward below wrist level so antiseptic fluid never runs up onto handles and back onto the sterile tips.',
    icon: Wrench,
    accentClass: 'text-slate-700 dark:text-slate-300',
  },
  'suture-kit': {
    id: 'suture-kit',
    name: 'Surgical Suture & Stitch-Removal Kit',
    shortLabel: 'Surgical Kit',
    group: 'Surgical & Sterile',
    definition:
      'Precision iris/Littauer suture scissors and fine Adson forceps engineered to lift surgical knots cleanly and divide sutures flush against the epidermis.',
    keySpec: 'Cleanse center → outward · Apply Steri-Strips',
    bedsideTip:
      'Cut each suture close to the skin beneath the knot so the contaminated exterior thread is never pulled back through subcutaneous tissue.',
    icon: Scissors,
    accentClass: 'text-violet-600 dark:text-violet-400',
  },
  'iv-pump': {
    id: 'iv-pump',
    name: 'Smart IV Infusion Pump & Tubing Set',
    shortLabel: 'IV Pump',
    group: 'Infusion & Emergency',
    definition:
      'Programmable volumetric pump with Dose Error Reduction System (DERS) guardrails delivering precise mL/hr fluids and high-alert IV medications.',
    keySpec: 'gtt/min = (Volume mL × Drop Factor) ÷ Min',
    bedsideTip:
      'Trace tubing from bag to patient insertion site before every dose change, prime out all air bubbles, and inspect the cannula site hourly for coolness or swelling.',
    icon: Droplets,
    accentClass: 'text-cyan-600 dark:text-cyan-400',
  },
  'safety-syringe': {
    id: 'safety-syringe',
    name: 'Safety-Engineered Needle & Syringe',
    shortLabel: 'Safety Syringe',
    group: 'Surgical & Sterile',
    definition:
      'Calibrated sterile barrel with retractable or hinged bevel shield for accurate intradermal (10–15°), subcutaneous (45°), and intramuscular (90°) dosing.',
    keySpec: 'IM: 22–25G 90° · SC: 25–27G 45° · Never recap',
    bedsideTip:
      'Engage the safety shield immediately with one hand after withdrawal and drop directly into a puncture-resistant sharps container at point of care.',
    icon: Syringe,
    accentClass: 'text-teal-600 dark:text-teal-400',
  },
  'aed-defib': {
    id: 'aed-defib',
    name: 'Biphasic AED / Defibrillator Pads',
    shortLabel: 'Defibrillator',
    group: 'Infusion & Emergency',
    definition:
      'Automated or manual cardiac defibrillator that analyzes shockable rhythms (VF / pulseless VT) and delivers synchronized or unsynchronized electrical current.',
    keySpec: '120–200 J Biphasic · Resume CPR immediately',
    bedsideTip:
      'Dry wet chest skin, remove transdermal nitroglycerin patches, verify no oxygen mask is blowing across pads, and shout "All Clear!" before shocking.',
    icon: Zap,
    accentClass: 'text-amber-600 dark:text-amber-400',
  },
  'ppe-barrier': {
    id: 'ppe-barrier',
    name: 'Sterile Gloves & Isolation PPE Barrier',
    shortLabel: 'PPE & Sterile',
    group: 'Surgical & Sterile',
    definition:
      'Personal protective equipment (gown, mask/N95, eye shield, sterile/non-sterile gloves) interrupting contact, droplet, and airborne transmission chains.',
    keySpec: 'Don: Gown → Mask → Goggles → Gloves',
    bedsideTip:
      'Doff gloves first (most contaminated) and perform hand hygiene immediately after removing gloves and again at the end of full PPE removal.',
    icon: ShieldCheck,
    accentClass: 'text-emerald-600 dark:text-emerald-400',
  },
};

export function getEquipmentForLab(labType: LabType): EquipmentId[] {
  switch (labType) {
    case 'vital-signs':
      return ['stethoscope', 'bp-cuff', 'pulse-oximeter', 'thermometer', 'ecg-monitor'];
    case 'nursing-procedures':
      return ['sterile-forceps', 'suture-kit', 'ppe-barrier', 'thermometer'];
    case 'medication-admin':
      return ['safety-syringe', 'iv-pump', 'stethoscope', 'bp-cuff'];
    case 'injection-iv':
      return ['safety-syringe', 'iv-pump', 'ppe-barrier', 'sterile-forceps'];
    case 'anatomy-lab':
      return ['stethoscope', 'pulse-oximeter', 'ecg-monitor', 'suture-kit'];
    case 'first-aid-emergency':
      return ['aed-defib', 'ecg-monitor', 'pulse-oximeter', 'iv-pump'];
    case 'maternal-nursing':
      return ['fetal-doppler', 'bp-cuff', 'iv-pump', 'stethoscope'];
    case 'pediatric-nursing':
      return ['stethoscope', 'pulse-oximeter', 'thermometer', 'safety-syringe'];
    case 'infection-control':
      return ['ppe-barrier', 'sterile-forceps', 'suture-kit', 'thermometer'];
    case 'patient-assessment':
      return ['stethoscope', 'bp-cuff', 'pulse-oximeter', 'thermometer'];
    case 'critical-care':
      return ['ecg-monitor', 'aed-defib', 'iv-pump', 'pulse-oximeter'];
    case 'nursing-documentation':
      return ['bp-cuff', 'pulse-oximeter', 'ecg-monitor', 'iv-pump'];
    default:
      return ['stethoscope', 'pulse-oximeter', 'bp-cuff', 'iv-pump'];
  }
}

interface EquipmentTooltipBadgeProps {
  item: MedicalEquipmentItem;
  compact?: boolean;
  align?: 'left' | 'center' | 'right';
}

export const EquipmentTooltipIcon: React.FC<EquipmentTooltipBadgeProps> = ({
  item,
  compact = false,
  align = 'center',
}) => {
  const [open, setOpen] = useState(false);
  const Icon = item.icon;

  const positionClasses =
    align === 'left'
      ? 'left-0'
      : align === 'right'
      ? 'right-0'
      : 'left-1/2 -translate-x-1/2';

  const caretClasses =
    align === 'left'
      ? 'left-4'
      : align === 'right'
      ? 'right-4'
      : 'left-1/2 -translate-x-1/2';

  return (
    <div
      className="relative inline-block"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <motion.button
        type="button"
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.96 }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onClick={() => setOpen((v) => !v)}
        aria-label={`${item.name} — view clinical definition and bedside tip`}
        aria-expanded={open}
        className={`inline-flex items-center gap-2 rounded-lg border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
          compact ? 'px-2.5 py-1.5 text-[11px]' : 'px-3 py-2 text-xs'
        } ${
          open
            ? 'border-teal-600 bg-teal-50 dark:bg-teal-950/60 text-teal-950 dark:text-teal-100 shadow-xs'
            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-teal-500'
        }`}
      >
        <Icon className={`${compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} shrink-0 ${item.accentClass}`} />
        <span className="font-semibold whitespace-nowrap">{item.shortLabel}</span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="tooltip"
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.97 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className={`absolute bottom-full mb-2.5 z-50 w-72 sm:w-80 pointer-events-none ${positionClasses}`}
          >
            <div className="rounded-xl border border-slate-700 bg-slate-950 text-slate-100 shadow-2xl p-3.5 space-y-2 text-left">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[11px] font-mono text-teal-400">
                    {item.group} · Bedside Instrument
                  </p>
                  <p className="text-xs font-bold text-white mt-0.5">{item.name}</p>
                </div>
                <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${item.accentClass}`} />
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">{item.definition}</p>

              <p className="text-[11px] font-mono text-sky-300 bg-slate-900 border border-slate-800 rounded-md px-2.5 py-1.5 tabular-nums">
                {item.keySpec}
              </p>

              <p className="text-[11px] text-emerald-300 leading-relaxed">
                <span className="font-semibold text-emerald-200">Nursing Tip: </span>
                {item.bedsideTip}
              </p>
            </div>

            {/* Caret Pointer */}
            <div
              aria-hidden="true"
              className={`absolute -bottom-1.5 w-3 h-3 rotate-45 bg-slate-950 border-r border-b border-slate-700 ${caretClasses}`}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

interface EquipmentTooltipTrayProps {
  equipmentIds: EquipmentId[];
  title?: string;
  subtitle?: string;
  compact?: boolean;
  showNotebookLink?: boolean;
}

export const EquipmentTooltipTray: React.FC<EquipmentTooltipTrayProps> = ({
  equipmentIds,
  title = 'Surgical & Monitoring Equipment Guide',
  subtitle = 'Hover, focus, or tap any instrument icon for its medical definition, normal target spec, and bedside nursing safety tip.',
  compact = false,
  showNotebookLink = false,
}) => {
  const { db } = useKnowledgeBase();
  const items = equipmentIds
    .map((id) => MEDICAL_EQUIPMENT[id])
    .filter((item): item is MedicalEquipmentItem => Boolean(item));

  return (
    <div
      className={`rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 ${
        compact ? 'p-3.5 space-y-2.5' : 'p-4 sm:p-5 space-y-3.5'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="space-y-0.5">
          <div className="flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400 shrink-0" />
            <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100">{title}</h3>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400">{subtitle}</p>
        </div>

        {showNotebookLink && (
          <a
            href={db.notebookUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline whitespace-nowrap shrink-0"
          >
            Open Connected NotebookLM <ExternalLink className="w-3 h-3" />
          </a>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {items.map((item, idx) => (
          <EquipmentTooltipIcon
            key={item.id}
            item={item}
            compact={compact}
            align={idx === 0 ? 'left' : idx === items.length - 1 && items.length > 3 ? 'right' : 'center'}
          />
        ))}
      </div>
    </div>
  );
};
