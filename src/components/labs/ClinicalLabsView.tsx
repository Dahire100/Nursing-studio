import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  CheckCircle2,
  FlaskConical,
  RotateCcw,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { PRACTICE_LABS } from '../../data/practiceLabs';
import { LabTaskItem, PracticeLab } from '../../types/education';
import { useProgress } from '../../context/ProgressContext';
import { LabVisualStage } from './LabVisualStage';
import { ClinicalTimer } from './ClinicalTimer';
import { ClinicalSkillChecklist, ClinicalSkillStep } from './ClinicalSkillChecklist';
import {
  EquipmentId,
  EquipmentTooltipIcon,
  EquipmentTooltipTray,
  MEDICAL_EQUIPMENT,
  getEquipmentForLab,
} from './EquipmentTooltipTray';
import {
  CprEmergencyVisualizer,
  HandHygienePpeVisualizer,
  InjectionTechniqueVisualizer,
  IvDripRateVisualizer,
  MedicationRightsVisualizer,
  PulseCheckVisualizer,
} from '../procedures';

function buildLabChecklistSteps(lab: PracticeLab): ClinicalSkillStep[] {
  const prepSteps: ClinicalSkillStep[] = [
    {
      id: `${lab.id}-prep-hygiene`,
      label: 'Sanitize hands (WHO 5 Moments) & don appropriate PPE',
      critical: true,
      cue: 'Alcohol-based rub 20–30s or soap & water 40–60s before patient contact.',
    },
    {
      id: `${lab.id}-prep-identify`,
      label: 'Verify patient identity using two identifiers & explain procedure',
      critical: true,
      cue: `Confirm patient name & DOB (${lab.clinicalScenario.patientLabel}) and obtain verbal consent.`,
    },
  ];

  const protocolSteps: ClinicalSkillStep[] = lab.instructions.map((text, idx) => ({
    id: `${lab.id}-step-${idx}`,
    label: text,
    critical:
      text.toLowerCase().includes('verify') ||
      text.toLowerCase().includes('safety') ||
      text.toLowerCase().includes('sterile') ||
      text.toLowerCase().includes('rate') ||
      text.toLowerCase().includes('allergy'),
  }));

  return [...prepSteps, ...protocolSteps];
}

function getLabTimerPreset(labType: PracticeLab['labType']): { seconds: number; label: string } {
  switch (labType) {
    case 'vital-signs':
      return { seconds: 60, label: 'Apical Pulse & Respiratory Count' };
    case 'nursing-procedures':
    case 'infection-control':
      return { seconds: 30, label: 'WHO Hand Rub / Sterile Prep' };
    case 'injection-iv':
      return { seconds: 15, label: '15-Second IV Drop Count (×4)' };
    case 'first-aid-emergency':
    case 'critical-care':
      return { seconds: 120, label: '2-Minute CPR / Rhythm Reassessment' };
    case 'maternal-nursing':
      return { seconds: 60, label: 'Uterine Contraction & FHR Interval' };
    case 'pediatric-nursing':
      return { seconds: 60, label: '1-Minute Newborn APGAR Assessment' };
    default:
      return { seconds: 60, label: 'Bedside Clinical Procedure' };
  }
}

type ShowcaseProcedureId =
  | 'iv-drip'
  | 'pulse-check'
  | 'injection'
  | 'hand-hygiene'
  | 'med-rights'
  | 'cpr';

const PROCEDURE_SHOWCASE_TABS: { id: ShowcaseProcedureId; label: string }[] = [
  { id: 'iv-drip', label: 'IV Drip Rate' },
  { id: 'pulse-check', label: 'Pulse Checks' },
  { id: 'injection', label: 'Injection Techniques' },
  { id: 'hand-hygiene', label: 'Hand Hygiene & PPE' },
  { id: 'med-rights', label: 'Syringe & MAR Rights' },
  { id: 'cpr', label: 'CPR Perfusion' },
];

export const ClinicalLabsView: React.FC = () => {
  const { progress, completedLabsCount, recordLabResult } = useProgress();
  const [activeLabId, setActiveLabId] = useState<string | null>(null);
  const [taskIdx, setTaskIdx] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [numericValue, setNumericValue] = useState('');
  const [checkedIndices, setCheckedIndices] = useState<number[]>([]);
  const [sequenceItems, setSequenceItems] = useState<string[]>([]);
  const [taskFeedback, setTaskFeedback] = useState<{
    correct: boolean;
    message: string;
    expected: string;
  } | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [labFinished, setLabFinished] = useState(false);
  const [bannerFailed, setBannerFailed] = useState(false);
  const [showcaseProcedure, setShowcaseProcedure] = useState<ShowcaseProcedureId>('iv-drip');

  const activeLab: PracticeLab | null =
    PRACTICE_LABS.find((l) => l.id === activeLabId) || null;
  const currentTask: LabTaskItem | null = activeLab ? activeLab.tasks[taskIdx] || null : null;

  useEffect(() => {
    if (!currentTask) return;
    setSelectedChoice(null);
    setNumericValue('');
    setCheckedIndices([]);
    setTaskFeedback(null);
    if (currentTask.interactionType === 'sequence' && currentTask.correctSequence) {
      // Deterministic reversed/shuffled starting order so learner actually reorders steps
      const base = [...currentTask.correctSequence];
      const scrambled = base.length >= 4
        ? [base[2], base[0], base[3], base[1], ...base.slice(4)]
        : base.reverse();
      setSequenceItems(scrambled);
    } else {
      setSequenceItems([]);
    }
  }, [activeLabId, taskIdx]);

  const startLab = (labId: string) => {
    setActiveLabId(labId);
    setTaskIdx(0);
    setCorrectCount(0);
    setLabFinished(false);
    setTaskFeedback(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const moveSeqItem = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= sequenceItems.length) return;
    setSequenceItems((prev) => {
      const next = [...prev];
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  };

  const toggleChecklist = (idx: number) => {
    setCheckedIndices((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx].sort((a, b) => a - b)
    );
  };

  const evaluateTask = () => {
    if (!currentTask) return;
    let isCorrect = false;

    if (currentTask.interactionType === 'choice') {
      isCorrect = selectedChoice === currentTask.correctOptionIndex;
    } else if (currentTask.interactionType === 'numeric') {
      const parsed = parseFloat(numericValue);
      const target = currentTask.numericTarget ?? 0;
      const tol = currentTask.numericTolerance ?? 0.5;
      isCorrect = !Number.isNaN(parsed) && Math.abs(parsed - target) <= tol;
    } else if (currentTask.interactionType === 'sequence') {
      const expected = currentTask.correctSequence || [];
      isCorrect =
        sequenceItems.length === expected.length &&
        sequenceItems.every((item, i) => item === expected[i]);
    } else if (currentTask.interactionType === 'checklist') {
      const expected = [...(currentTask.correctIndices || [])].sort((a, b) => a - b);
      isCorrect =
        checkedIndices.length === expected.length &&
        checkedIndices.every((val, i) => val === expected[i]);
    }

    if (isCorrect) {
      setCorrectCount((c) => c + 1);
    }

    setTaskFeedback({
      correct: isCorrect,
      message: isCorrect ? currentTask.feedbackCorrect : currentTask.feedbackIncorrect,
      expected: currentTask.expectedOutcome,
    });
  };

  const handleNextTask = () => {
    if (!activeLab) return;
    if (taskIdx < activeLab.tasks.length - 1) {
      setTaskIdx((i) => i + 1);
    } else {
      setLabFinished(true);
      recordLabResult(activeLab.id, activeLab.title, correctCount, activeLab.tasks.length);
    }
  };

  const canSubmitCurrentTask = (() => {
    if (!currentTask || taskFeedback) return false;
    if (currentTask.interactionType === 'choice') return selectedChoice !== null;
    if (currentTask.interactionType === 'numeric') return numericValue.trim().length > 0;
    if (currentTask.interactionType === 'checklist') return checkedIndices.length > 0;
    if (currentTask.interactionType === 'sequence') return sequenceItems.length > 0;
    return false;
  })();

  // ACTIVE LAB WORKBENCH
  if (activeLab) {
    const finalPct = Math.round((correctCount / activeLab.tasks.length) * 100);
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setActiveLabId(null)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" />
            All 12 Clinical Labs
          </button>
          <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
            Lab {String(activeLab.number).padStart(2, '0')} · {activeLab.category} ·{' '}
            {activeLab.estimatedMinutes} min
          </span>
        </div>

        {/* Lab Header + Safety Warning */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50">
                {activeLab.title}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {activeLab.clinicalScenario.patientLabel} · {activeLab.clinicalScenario.setting}
              </p>
            </div>
            <div className="text-xs font-mono text-teal-700 dark:text-teal-400 tabular-nums">
              Task {Math.min(taskIdx + 1, activeLab.tasks.length)} / {activeLab.tasks.length} · Score:{' '}
              {correctCount}
            </div>
          </div>

          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            <span className="font-semibold text-slate-900 dark:text-slate-100">Clinical Scenario: </span>
            {activeLab.clinicalScenario.brief}
          </p>

          {/* Reusable Timed Clinical Procedure Tracker */}
          <ClinicalTimer
            procedureLabel={getLabTimerPreset(activeLab.labType).label}
            defaultPresetSeconds={getLabTimerPreset(activeLab.labType).seconds}
            compact
          />

          {/* Interactive Virtual Instrument / Mannequin Stage */}
          <LabVisualStage lab={activeLab} />

          {/* Contextual Surgical & Monitoring Equipment Animated Tooltips */}
          <EquipmentTooltipTray
            equipmentIds={getEquipmentForLab(activeLab.labType)}
            title="Required Surgical & Monitoring Equipment for This Lab"
            subtitle="Hover or tap any instrument icon to inspect its clinical definition, normal range, and bedside safety tip."
            compact
            showNotebookLink
          />

          {/* Safety Disclaimer */}
          <div className="p-3.5 rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/40 flex items-start gap-2.5 text-xs text-amber-950 dark:text-amber-100">
            <ShieldAlert className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold">Patient Safety & Training Disclaimer: </span>
              {activeLab.safetyWarning} Browser simulations reinforce clinical reasoning and never
              replace supervised hospital/mannequin clinical practice.
            </div>
          </div>
        </div>

        {/* Two-Column Workbench: Interactive Clinical Skill Checklist & Active Task */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Interactive Procedure Sub-Task Checklist Column */}
          <aside className="lg:col-span-4">
            <ClinicalSkillChecklist
              title="Clinical Skill Checklist"
              subtitle={`Track required sub-tasks for ${activeLab.title}`}
              steps={buildLabChecklistSteps(activeLab)}
              referenceSource={activeLab.authoritativeReference}
            />
          </aside>

          {/* Interactive Task Execution Column */}
          <section className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
            {labFinished ? (
              <div className="space-y-5 py-4">
                <div className="flex items-start gap-3">
                  {finalPct >= 70 ? (
                    <CheckCircle2 className="w-7 h-7 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  ) : (
                    <AlertTriangle className="w-7 h-7 text-amber-600 dark:text-amber-400 shrink-0" />
                  )}
                  <div>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50">
                      Lab Simulation Complete — {correctCount} / {activeLab.tasks.length} ({finalPct}%)
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                      {finalPct >= 70
                        ? 'Competency threshold (≥ 70%) met. Your score has been saved to your nursing progress record.'
                        : 'Review the safety steps and retry this simulation to reach the 70% competency benchmark.'}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => startLab(activeLab.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-teal-700 hover:bg-teal-800 text-white"
                  >
                    <RotateCcw className="w-4 h-4" /> Retry Lab
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveLabId(null)}
                    className="px-4 py-2 rounded-lg text-sm font-semibold border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    Return to Clinical Labs
                  </button>
                </div>
              </div>
            ) : (
              currentTask && (
                <>
                  <div className="space-y-1.5">
                    <p className="text-xs font-mono font-semibold text-teal-700 dark:text-teal-400 uppercase">
                      Interactive Task {taskIdx + 1} of {activeLab.tasks.length} ·{' '}
                      {currentTask.interactionType}
                    </p>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                      {currentTask.prompt}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Clinical Cue: {currentTask.clinicalCue}
                    </p>
                  </div>

                  {/* Choice Interaction */}
                  {currentTask.interactionType === 'choice' && currentTask.options && (
                    <div className="space-y-2">
                      {currentTask.options.map((opt, idx) => (
                        <button
                          key={idx}
                          type="button"
                          disabled={Boolean(taskFeedback)}
                          onClick={() => setSelectedChoice(idx)}
                          className={`w-full text-left px-4 py-3 rounded-lg border text-sm transition-colors ${
                            selectedChoice === idx
                              ? 'border-teal-600 bg-teal-50 dark:bg-teal-950/50 text-teal-950 dark:text-teal-100'
                              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 hover:border-teal-500'
                          }`}
                        >
                          <span className="font-mono text-xs font-semibold mr-2">
                            {String.fromCharCode(65 + idx)}.
                          </span>
                          {opt}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Numeric Input Interaction */}
                  {currentTask.interactionType === 'numeric' && (
                    <div className="space-y-3">
                      {currentTask.formulaHint && (
                        <p className="text-xs font-mono text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-950 p-3 rounded-lg border border-slate-200 dark:border-slate-800">
                          Formula Hint: {currentTask.formulaHint}
                        </p>
                      )}
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          step="any"
                          disabled={Boolean(taskFeedback)}
                          value={numericValue}
                          onChange={(e) => setNumericValue(e.target.value)}
                          placeholder="Enter calculated value"
                          className="w-48 px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-teal-600"
                        />
                        {currentTask.numericUnit && (
                          <span className="text-sm font-mono font-semibold text-slate-600 dark:text-slate-300">
                            {currentTask.numericUnit}
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Sequence Reorder Interaction */}
                  {currentTask.interactionType === 'sequence' && (
                    <div className="space-y-2">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Use the arrow buttons to place these steps in the safest clinical order (Step 1 at top):
                      </p>
                      {sequenceItems.map((item, idx) => (
                        <div
                          key={item}
                          className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-800 dark:text-slate-200"
                        >
                          <div className="flex items-center gap-2.5">
                            <span className="font-mono text-xs font-bold text-teal-700 dark:text-teal-400 w-5">
                              {idx + 1}.
                            </span>
                            <span>{item}</span>
                          </div>
                          {!taskFeedback && (
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => moveSeqItem(idx, -1)}
                                aria-label="Move step up"
                                className="p-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 disabled:opacity-30"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === sequenceItems.length - 1}
                                onClick={() => moveSeqItem(idx, 1)}
                                aria-label="Move step down"
                                className="p-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 disabled:opacity-30"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Checklist Multi-Select Interaction */}
                  {currentTask.interactionType === 'checklist' && currentTask.options && (
                    <div className="space-y-2">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Select ALL clinically appropriate actions:
                      </p>
                      {currentTask.options.map((opt, idx) => {
                        const checked = checkedIndices.includes(idx);
                        return (
                          <button
                            key={idx}
                            type="button"
                            disabled={Boolean(taskFeedback)}
                            onClick={() => toggleChecklist(idx)}
                            className={`w-full text-left px-4 py-3 rounded-lg border text-sm flex items-start gap-3 transition-colors ${
                              checked
                                ? 'border-teal-600 bg-teal-50 dark:bg-teal-950/50 text-teal-950 dark:text-teal-100'
                                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 hover:border-teal-500'
                            }`}
                          >
                            <span
                              className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center text-[10px] shrink-0 ${
                                checked
                                  ? 'bg-teal-700 border-teal-700 text-white'
                                  : 'border-slate-400'
                              }`}
                            >
                              {checked ? '✓' : ''}
                            </span>
                            <span>{opt}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Feedback or Submit */}
                  {!taskFeedback ? (
                    <button
                      type="button"
                      disabled={!canSubmitCurrentTask}
                      onClick={evaluateTask}
                      className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-teal-700 hover:bg-teal-800 disabled:opacity-40 text-white transition-colors"
                    >
                      Verify Clinical Action
                    </button>
                  ) : (
                    <div className="space-y-4">
                      <div
                        className={`p-4 rounded-xl border text-sm space-y-1.5 ${
                          taskFeedback.correct
                            ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100'
                            : 'border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-950 dark:text-rose-100'
                        }`}
                      >
                        <p className="font-semibold flex items-center gap-1.5">
                          {taskFeedback.correct ? (
                            <>
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                              Correct Clinical Action
                            </>
                          ) : (
                            <>
                              <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                              Correction Needed
                            </>
                          )}
                        </p>
                        <p className="leading-relaxed">{taskFeedback.message}</p>
                        <p className="text-xs opacity-90 pt-1">
                          <span className="font-semibold">Expected Outcome: </span>
                          {taskFeedback.expected}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={handleNextTask}
                        className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900"
                      >
                        {taskIdx < activeLab.tasks.length - 1
                          ? 'Continue to Next Task →'
                          : 'Complete Lab & Save Score'}
                      </button>
                    </div>
                  )}
                </>
              )
            )}
          </section>
        </div>
      </div>
    );
  }

  // 12-LAB GALLERY VIEW
  return (
    <div className="space-y-8">
      {/* Banner */}
      <section className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400">
              Interactive Nursing Simulation Suite
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 mt-1">
              12 Dedicated Clinical Practice Labs
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
              Practice bedside calculations, vital-sign interpretation, aseptic sequencing, ECG
              telemetry, fetal monitoring, APGAR scoring, and SBAR documentation in interactive
              clinical scenarios.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-slate-600 dark:text-slate-300 tabular-nums">
            <span>Labs Completed: {completedLabsCount} / {PRACTICE_LABS.length}</span>
            <span>·</span>
            <span>Pass Benchmark: ≥ 70%</span>
          </div>
        </div>
        <div className="lg:col-span-5 bg-slate-100 dark:bg-slate-950 min-h-[180px]">
          {!bannerFailed ? (
            <img
              src="/src/assets/images/clinical_skills_lab_1796039203506.jpg"
              alt="Clinical nursing instruments flat-lay including stethoscope, sphygmomanometer, and medical chart"
              referrerPolicy="no-referrer"
              onError={() => setBannerFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center p-6 text-xs text-slate-500">
              Clinical Skills Simulation Workbench
            </div>
          )}
        </div>
      </section>

      {/* Interactive Framer Motion Procedure Animation Library */}
      <section className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400">
              Interactive Procedure Visualizers
            </p>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              Critical Nursing Procedure Animations
            </h2>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {PROCEDURE_SHOWCASE_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setShowcaseProcedure(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  showcaseProcedure === tab.id
                    ? 'bg-teal-700 border-teal-700 text-white'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-teal-500'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {showcaseProcedure === 'iv-drip' && <IvDripRateVisualizer />}
        {showcaseProcedure === 'pulse-check' && <PulseCheckVisualizer />}
        {showcaseProcedure === 'injection' && <InjectionTechniqueVisualizer />}
        {showcaseProcedure === 'hand-hygiene' && <HandHygienePpeVisualizer />}
        {showcaseProcedure === 'med-rights' && <MedicationRightsVisualizer />}
        {showcaseProcedure === 'cpr' && <CprEmergencyVisualizer />}
      </section>

      {/* Interactive Surgical & Monitoring Equipment Reference Bar */}
      <EquipmentTooltipTray
        equipmentIds={
          [
            'stethoscope',
            'pulse-oximeter',
            'ecg-monitor',
            'bp-cuff',
            'thermometer',
            'fetal-doppler',
            'sterile-forceps',
            'suture-kit',
            'iv-pump',
            'safety-syringe',
            'aed-defib',
            'ppe-barrier',
          ] as EquipmentId[]
        }
        title="Interactive Surgical & Monitoring Equipment Glossary (12 Bedside Instruments)"
        subtitle="Hover, focus, or tap any equipment icon to reveal an animated clinical definition, normal target spec, and nursing safety pearl."
        showNotebookLink
      />

      {/* Supervised Practice Notice */}
      <div className="p-4 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 flex items-start gap-3 text-xs text-amber-950 dark:text-amber-100">
        <ShieldAlert className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
        <p>
          <span className="font-semibold">Educational Simulation Scope:</span> These virtual nursing
          labs support cognitive skill rehearsal and procedural sequencing. They do not replace
          supervised hands-on clinical practicum, mannequin validation, or institutional competency
          sign-off.
        </p>
      </div>

      {/* 12 Lab Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {PRACTICE_LABS.map((lab) => {
          const result = progress.labResults[lab.id];
          return (
            <article
              key={lab.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-semibold text-teal-700 dark:text-teal-400 tabular-nums">
                    LAB {String(lab.number).padStart(2, '0')} · {lab.estimatedMinutes} min
                  </span>
                  {result?.completed ? (
                    <span className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Completed
                    </span>
                  ) : (
                    <span className="text-slate-400 dark:text-slate-500">{lab.tasks.length} tasks</span>
                  )}
                </div>

                <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
                  {lab.title}
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {lab.skillsCovered.join(' · ')}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-500">
                  Pathways: {lab.qualificationTags.join(', ')}
                </p>

                {/* Lab-Specific Equipment Icons with Animated Tooltips */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  {getEquipmentForLab(lab.labType)
                    .slice(0, 3)
                    .map((eqId, idx) => (
                      <EquipmentTooltipIcon
                        key={eqId}
                        item={MEDICAL_EQUIPMENT[eqId]}
                        compact
                        align={idx === 0 ? 'left' : idx === 2 ? 'right' : 'center'}
                      />
                    ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                  {result
                    ? `Best: ${result.score}/${result.total} (${result.attempts} ${
                        result.attempts === 1 ? 'try' : 'tries'
                      })`
                    : 'Not attempted'}
                </span>
                <button
                  type="button"
                  onClick={() => startLab(lab.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-teal-700 hover:bg-teal-800 text-white transition-colors"
                >
                  <FlaskConical className="w-3.5 h-3.5" />
                  {result ? 'Practice Again' : 'Launch Lab'}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
