import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  RotateCcw,
  Search,
  Stethoscope,
  XCircle,
} from 'lucide-react';
import { CASE_STUDIES } from '../../data/caseStudies';
import { CaseStudy } from '../../types/education';
import { useProgress } from '../../context/ProgressContext';
import { MonitorRhythm } from '../animations/LiveBedsideMonitor';
import { VitalSignsDisplay } from '../animations/VitalSignsDisplay';
import { CasePatientBodyVisualizer } from '../animations/CasePatientBodyVisualizer';
import { VitalsHistoryGraph, VitalsHistoryPoint } from '../animations/VitalsHistoryGraph';
import { TopicMatchedAnimationStage } from '../animations/TopicMatchedAnimationStage';

function parseFirstNumber(text: string, fallback: number): number {
  const m = text.match(/(\d+(\.\d+)?)/);
  return m ? parseFloat(m[1]) : fallback;
}

function parseSystolicBp(bpText: string, fallback = 122): number {
  const m = bpText.match(/(\d+)\s*\//);
  return m ? parseInt(m[1], 10) : fallback;
}

export const CaseStudiesView: React.FC = () => {
  const { progress, completedCaseStudiesCount, recordCaseStudyResult } = useProgress();
  const [search, setSearch] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState('ALL');
  const [selectedDifficulty, setSelectedDifficulty] = useState<'ALL' | CaseStudy['difficulty']>('ALL');
  const [activeCaseId, setActiveCaseId] = useState<string | null>(null);

  const [stageIdx, setStageIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [stageSubmitted, setStageSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [lastOutcome, setLastOutcome] = useState<'baseline' | 'improved' | 'deteriorated'>('baseline');
  const [vitalsHistory, setVitalsHistory] = useState<VitalsHistoryPoint[]>([]);
  const [finished, setFinished] = useState(false);

  const specialties = useMemo(
    () => ['ALL', ...Array.from(new Set(CASE_STUDIES.map((c) => c.specialty)))],
    []
  );

  const filteredCases = useMemo(() => {
    const q = search.trim().toLowerCase();
    return CASE_STUDIES.filter((c) => {
      if (selectedSpecialty !== 'ALL' && c.specialty !== selectedSpecialty) return false;
      if (selectedDifficulty !== 'ALL' && c.difficulty !== selectedDifficulty) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.condition.toLowerCase().includes(q) ||
        c.specialty.toLowerCase().includes(q) ||
        c.patientIntro.toLowerCase().includes(q)
      );
    });
  }, [search, selectedSpecialty, selectedDifficulty]);

  const activeCase = CASE_STUDIES.find((c) => c.id === activeCaseId) || null;

  const openCase = (caseId: string) => {
    const found = CASE_STUDIES.find((c) => c.id === caseId);
    setActiveCaseId(caseId);
    setStageIdx(0);
    setSelectedOption(null);
    setStageSubmitted(false);
    setScore(0);
    setLastOutcome('baseline');
    setFinished(false);
    if (found) {
      const baseHr = Math.round(parseFirstNumber(found.vitals.pulse, 96));
      const baseRr = Math.round(parseFirstNumber(found.vitals.respiration, 22));
      const baseSpo2 = Math.round(parseFirstNumber(found.vitals.spo2, 95));
      const baseSbp = parseSystolicBp(found.vitals.bloodPressure, 124);
      setVitalsHistory([
        {
          timeLabel: '0m',
          stageLabel: 'Admission Triage',
          hr: baseHr,
          spo2: baseSpo2,
          rr: baseRr,
          sbp: baseSbp,
          outcome: 'baseline',
        },
      ]);
    } else {
      setVitalsHistory([]);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitStage = () => {
    if (!activeCase || selectedOption === null) return;
    const stage = activeCase.stages[stageIdx];
    const isRight = selectedOption === stage.correctIndex;
    const nextScore = isRight ? score + 1 : score;
    const outcome: 'improved' | 'deteriorated' = isRight ? 'improved' : 'deteriorated';

    const baseHr = parseFirstNumber(activeCase.vitals.pulse, 96);
    const baseRr = parseFirstNumber(activeCase.vitals.respiration, 22);
    const baseSpo2 = parseFirstNumber(activeCase.vitals.spo2, 95);
    const baseSbp = parseSystolicBp(activeCase.vitals.bloodPressure, 124);
    const deltaImprove = nextScore * 0.25;

    const nextHr = isRight
      ? Math.round(baseHr + (82 - baseHr) * deltaImprove)
      : Math.min(155, Math.round(baseHr + 14));
    const nextRr = isRight
      ? Math.round(baseRr + (16 - baseRr) * deltaImprove)
      : Math.min(36, Math.round(baseRr + 4));
    const nextSpo2 = isRight
      ? Math.min(99, Math.round(baseSpo2 + (98 - baseSpo2) * deltaImprove))
      : Math.max(84, Math.round(baseSpo2 - 3));
    const nextSbp = isRight
      ? Math.round(baseSbp + (120 - baseSbp) * deltaImprove)
      : baseSbp > 140
      ? Math.min(210, baseSbp + 12)
      : Math.max(76, baseSbp - 10);

    if (isRight) {
      setScore(nextScore);
    }
    setLastOutcome(outcome);
    setVitalsHistory((prev) => [
      ...prev,
      {
        timeLabel: `+${(stageIdx + 1) * 15}m`,
        stageLabel: stage.stageTitle,
        hr: nextHr,
        spo2: nextSpo2,
        rr: nextRr,
        sbp: nextSbp,
        outcome,
      },
    ]);
    setStageSubmitted(true);
  };

  const handleNextStage = () => {
    if (!activeCase) return;
    if (stageIdx < activeCase.stages.length - 1) {
      setStageIdx((i) => i + 1);
      setSelectedOption(null);
      setStageSubmitted(false);
    } else {
      setFinished(true);
      recordCaseStudyResult(activeCase.id, activeCase.title, score, activeCase.stages.length);
    }
  };

  if (activeCase) {
    const stage = activeCase.stages[stageIdx];
    const pct = Math.round((score / activeCase.stages.length) * 100);

    // Derive dynamic animated vitals reflecting clinical progress
    const baseHr = parseFirstNumber(activeCase.vitals.pulse, 96);
    const baseRr = parseFirstNumber(activeCase.vitals.respiration, 22);
    const baseSpo2 = parseFirstNumber(activeCase.vitals.spo2, 95);

    const deltaImprove = score * 0.25;
    const liveHr =
      lastOutcome === 'deteriorated'
        ? Math.min(155, baseHr + 14)
        : Math.round(baseHr + (82 - baseHr) * deltaImprove);
    const liveRr =
      lastOutcome === 'deteriorated'
        ? Math.min(36, baseRr + 4)
        : Math.round(baseRr + (16 - baseRr) * deltaImprove);
    const liveSpo2 =
      lastOutcome === 'deteriorated'
        ? Math.max(84, baseSpo2 - 3)
        : Math.min(99, Math.round(baseSpo2 + (98 - baseSpo2) * deltaImprove));

    const inferredRhythm: MonitorRhythm =
      activeCase.condition.toLowerCase().includes('coronary') ||
      activeCase.condition.toLowerCase().includes('myocardial')
        ? lastOutcome === 'improved'
          ? 'NSR'
          : 'STEMI'
        : 'NSR';

    const monitorStatus =
      lastOutcome === 'deteriorated'
        ? { label: 'CLINICAL ALERT — REASSESS INTERVENTION', tone: 'alert' as const }
        : score > 0
        ? {
            label: `PATIENT RESPONDING TO NURSING CARE (${score}/${activeCase.stages.length})`,
            tone: 'nominal' as const,
          }
        : { label: 'INITIAL PRESENTATION — ASSESS PATIENT', tone: 'caution' as const };

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setActiveCaseId(null)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" /> All 20 Case Studies
          </button>
          <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
            Case #{String(activeCase.number).padStart(2, '0')} · {activeCase.specialty} ·{' '}
            {activeCase.difficulty}
          </span>
        </div>

        {/* Recharts Live Pulse & SpO2 Telemetry Waves + Interactive Anatomical Patient Body */}
        <VitalSignsDisplay
          key={`vitals-${activeCase.id}`}
          hr={liveHr}
          rr={liveRr}
          spo2={liveSpo2}
          bp={activeCase.vitals.bloodPressure}
          temp={activeCase.vitals.temperature}
          rhythm={inferredRhythm}
          statusLabel={monitorStatus.label}
          statusTone={monitorStatus.tone}
          patientName={activeCase.condition}
        />

        <CasePatientBodyVisualizer
          key={activeCase.id}
          caseStudy={activeCase}
          score={score}
          totalStages={activeCase.stages.length}
          lastOutcome={lastOutcome}
          liveHr={liveHr}
          liveRr={liveRr}
          liveSpo2={liveSpo2}
        />

        {/* Dashboard-Style 3D Clinical & Anatomy Animation for This Case */}
        <TopicMatchedAnimationStage
          key={`case-anim-${activeCase.id}`}
          lessonTitle={`${activeCase.title} ${activeCase.condition}`}
          diagramKind={
            activeCase.specialty.toLowerCase().includes('cardio')
              ? 'cardiovascular'
              : activeCase.specialty.toLowerCase().includes('respir')
              ? 'respiratory'
              : 'nursing-process'
          }
          caption={`Interactive 3D anatomical & clinical mechanism matched to ${activeCase.condition}.`}
          compact
        />

        {/* Recharts Vitals History Trend Graph */}
        {vitalsHistory.length > 0 && (
          <VitalsHistoryGraph
            history={vitalsHistory}
            conditionName={activeCase.condition}
          />
        )}

        {/* Patient Chart Header */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400">
              Interactive Animated Patient Scenario · {activeCase.condition}
            </p>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50 mt-1">
              {activeCase.title}
            </h1>
            <p className="text-sm text-slate-700 dark:text-slate-300 mt-2 leading-relaxed">
              {activeCase.patientIntro}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5">
              <p className="font-semibold text-slate-900 dark:text-slate-100">Presenting Symptoms</p>
              <ul className="space-y-1 text-slate-600 dark:text-slate-300 list-disc pl-4">
                {activeCase.presentingSymptoms.map((sym, i) => (
                  <li key={i}>{sym}</li>
                ))}
              </ul>
            </div>

            <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5">
              <p className="font-semibold text-slate-900 dark:text-slate-100">Patient History</p>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                {activeCase.patientHistory}
              </p>
            </div>

            <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5">
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                Possible Nursing Diagnoses
              </p>
              <ul className="space-y-1 text-slate-600 dark:text-slate-300 list-disc pl-4">
                {activeCase.possibleNursingDiagnoses.map((dx, i) => (
                  <li key={i}>{dx}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Animated Progressive Clinical Stage */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5 overflow-hidden">
          <AnimatePresence mode="wait">
            {finished ? (
              <motion.div
                key="case-done"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-5"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-7 h-7 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <div>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50">
                      Case Completed — {score}/{activeCase.stages.length} ({pct}%)
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                      Clinical Takeaway: {activeCase.clinicalTakeaway}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => openCase(activeCase.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-teal-700 hover:bg-teal-800 text-white"
                  >
                    <RotateCcw className="w-4 h-4" /> Re-run Case Study
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveCaseId(null)}
                    className="px-4 py-2 rounded-lg text-sm font-semibold border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200"
                  >
                    Browse Other Cases
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key={`stage-${stageIdx}`}
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div>
                    <p className="text-xs font-mono font-semibold text-teal-700 dark:text-teal-400 uppercase">
                      Stage {stageIdx + 1} of {activeCase.stages.length} · {stage.stageTitle}
                    </p>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                      {stage.prompt}
                    </h2>
                  </div>
                  <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                    Score: {score}/{activeCase.stages.length}
                  </span>
                </div>

                <p className="text-sm text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-950 p-3.5 rounded-lg border border-slate-200 dark:border-slate-800">
                  {stage.clinicalContext}
                </p>

                <div className="space-y-2">
                  {stage.options.map((opt, idx) => {
                    const isSel = selectedOption === idx;
                    const isCorrect = idx === stage.correctIndex;
                    let cls =
                      'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 hover:border-teal-500';
                    if (stageSubmitted) {
                      if (isCorrect) {
                        cls =
                          'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100';
                      } else if (isSel && !isCorrect) {
                        cls =
                          'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-950 dark:text-rose-100';
                      }
                    } else if (isSel) {
                      cls =
                        'border-teal-600 bg-teal-50 dark:bg-teal-950/50 text-teal-950 dark:text-teal-100';
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={stageSubmitted}
                        onClick={() => setSelectedOption(idx)}
                        className={`w-full text-left px-4 py-3 rounded-lg border text-sm transition-colors ${cls}`}
                      >
                        <span className="font-mono text-xs font-semibold mr-2">
                          {String.fromCharCode(65 + idx)}.
                        </span>
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {!stageSubmitted ? (
                  <button
                    type="button"
                    disabled={selectedOption === null}
                    onClick={handleSubmitStage}
                    className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-teal-700 hover:bg-teal-800 disabled:opacity-40 text-white"
                  >
                    Apply Nursing Intervention
                  </button>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-4"
                  >
                    <div
                      className={`p-4 rounded-xl border text-sm ${
                        selectedOption === stage.correctIndex
                          ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100'
                          : 'border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-950 dark:text-rose-100'
                      }`}
                    >
                      <p className="font-semibold flex items-center gap-1.5">
                        {selectedOption === stage.correctIndex ? (
                          <>
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            Patient Stabilizing — Sound Clinical Reasoning
                          </>
                        ) : (
                          <>
                            <XCircle className="w-4 h-4 text-rose-600" />
                            Monitor Alert — Review Safe Nursing Priority
                          </>
                        )}
                      </p>
                      <p className="mt-1 leading-relaxed">{stage.rationale}</p>
                    </div>

                    <button
                      type="button"
                      onClick={handleNextStage}
                      className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900"
                    >
                      {stageIdx < activeCase.stages.length - 1
                        ? 'Continue to Next Stage →'
                        : 'Finish Case & Save Record'}
                    </button>
                  </motion.div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400">
            Animated Clinical Reasoning Scenarios
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 mt-1">
            20 Interactive Patient Case Studies
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Each scenario features a live bedside telemetry monitor that dynamically responds to your clinical decisions.
          </p>
        </div>
        <div className="text-xs font-mono text-slate-600 dark:text-slate-300 tabular-nums">
          Completed: {completedCaseStudiesCount} / {CASE_STUDIES.length}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search condition (e.g., Diabetes, Sepsis, PPH, Stroke)..."
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-teal-600"
          />
        </div>

        <select
          value={selectedSpecialty}
          onChange={(e) => setSelectedSpecialty(e.target.value)}
          aria-label="Filter by clinical specialty"
          className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-800 dark:text-slate-200"
        >
          {specialties.map((s) => (
            <option key={s} value={s}>
              {s === 'ALL' ? 'All Specialties' : s}
            </option>
          ))}
        </select>

        <select
          value={selectedDifficulty}
          onChange={(e) => setSelectedDifficulty(e.target.value as 'ALL' | CaseStudy['difficulty'])}
          aria-label="Filter by difficulty"
          className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-800 dark:text-slate-200"
        >
          <option value="ALL">All Difficulties</option>
          <option value="Beginner">Beginner</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Advanced">Advanced</option>
        </select>
      </div>

      {/* Case Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredCases.map((c) => {
          const rec = progress.caseStudyResults[c.id];
          return (
            <motion.article
              key={c.id}
              whileHover={{ y: -2 }}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-mono font-semibold text-teal-700 dark:text-teal-400 tabular-nums">
                    CASE {String(c.number).padStart(2, '0')} · {c.specialty} · {c.difficulty}
                  </span>
                  {rec?.completed && (
                    <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5" /> {rec.score}/{rec.total}
                    </span>
                  )}
                </div>

                <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">{c.title}</h2>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                  {c.patientIntro}
                </p>
                <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                  BP {c.vitals.bloodPressure} · HR {c.vitals.pulse} · SpO2 {c.vitals.spo2}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-xs text-slate-500 dark:text-slate-400 inline-flex items-center gap-1">
                  <ClipboardList className="w-3.5 h-3.5" /> {c.stages.length} live stages
                </span>
                <button
                  type="button"
                  onClick={() => openCase(c.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-teal-700 hover:bg-teal-800 text-white"
                >
                  <Stethoscope className="w-3.5 h-3.5" />
                  {rec ? 'Re-run Simulation' : 'Launch Patient Monitor'}
                </button>
              </div>
            </motion.article>
          );
        })}
      </div>
    </div>
  );
};
