import React, { useState } from 'react';
import {
  Activity,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  FlaskConical,
  RefreshCw,
  Stethoscope,
  XCircle,
} from 'lucide-react';
import { NursingTabId } from '../../types/education';
import { VitalSignsDisplay } from '../animations/VitalSignsDisplay';
import { ClinicalTimer } from '../labs/ClinicalTimer';
import { TopicMatchedAnimationStage } from '../animations/TopicMatchedAnimationStage';

interface PracticeViewProps {
  onSelectTab: (tab: NursingTabId) => void;
}

interface DosageProblem {
  id: number;
  category: 'Oral Dose' | 'IV Flow Rate (mL/hr)' | 'IV Drip Rate (gtt/min)' | 'Pediatric Weight-Based';
  prompt: string;
  formula: string;
  answer: number;
  tolerance: number;
  unit: string;
  explanation: string;
}

const DOSAGE_PROBLEMS: DosageProblem[] = [
  {
    id: 1,
    category: 'IV Drip Rate (gtt/min)',
    prompt:
      'Infuse 1,000 mL of 0.9% Normal Saline over 8 hours using a macrodrip IV administration set with a drop factor of 15 gtt/mL. Calculate the flow rate in gtt/min (round to the nearest whole number).',
    formula: '(Volume in mL × Drop factor) ÷ Total time in minutes',
    answer: 31,
    tolerance: 1,
    unit: 'gtt/min',
    explanation: '(1000 × 15) ÷ (8 × 60) = 15000 ÷ 480 = 31.25 → 31 gtt/min.',
  },
  {
    id: 2,
    category: 'Oral Dose',
    prompt:
      'Ordered: Amoxicillin 500 mg PO every 8 hours. Available: Amoxicillin oral suspension 250 mg per 5 mL. How many mL should the nurse administer per dose?',
    formula: '(Desired Dose ÷ Available Dose) × Vehicle Volume',
    answer: 10,
    tolerance: 0.1,
    unit: 'mL',
    explanation: '(500 mg ÷ 250 mg) × 5 mL = 2 × 5 mL = 10 mL per dose.',
  },
  {
    id: 3,
    category: 'Pediatric Weight-Based',
    prompt:
      'A child weighs 18 kg. Ordered: Acetaminophen (Paracetamol) 15 mg/kg PO single dose. Available: 120 mg/5 mL suspension. How many mL are required for one dose?',
    formula: 'Step 1: Weight (kg) × Dose (mg/kg) | Step 2: (Desired ÷ 120) × 5 mL',
    answer: 11.25,
    tolerance: 0.25,
    unit: 'mL',
    explanation: '18 kg × 15 mg/kg = 270 mg. (270 ÷ 120) × 5 mL = 11.25 mL (11.3 mL).',
  },
  {
    id: 4,
    category: 'IV Flow Rate (mL/hr)',
    prompt:
      'Ordered: Ceftriaxone 1 g in 100 mL D5W to infuse over 30 minutes via an electronic infusion pump. At what rate (mL/hr) should you program the pump?',
    formula: 'Volume (mL) ÷ Time (hours)',
    answer: 200,
    tolerance: 1,
    unit: 'mL/hr',
    explanation: '30 minutes = 0.5 hours. 100 mL ÷ 0.5 hr = 200 mL/hr.',
  },
  {
    id: 5,
    category: 'IV Drip Rate (gtt/min)',
    prompt:
      'Infuse 500 mL Ringer Lactate over 4 hours using a tubing drop factor of 20 gtt/mL. What is the drip rate in gtt/min (nearest whole number)?',
    formula: '(500 × 20) ÷ (4 × 60)',
    answer: 42,
    tolerance: 1,
    unit: 'gtt/min',
    explanation: '10000 ÷ 240 = 41.67 → 42 gtt/min.',
  },
  {
    id: 6,
    category: 'Oral Dose',
    prompt:
      'Ordered: Digoxin 0.125 mg PO once daily (after verifying apical pulse ≥ 60 bpm). Available: 0.25 mg scored tablets. How many tablets should be given?',
    formula: 'Desired (0.125 mg) ÷ On-hand (0.25 mg)',
    answer: 0.5,
    tolerance: 0.05,
    unit: 'tablet',
    explanation: '0.125 ÷ 0.25 = 0.5 (half tablet). Always verify apical pulse for 1 full minute first.',
  },
];

interface VitalsDrill {
  id: number;
  patient: string;
  temp: string;
  hr: string;
  rr: string;
  bp: string;
  spo2: string;
  question: string;
  options: string[];
  correctIndex: number;
  rationale: string;
}

const VITALS_DRILLS: VitalsDrill[] = [
  {
    id: 1,
    patient: '64-year-old post-abdominal surgery male, Day 2',
    temp: '39.1 °C',
    hr: '118 bpm',
    rr: '26 /min',
    bp: '88/54 mmHg',
    spo2: '93% RA',
    question: 'What is the highest-priority clinical recognition from these vital signs?',
    options: [
      'Normal postoperative stress response',
      'Suspected sepsis with hypotension requiring immediate escalation',
      'Isolated benign postoperative atelectasis',
      'Hypertensive urgency requiring oral antihypertensive',
    ],
    correctIndex: 1,
    rationale:
      'Fever (39.1 °C), tachycardia (118), tachypnea (26), and hypotension (88/54, MAP 65) meet sepsis/septic shock red-flag criteria. Escalate immediately via SBAR for blood cultures, lactate, IV fluids, and broad-spectrum antibiotics.',
  },
  {
    id: 2,
    patient: '52-year-old female with severe occipital headache and blurred vision',
    temp: '36.8 °C',
    hr: '86 bpm',
    rr: '18 /min',
    bp: '198/116 mmHg',
    spo2: '98% RA',
    question: 'How should the nurse classify and respond to these findings?',
    options: [
      'Hypertensive emergency with target-organ symptoms — notify provider urgently',
      'Stage 1 hypertension — recheck in 4 hours',
      'Orthostatic hypotension — administer IV bolus',
      'Expected white-coat response — discharge home',
    ],
    correctIndex: 0,
    rationale:
      'BP ≥ 180/120 mmHg accompanied by neurologic/visual symptoms (headache, blurred vision) indicates a hypertensive emergency requiring urgent medical evaluation and controlled IV blood pressure reduction.',
  },
  {
    id: 3,
    patient: '28-year-old male after opioid PCA administration',
    temp: '36.6 °C',
    hr: '64 bpm',
    rr: '7 /min',
    bp: '108/68 mmHg',
    spo2: '88% RA',
    question: 'Which immediate nursing action is indicated?',
    options: [
      'Document as restful sleep and reassess in 1 hour',
      'Stop opioid infusion, stimulate patient, apply O2, and prepare naloxone per protocol',
      'Increase PCA basal rate for comfort',
      'Place patient flat supine and restrict oxygen',
    ],
    correctIndex: 1,
    rationale:
      'Respiratory rate of 7/min with SpO2 88% signals acute opioid-induced respiratory depression. Halt opioid delivery, rouse the patient, support oxygenation/airway, alert the rapid response/provider team, and prepare naloxone.',
  },
  {
    id: 4,
    patient: '71-year-old female prescribed Digoxin for atrial fibrillation',
    temp: '36.7 °C',
    hr: '48 bpm (apical)',
    rr: '16 /min',
    bp: '112/70 mmHg',
    spo2: '97% RA',
    question: 'What is the safe nursing action prior to scheduled morning Digoxin?',
    options: [
      'Administer Digoxin now and recheck pulse at noon',
      'Hold Digoxin, assess for toxicity symptoms (nausea, yellow halos), and notify provider',
      'Double the dose to normalize heart rate',
      'Give with potassium-wasting loop diuretic without checking labs',
    ],
    correctIndex: 1,
    rationale:
      'An adult apical pulse below 60 bpm requires holding Digoxin, checking serum potassium/digoxin level if ordered, assessing for toxicity, and contacting the prescriber.',
  },
];

export const PracticeView: React.FC<PracticeViewProps> = ({ onSelectTab }) => {
  const [activeDrill, setActiveDrill] = useState<'dosage' | 'vitals'>('dosage');

  // Dosage state
  const [dosageIdx, setDosageIdx] = useState(0);
  const [dosageInput, setDosageInput] = useState('');
  const [dosageChecked, setDosageChecked] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [dosageScore, setDosageScore] = useState({ correct: 0, attempts: 0 });
  const [showFormula, setShowFormula] = useState(false);

  // Vitals state
  const [vitalsIdx, setVitalsIdx] = useState(0);
  const [vitalsChoice, setVitalsChoice] = useState<number | null>(null);
  const [vitalsSubmitted, setVitalsSubmitted] = useState(false);
  const [vitalsScore, setVitalsScore] = useState({ correct: 0, attempts: 0 });

  const currentDosage = DOSAGE_PROBLEMS[dosageIdx];
  const currentVitals = VITALS_DRILLS[vitalsIdx];

  const handleCheckDosage = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = parseFloat(dosageInput);
    if (Number.isNaN(numeric)) return;
    const isRight = Math.abs(numeric - currentDosage.answer) <= currentDosage.tolerance;
    setDosageChecked(isRight ? 'correct' : 'wrong');
    setDosageScore((s) => ({
      correct: s.correct + (isRight ? 1 : 0),
      attempts: s.attempts + 1,
    }));
  };

  const nextDosage = () => {
    setDosageIdx((prev) => (prev + 1) % DOSAGE_PROBLEMS.length);
    setDosageInput('');
    setDosageChecked('idle');
    setShowFormula(false);
  };

  const handleSubmitVitals = () => {
    if (vitalsChoice === null) return;
    setVitalsSubmitted(true);
    const isRight = vitalsChoice === currentVitals.correctIndex;
    setVitalsScore((s) => ({
      correct: s.correct + (isRight ? 1 : 0),
      attempts: s.attempts + 1,
    }));
  };

  const nextVitals = () => {
    setVitalsIdx((prev) => (prev + 1) % VITALS_DRILLS.length);
    setVitalsChoice(null);
    setVitalsSubmitted(false);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400">
            Clinical Skill Drills
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 mt-1">
            Daily Nursing Practice Workbench
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Build calculation fluency and rapid vital-sign triage judgment before entering full clinical labs.
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1">
          <button
            type="button"
            onClick={() => setActiveDrill('dosage')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors ${
              activeDrill === 'dosage'
                ? 'bg-teal-700 text-white'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Dosage & IV Math
          </button>
          <button
            type="button"
            onClick={() => setActiveDrill('vitals')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors ${
              activeDrill === 'vitals'
                ? 'bg-teal-700 text-white'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Vital Signs Triage
          </button>
        </div>
      </div>

      {/* Active Interactive Drill Card */}
      {activeDrill === 'dosage' ? (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Calculator className="w-5 h-5 text-teal-700 dark:text-teal-400" />
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  {currentDosage.category}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                  Problem {dosageIdx + 1} of {DOSAGE_PROBLEMS.length}
                </p>
              </div>
            </div>
            <div className="text-xs font-mono text-slate-600 dark:text-slate-300 tabular-nums">
              Session Accuracy: {dosageScore.correct}/{dosageScore.attempts}
            </div>
          </div>

          <p className="text-base text-slate-800 dark:text-slate-200 leading-relaxed">
            {currentDosage.prompt}
          </p>

          <div>
            <button
              type="button"
              onClick={() => setShowFormula((v) => !v)}
              className="text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline"
            >
              {showFormula ? 'Hide Formula Hint' : 'Show Formula Hint'}
            </button>
            {showFormula && (
              <p className="mt-2 p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-mono text-slate-700 dark:text-slate-300">
                {currentDosage.formula}
              </p>
            )}
          </div>

          <form onSubmit={handleCheckDosage} className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <input
                type="number"
                step="any"
                value={dosageInput}
                onChange={(e) => setDosageInput(e.target.value)}
                disabled={dosageChecked !== 'idle'}
                placeholder="Enter numeric value"
                className="w-44 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:border-teal-600"
              />
              <span className="text-sm font-mono font-semibold text-slate-600 dark:text-slate-300">
                {currentDosage.unit}
              </span>
            </div>

            {dosageChecked === 'idle' ? (
              <button
                type="submit"
                disabled={!dosageInput.trim()}
                className="px-4 py-2 rounded-lg text-sm font-semibold bg-teal-700 hover:bg-teal-800 disabled:opacity-40 text-white transition-colors"
              >
                Verify Calculation
              </button>
            ) : (
              <button
                type="button"
                onClick={nextDosage}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Next Calculation
              </button>
            )}
          </form>

          {dosageChecked !== 'idle' && (
            <div
              className={`p-4 rounded-lg border text-sm ${
                dosageChecked === 'correct'
                  ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100'
                  : 'border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-950 dark:text-rose-100'
              }`}
            >
              <p className="font-semibold flex items-center gap-1.5">
                {dosageChecked === 'correct' ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Correct Calculation (
                    {currentDosage.answer} {currentDosage.unit})
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4 text-rose-600" /> Expected {currentDosage.answer}{' '}
                    {currentDosage.unit}
                  </>
                )}
              </p>
              <p className="mt-1 font-mono text-xs">{currentDosage.explanation}</p>
            </div>
          )}
        </section>
      ) : (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-teal-700 dark:text-teal-400" />
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  {currentVitals.patient}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                  Case {vitalsIdx + 1} of {VITALS_DRILLS.length}
                </p>
              </div>
            </div>
            <div className="text-xs font-mono text-slate-600 dark:text-slate-300 tabular-nums">
              Triage Score: {vitalsScore.correct}/{vitalsScore.attempts}
            </div>
          </div>

          {/* Live Recharts Pulse & SpO2 Telemetry + Timed Vitals Recording */}
          <VitalSignsDisplay
            key={`practice-vitals-${currentVitals.id}`}
            hr={parseInt(currentVitals.hr, 10) || 80}
            rr={parseInt(currentVitals.rr, 10) || 18}
            spo2={parseInt(currentVitals.spo2, 10) || 96}
            bp={currentVitals.bp}
            temp={currentVitals.temp}
            statusLabel="Live Rapid Triage Telemetry"
            statusTone={
              parseInt(currentVitals.spo2, 10) < 92 || parseInt(currentVitals.hr, 10) > 110
                ? 'alert'
                : 'caution'
            }
            patientName={currentVitals.patient}
          />

          <ClinicalTimer
            procedureLabel="Rapid Vitals Recording & Triage Check"
            defaultPresetSeconds={60}
            compact
          />

          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {currentVitals.question}
          </p>

          <div className="space-y-2">
            {currentVitals.options.map((opt, idx) => {
              const selected = vitalsChoice === idx;
              const isCorrect = idx === currentVitals.correctIndex;
              let cls =
                'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 hover:border-teal-500';
              if (vitalsSubmitted) {
                if (isCorrect) {
                  cls =
                    'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100';
                } else if (selected && !isCorrect) {
                  cls =
                    'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-950 dark:text-rose-100';
                }
              } else if (selected) {
                cls =
                  'border-teal-600 bg-teal-50 dark:bg-teal-950/50 text-teal-950 dark:text-teal-100';
              }
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={vitalsSubmitted}
                  onClick={() => setVitalsChoice(idx)}
                  className={`w-full text-left px-4 py-3 rounded-lg border text-sm transition-colors ${cls}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {!vitalsSubmitted ? (
            <button
              type="button"
              disabled={vitalsChoice === null}
              onClick={handleSubmitVitals}
              className="px-4 py-2 rounded-lg text-sm font-semibold bg-teal-700 hover:bg-teal-800 disabled:opacity-40 text-white transition-colors"
            >
              Submit Clinical Assessment
            </button>
          ) : (
            <div className="space-y-3">
              <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                <span className="font-semibold text-slate-900 dark:text-slate-100">Clinical Rationale: </span>
                {currentVitals.rationale}
              </div>
              <button
                type="button"
                onClick={nextVitals}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Next Patient Monitor
              </button>
            </div>
          )}
        </section>
      )}

      {/* Dashboard-Style 3D Interactive Animation Stage for Practice */}
      <section className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400">
          3D Clinical &amp; Anatomy Mechanism Reference
        </p>
        <TopicMatchedAnimationStage
          key={`practice-anim-${currentDosage.id}`}
          lessonTitle={currentDosage.prompt}
          diagramKind="medication-safety"
          compact
        />
      </section>

      {/* Quick Transitions to Full Modules */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => onSelectTab('clinical-labs')}
          className="text-left p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-teal-500 transition-colors space-y-2"
        >
          <FlaskConical className="w-5 h-5 text-teal-700 dark:text-teal-400" />
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
            12 Clinical Practice Labs
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Interactive bedside simulations across vitals, IV therapy, CPR, maternal, pediatric, and ICU care.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('case-studies')}
          className="text-left p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-teal-500 transition-colors space-y-2"
        >
          <Stethoscope className="w-5 h-5 text-teal-700 dark:text-teal-400" />
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
            20 Patient Case Studies
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Step-by-step clinical reasoning from initial assessment to priority interventions and care evaluation.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('exams')}
          className="text-left p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-teal-500 transition-colors space-y-2"
        >
          <ClipboardCheck className="w-5 h-5 text-teal-700 dark:text-teal-400" />
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
            390-Question Exam Bank
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Subject quizzes, clinical scenario questions, and timed mock exams with rationale review.
          </p>
        </button>
      </section>
    </div>
  );
};
