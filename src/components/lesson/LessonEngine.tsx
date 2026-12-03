import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  PlayCircle,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import { Course, Lesson } from '../../types/education';
import { useProgress } from '../../context/ProgressContext';
import { getCourseLessons } from '../../data/nursingCourses';
import { TopicMatchedAnimationStage } from '../animations/TopicMatchedAnimationStage';

interface LessonEngineProps {
  course: Course;
  lesson: Lesson;
  onBack: () => void;
  onOpenLesson: (lessonId: string) => void;
}

export const LessonEngine: React.FC<LessonEngineProps> = ({
  course,
  lesson,
  onBack,
  onOpenLesson,
}) => {
  const { progress, markStepComplete, markLessonComplete, setLastVisitedLesson } = useProgress();
  const [stepIndex, setStepIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [submittedCheck, setSubmittedCheck] = useState(false);
  const [showLiveStage, setShowLiveStage] = useState(true);

  const courseLessons = useMemo(() => getCourseLessons(course), [course]);
  const currentLessonIdx = courseLessons.findIndex((l) => l.id === lesson.id);
  const prevLesson = currentLessonIdx > 0 ? courseLessons[currentLessonIdx - 1] : null;
  const nextLesson =
    currentLessonIdx >= 0 && currentLessonIdx < courseLessons.length - 1
      ? courseLessons[currentLessonIdx + 1]
      : null;

  const completedSteps = progress.completedSteps[lesson.id] || [];
  const isLessonCompleted = progress.completedLessons.includes(lesson.id);

  useEffect(() => {
    setStepIndex(0);
    setSelectedAnswer(null);
    setSubmittedCheck(false);
    setLastVisitedLesson(lesson.id);
    markStepComplete(lesson.id, 0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [lesson.id]);

  const currentStep = lesson.steps[stepIndex] || lesson.steps[0];

  const goToStep = (nextIdx: number) => {
    if (nextIdx < 0 || nextIdx >= lesson.steps.length) return;
    markStepComplete(lesson.id, stepIndex);
    markStepComplete(lesson.id, nextIdx);
    setStepIndex(nextIdx);
  };

  const handleSubmitCheck = () => {
    if (selectedAnswer === null || !currentStep.knowledgeCheck) return;
    setSubmittedCheck(true);
    if (selectedAnswer === currentStep.knowledgeCheck.correctIndex) {
      markLessonComplete(lesson.id, lesson.title);
    }
  };

  const handleRetryCheck = () => {
    setSelectedAnswer(null);
    setSubmittedCheck(false);
  };

  const stepProgressPct = Math.round(
    (new Set([...completedSteps, stepIndex]).size / lesson.steps.length) * 100
  );

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Top Lesson Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Nursing Curriculum</span>
          </button>

          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
              {course.code} · Module {lesson.moduleNumber} · Lesson {lesson.lessonNumber} ·{' '}
              {lesson.durationMinutes} min
            </span>
            <button
              type="button"
              onClick={() => setShowLiveStage((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                showLiveStage
                  ? 'bg-teal-50 dark:bg-teal-950/60 border-teal-300 dark:border-teal-800 text-teal-800 dark:text-teal-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              <PlayCircle className="w-3.5 h-3.5" />
              {showLiveStage ? 'Hide Concept Animation' : 'Show Concept Animation'}
            </button>
          </div>
        </div>

        <div className="mt-3 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400">
              {course.title}
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50 mt-0.5">
              {lesson.title}
            </h1>
          </div>

          <div className="text-left sm:text-right shrink-0">
            <p className="text-xs text-slate-500 dark:text-slate-400">Lesson Progress</p>
            <p className="text-sm font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
              Step {stepIndex + 1} / {lesson.steps.length} ·{' '}
              {isLessonCompleted ? 'Completed' : `${stepProgressPct}%`}
            </p>
          </div>
        </div>

        <div className="mt-4 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <motion.div
            className="h-full bg-teal-600 dark:bg-teal-500"
            initial={false}
            animate={{ width: `${isLessonCompleted ? 100 : stepProgressPct}%` }}
            transition={{ type: 'spring', stiffness: 120, damping: 20 }}
          />
        </div>
      </div>

      {/* Live Topic-Matched Realistic Medical Animation Stage */}
      {showLiveStage && !currentStep.diagramKind && (
        <TopicMatchedAnimationStage
          courseId={course.id}
          lessonTitle={lesson.title}
          diagramKind={lesson.diagramKind}
          caption={`Interactive Clinical Visualizer for ${lesson.title} — Interact directly with human physiology, drug mechanisms, and bedside interventions.`}
          compact
        />
      )}

      {/* Main Two-Column Guided Step Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Step Rail */}
        <aside className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <div className="flex items-center justify-between mb-3 px-1">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              12 Guided Learning Steps
            </h2>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
              {completedSteps.length}/{lesson.steps.length}
            </span>
          </div>

          <ol className="space-y-1">
            {lesson.steps.map((step, idx) => {
              const active = idx === stepIndex;
              const done = completedSteps.includes(idx) || isLessonCompleted;
              return (
                <li key={step.stepNumber}>
                  <button
                    type="button"
                    onClick={() => goToStep(idx)}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left text-sm transition-colors ${
                      active
                        ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-200 font-semibold'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    {done ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0 text-teal-600 dark:text-teal-400" />
                    ) : (
                      <Circle className="w-4 h-4 shrink-0 text-slate-300 dark:text-slate-700" />
                    )}
                    <span className="font-mono text-xs text-slate-400 dark:text-slate-500 w-5 shrink-0 tabular-nums">
                      {String(step.stepNumber).padStart(2, '0')}
                    </span>
                    <span className="truncate">{step.title}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </aside>

        {/* Animated Active Step Content Card */}
        <section className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 space-y-6 overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${lesson.id}-step-${currentStep.stepNumber}`}
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <p className="text-xs font-mono font-medium text-teal-700 dark:text-teal-400">
                    Step {currentStep.stepNumber} of {lesson.steps.length}
                  </p>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50 mt-0.5">
                    {currentStep.title}
                  </h2>
                </div>
                <BookOpen className="w-5 h-5 text-slate-400 shrink-0" />
              </div>

              <div className="space-y-4">
                <p className="text-base leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-line">
                  {currentStep.content}
                </p>

                {currentStep.bulletPoints && currentStep.bulletPoints.length > 0 && (
                  <ul className="space-y-2.5 pt-1">
                    {currentStep.bulletPoints.map((point, i) => (
                      <motion.li
                        key={i}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300"
                      >
                        <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-teal-600 dark:bg-teal-400 shrink-0" />
                        <span>{point}</span>
                      </motion.li>
                    ))}
                  </ul>
                )}

                {/* Step 7 Full Interactive Topic-Matched Clinical Simulator */}
                {currentStep.diagramKind && (
                  <div className="pt-2">
                    <TopicMatchedAnimationStage
                      courseId={course.id}
                      lessonTitle={lesson.title}
                      diagramKind={currentStep.diagramKind}
                      caption={currentStep.diagramCaption}
                    />
                  </div>
                )}

                {/* Step 10 Patient Safety Warning */}
                {currentStep.safetyAlert && (
                  <div className="p-4 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50/80 dark:bg-amber-950/40 flex items-start gap-3">
                    <ShieldAlert className="w-5 h-5 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                        Critical Patient Safety Check
                      </p>
                      <p className="text-sm text-amber-950 dark:text-amber-100 mt-1 leading-relaxed">
                        {currentStep.safetyAlert}
                      </p>
                    </div>
                  </div>
                )}

                {/* Step 12 Interactive Knowledge Check */}
                {currentStep.knowledgeCheck && (
                  <div className="mt-4 p-5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/60 space-y-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400">
                        Knowledge Check
                      </p>
                      <p className="text-base font-semibold text-slate-900 dark:text-slate-100 mt-1">
                        {currentStep.knowledgeCheck.question}
                      </p>
                    </div>

                    <div className="space-y-2">
                      {currentStep.knowledgeCheck.options.map((opt, idx) => {
                        const isSelected = selectedAnswer === idx;
                        const isCorrectOption = idx === currentStep.knowledgeCheck!.correctIndex;
                        let styleClass =
                          'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-teal-500';
                        if (submittedCheck) {
                          if (isCorrectOption) {
                            styleClass =
                              'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100';
                          } else if (isSelected && !isCorrectOption) {
                            styleClass =
                              'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-950 dark:text-rose-100';
                          }
                        } else if (isSelected) {
                          styleClass =
                            'border-teal-600 bg-teal-50 dark:bg-teal-950/50 text-teal-950 dark:text-teal-100';
                        }

                        return (
                          <button
                            key={idx}
                            type="button"
                            disabled={submittedCheck}
                            onClick={() => setSelectedAnswer(idx)}
                            className={`w-full text-left px-4 py-3 rounded-lg border text-sm transition-colors flex items-start gap-3 ${styleClass}`}
                          >
                            <span className="font-mono text-xs font-semibold mt-0.5 shrink-0">
                              {String.fromCharCode(65 + idx)}.
                            </span>
                            <span>{opt}</span>
                          </button>
                        );
                      })}
                    </div>

                    {!submittedCheck ? (
                      <button
                        type="button"
                        disabled={selectedAnswer === null}
                        onClick={handleSubmitCheck}
                        className="px-4 py-2 rounded-lg text-sm font-semibold bg-teal-700 hover:bg-teal-800 disabled:opacity-40 disabled:cursor-not-allowed text-white transition-colors"
                      >
                        Submit Answer & Complete Lesson
                      </button>
                    ) : (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="space-y-3"
                      >
                        {selectedAnswer === currentStep.knowledgeCheck.correctIndex ? (
                          <div className="p-3.5 rounded-lg border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-sm text-emerald-950 dark:text-emerald-100">
                            <p className="font-semibold flex items-center gap-1.5">
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                              Correct — Lesson Marked Complete
                            </p>
                            <p className="mt-1 leading-relaxed">
                              {currentStep.knowledgeCheck.explanation}
                            </p>
                          </div>
                        ) : (
                          <div className="p-3.5 rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-sm text-rose-950 dark:text-rose-100">
                            <p className="font-semibold flex items-center gap-1.5">
                              <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                              Not quite right — Review the rationale and retry
                            </p>
                            <p className="mt-1 leading-relaxed">
                              {currentStep.knowledgeCheck.explanation}
                            </p>
                            <button
                              type="button"
                              onClick={handleRetryCheck}
                              className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-slate-900 border border-rose-300 dark:border-rose-700 text-rose-800 dark:text-rose-200 hover:bg-rose-50"
                            >
                              <RotateCcw className="w-3.5 h-3.5" /> Try Again
                            </button>
                          </div>
                        )}
                      </motion.div>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Step Navigation Footer */}
          <div className="pt-5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              disabled={stepIndex === 0}
              onClick={() => goToStep(stepIndex - 1)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous Step
            </button>

            <div className="flex items-center gap-2">
              {stepIndex < lesson.steps.length - 1 ? (
                <button
                  type="button"
                  onClick={() => goToStep(stepIndex + 1)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white transition-colors"
                >
                  Next Step
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                nextLesson && (
                  <button
                    type="button"
                    onClick={() => onOpenLesson(nextLesson.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white transition-colors"
                  >
                    Next Lesson
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )
              )}
            </div>
          </div>

          {(prevLesson || nextLesson) && (
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              {prevLesson ? (
                <button
                  type="button"
                  onClick={() => onOpenLesson(prevLesson.id)}
                  className="text-left text-slate-600 dark:text-slate-400 hover:text-teal-700 dark:hover:text-teal-400 transition-colors"
                >
                  ← Previous Lesson: <span className="font-medium">{prevLesson.title}</span>
                </button>
              ) : (
                <span />
              )}
              {nextLesson && (
                <button
                  type="button"
                  onClick={() => onOpenLesson(nextLesson.id)}
                  className="text-right text-slate-600 dark:text-slate-400 hover:text-teal-700 dark:hover:text-teal-400 transition-colors"
                >
                  Next Lesson: <span className="font-medium">{nextLesson.title}</span> →
                </button>
              )}
            </div>
          )}
        </section>
      </div>

      {course.referenceSources.length > 0 && (
        <div className="text-xs text-slate-500 dark:text-slate-400 px-1">
          Clinical Reference Standards: {course.referenceSources.join(' · ')}
        </div>
      )}
    </div>
  );
};
