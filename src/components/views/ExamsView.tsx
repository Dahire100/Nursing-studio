import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  BarChart3,
  CheckCircle2,
  Clock,
  Flag,
  Play,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { ALL_EXAM_QUESTIONS } from '../../data/examQuestions';
import { NURSING_COURSES } from '../../data/nursingCourses';
import { DifficultyLevel, ExamAttempt, MCQQuestion } from '../../types/education';
import { useProgress } from '../../context/ProgressContext';
import { TopicMatchedAnimationStage } from '../animations/TopicMatchedAnimationStage';

type ExamSubView = 'setup' | 'taking' | 'results' | 'incorrect-review' | 'analytics';

export const ExamsView: React.FC = () => {
  const { progress, recordExamAttempt } = useProgress();
  const [subView, setSubView] = useState<ExamSubView>('setup');

  // Config state
  const [mode, setMode] = useState<ExamAttempt['mode']>('Subject MCQ');
  const [courseId, setCourseId] = useState<string>('ALL');
  const [moduleNum, setModuleNum] = useState<number>(1);
  const [difficulty, setDifficulty] = useState<DifficultyLevel | 'Mixed'>('Mixed');
  const [questionCount, setQuestionCount] = useState<number>(15);

  // Active exam state
  const [questions, setQuestions] = useState<MCQQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState<number>(0);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [lastSummary, setLastSummary] = useState<{
    correct: number;
    total: number;
    pct: number;
    duration: number;
  } | null>(null);

  const matchingPool = useMemo(() => {
    return ALL_EXAM_QUESTIONS.filter((q) => {
      if (courseId !== 'ALL' && q.courseId !== courseId) return false;
      if (mode === 'Module Quiz' && q.moduleNumber !== moduleNum) return false;
      if (mode === 'Clinical Scenario' && q.questionType !== 'Clinical Scenario') return false;
      if (difficulty !== 'Mixed' && q.difficulty !== difficulty) return false;
      return true;
    });
  }, [courseId, mode, moduleNum, difficulty]);

  // Timer effect while taking exam
  useEffect(() => {
    if (subView !== 'taking') return;
    const interval = window.setInterval(() => {
      setElapsedSeconds((e) => e + 1);
      if (mode === 'Timed Mock Test') {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            window.clearInterval(interval);
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);
    return () => window.clearInterval(interval);
  }, [subView, mode]);

  // Auto-submit when Timed Mock Test hits 0
  useEffect(() => {
    if (subView === 'taking' && mode === 'Timed Mock Test' && secondsLeft === 0 && questions.length > 0 && elapsedSeconds > 0) {
      finalizeExam();
    }
  }, [secondsLeft]);

  const startExam = () => {
    if (matchingPool.length === 0) return;
    const shuffled = [...matchingPool].sort(() => Math.random() - 0.5);
    const count = Math.min(questionCount, shuffled.length);
    const selected = shuffled.slice(0, count);
    setQuestions(selected);
    setCurrentIdx(0);
    setAnswers({});
    setFlagged({});
    setElapsedSeconds(0);
    setSecondsLeft(mode === 'Timed Mock Test' ? count * 60 : 0);
    setSubView('taking');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const finalizeExam = () => {
    if (questions.length === 0) return;
    let correct = 0;
    const incorrectIds: string[] = [];
    questions.forEach((q) => {
      if (answers[q.id] === q.correctIndex) {
        correct++;
      } else {
        incorrectIds.push(q.id);
      }
    });
    const pct = Math.round((correct / questions.length) * 100);
    setLastSummary({ correct, total: questions.length, pct, duration: elapsedSeconds });
    recordExamAttempt({
      mode,
      courseId: courseId === 'ALL' ? 'ALL' : courseId,
      difficulty,
      totalQuestions: questions.length,
      correctCount: correct,
      scorePercent: pct,
      durationSeconds: elapsedSeconds,
      incorrectQuestionIds: incorrectIds,
    });
    setSubView('results');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const historicalIncorrectQuestions = useMemo(() => {
    const ids = new Set<string>();
    progress.examAttempts.forEach((a) => a.incorrectQuestionIds.forEach((id) => ids.add(id)));
    return ALL_EXAM_QUESTIONS.filter((q) => ids.has(q.id));
  }, [progress.examAttempts]);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      {/* Header & Sub-Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400">
            Nursing Assessment & Licensure Prep
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 mt-1">
            Nursing Exam Engine ({ALL_EXAM_QUESTIONS.length} MCQs)
          </h1>
        </div>

        {subView !== 'taking' && (
          <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1">
            {(
              [
                ['setup', 'Build Exam'],
                ['incorrect-review', `Review Missed (${historicalIncorrectQuestions.length})`],
                ['analytics', 'Analytics'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setSubView(id)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                  subView === id || (subView === 'results' && id === 'setup')
                    ? 'bg-teal-700 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* SETUP VIEW */}
      {subView === 'setup' && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6">
          {/* Exam Mode Selector */}
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              1. Exam Mode
            </label>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
              {(
                [
                  ['Subject MCQ', 'Topic mastery across one or all courses'],
                  ['Module Quiz', 'Target a specific module (1–5)'],
                  ['Clinical Scenario', 'Bedside prioritization & patient vignettes'],
                  ['Timed Mock Test', 'Countdown exam (1 min/question)'],
                ] as const
              ).map(([m, desc]) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  className={`text-left p-3.5 rounded-xl border transition-colors ${
                    mode === m
                      ? 'border-teal-600 bg-teal-50 dark:bg-teal-950/50'
                      : 'border-slate-200 dark:border-slate-800 hover:border-teal-500'
                  }`}
                >
                  <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{m}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Course, Module, Difficulty, Count */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <label className="space-y-1.5 text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-300">2. Nursing Course</span>
              <select
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
              >
                <option value="ALL">All 15 Nursing Courses (Mixed)</option>
                {NURSING_COURSES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code}: {c.shortTitle}
                  </option>
                ))}
              </select>
            </label>

            {mode === 'Module Quiz' && (
              <label className="space-y-1.5 text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-300">Module Number</span>
                <select
                  value={moduleNum}
                  onChange={(e) => setModuleNum(Number(e.target.value))}
                  className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
                >
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>
                      Module {n}
                    </option>
                  ))}
                </select>
              </label>
            )}

            <label className="space-y-1.5 text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-300">3. Difficulty Level</span>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as DifficultyLevel | 'Mixed')}
                className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
              >
                <option value="Mixed">Mixed Difficulty</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </label>

            <label className="space-y-1.5 text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-300">4. Question Count</span>
              <select
                value={questionCount}
                onChange={(e) => setQuestionCount(Number(e.target.value))}
                className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
              >
                <option value={10}>10 Questions</option>
                <option value={15}>15 Questions</option>
                <option value={25}>25 Questions</option>
                <option value={40}>40 Questions</option>
              </select>
            </label>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs font-mono text-slate-600 dark:text-slate-300 tabular-nums">
              Matching Bank: {matchingPool.length} questions available · Will launch{' '}
              {Math.min(questionCount, matchingPool.length)} questions
            </p>
            <button
              type="button"
              disabled={matchingPool.length === 0}
              onClick={startExam}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold bg-teal-700 hover:bg-teal-800 disabled:opacity-40 text-white"
            >
              <Play className="w-4 h-4 fill-current" />
              Start {mode}
            </button>
          </div>
        </section>
      )}

      {/* TAKING EXAM VIEW */}
      {subView === 'taking' && questions[currentIdx] && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Active Question Card */}
          <section className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
              <span className="text-xs font-mono font-semibold text-teal-700 dark:text-teal-400 tabular-nums">
                Question {currentIdx + 1} / {questions.length} · {questions[currentIdx].difficulty} ·{' '}
                {questions[currentIdx].questionType}
              </span>
              <div className="flex items-center gap-3">
                {mode === 'Timed Mock Test' && (
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-mono font-bold tabular-nums ${
                      secondsLeft < 60 ? 'text-rose-600' : 'text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" /> {formatTimer(secondsLeft)}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() =>
                    setFlagged((prev) => ({
                      ...prev,
                      [questions[currentIdx].id]: !prev[questions[currentIdx].id],
                    }))
                  }
                  className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded border ${
                    flagged[questions[currentIdx].id]
                      ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <Flag className="w-3 h-3" />
                  {flagged[questions[currentIdx].id] ? 'Flagged' : 'Flag'}
                </button>
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={questions[currentIdx].id}
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -18 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-4"
              >
                <h2 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-50 leading-relaxed">
                  {questions[currentIdx].question}
                </h2>

                <div className="space-y-2.5">
                  {questions[currentIdx].options.map((opt, idx) => {
                    const selected = answers[questions[currentIdx].id] === idx;
                    return (
                      <motion.button
                        key={idx}
                        whileTap={{ scale: 0.99 }}
                        type="button"
                        onClick={() =>
                          setAnswers((prev) => ({ ...prev, [questions[currentIdx].id]: idx }))
                        }
                        className={`w-full text-left px-4 py-3 rounded-lg border text-sm transition-colors ${
                          selected
                            ? 'border-teal-600 bg-teal-50 dark:bg-teal-950/50 text-teal-950 dark:text-teal-100 font-medium'
                            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 hover:border-teal-500'
                        }`}
                      >
                        <span className="font-mono text-xs font-bold mr-2.5">
                          {String.fromCharCode(65 + idx)}.
                        </span>
                        {opt}
                      </motion.button>
                    );
                  })}
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => i - 1)}
                className="px-4 py-2 rounded-lg text-sm font-medium border border-slate-200 dark:border-slate-700 disabled:opacity-40 text-slate-700 dark:text-slate-200"
              >
                ← Previous
              </button>

              {currentIdx < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIdx((i) => i + 1)}
                  className="px-4 py-2 rounded-lg text-sm font-semibold bg-teal-700 hover:bg-teal-800 text-white"
                >
                  Next Question →
                </button>
              ) : (
                <button
                  type="button"
                  onClick={finalizeExam}
                  className="px-5 py-2 rounded-lg text-sm font-semibold bg-emerald-700 hover:bg-emerald-800 text-white"
                >
                  Submit Exam ({Object.keys(answers).length}/{questions.length} Answered)
                </button>
              )}
            </div>
          </section>

          {/* Question Palette */}
          <aside className="lg:col-span-4 space-y-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-900 dark:text-slate-100">Question Navigator</span>
              <span className="font-mono text-slate-500 tabular-nums">
                {Object.keys(answers).length}/{questions.length} answered
              </span>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {questions.map((q, idx) => {
                const isCurr = idx === currentIdx;
                const isAns = answers[q.id] !== undefined;
                const isFlag = flagged[q.id];
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIdx(idx)}
                    className={`h-9 rounded-lg font-mono text-xs font-semibold border transition-colors ${
                      isCurr
                        ? 'border-teal-700 bg-teal-700 text-white'
                        : isFlag
                        ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-200'
                        : isAns
                        ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={finalizeExam}
              className="w-full py-2.5 rounded-lg text-xs font-semibold bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900"
            >
              Finish & Grade Now
            </button>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400 mb-2">
                3D Visual Clinical Reference
              </p>
              <TopicMatchedAnimationStage
                key={`exam-anim-${questions[currentIdx].id}`}
                courseId={questions[currentIdx].courseId}
                lessonTitle={questions[currentIdx].question}
                diagramKind="nursing-process"
                compact
              />
            </div>
          </aside>
        </div>
      )}

      {/* RESULTS & RATIONALE VIEW */}
      {subView === 'results' && lastSummary && (
        <div className="space-y-6">
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="flex items-center gap-5">
              {/* Animated Radial Score Gauge */}
              <div className="relative w-20 h-20 shrink-0">
                <svg viewBox="0 0 80 80" className="w-full h-full -rotate-90">
                  <circle
                    cx="40"
                    cy="40"
                    r="33"
                    fill="none"
                    stroke="currentColor"
                    className="text-slate-200 dark:text-slate-800"
                    strokeWidth="7"
                  />
                  <motion.circle
                    cx="40"
                    cy="40"
                    r="33"
                    fill="none"
                    stroke={lastSummary.pct >= 70 ? '#059669' : '#d97706'}
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray={2 * Math.PI * 33}
                    initial={{ strokeDashoffset: 2 * Math.PI * 33 }}
                    animate={{
                      strokeDashoffset: 2 * Math.PI * 33 * (1 - lastSummary.pct / 100),
                    }}
                    transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
                  />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center font-mono text-sm font-bold text-slate-900 dark:text-slate-50 tabular-nums">
                  {lastSummary.pct}%
                </span>
              </div>

              <div className="space-y-1">
                <p className="text-xs font-semibold text-teal-700 dark:text-teal-400">
                  Exam Graded &amp; Recorded
                </p>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-50 font-mono tabular-nums">
                  Score: {lastSummary.correct} / {lastSummary.total}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Time elapsed: {formatTimer(lastSummary.duration)} ·{' '}
                  {lastSummary.pct >= 70
                    ? 'Pass benchmark (≥ 70%) achieved.'
                    : 'Review rationales below and retake to exceed 70%.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSubView('setup')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-teal-700 hover:bg-teal-800 text-white self-start sm:self-auto"
            >
              <RotateCcw className="w-4 h-4" /> Take Another Exam
            </button>
          </section>

          <div className="space-y-3">
            {questions.map((q, idx) => {
              const userAns = answers[q.id];
              const isCorrect = userAns === q.correctIndex;
              return (
                <article
                  key={q.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {idx + 1}. {q.question}
                    </p>
                    {isCorrect ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    ) : (
                      <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Your Answer:{' '}
                    <span className={isCorrect ? 'text-emerald-700 dark:text-emerald-400 font-semibold' : 'text-rose-700 dark:text-rose-400 font-semibold'}>
                      {userAns !== undefined ? q.options[userAns] : 'Unanswered'}
                    </span>
                  </p>
                  {!isCorrect && (
                    <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                      Correct Answer: {q.options[q.correctIndex]}
                    </p>
                  )}
                  <p className="text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-950 p-3 rounded-lg border border-slate-200 dark:border-slate-800 leading-relaxed">
                    <span className="font-semibold text-slate-900 dark:text-slate-100">Rationale: </span>
                    {q.explanation}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* INCORRECT ANSWER REVIEW */}
      {subView === 'incorrect-review' && (
        <section className="space-y-4">
          {historicalIncorrectQuestions.length === 0 ? (
            <div className="p-8 text-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-500 dark:text-slate-400">
              No incorrect exam answers recorded yet. Complete an exam to build your personalized missed-question review bank.
            </div>
          ) : (
            historicalIncorrectQuestions.map((q) => (
              <article
                key={q.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2"
              >
                <p className="text-xs font-mono text-teal-700 dark:text-teal-400">
                  {NURSING_COURSES.find((c) => c.id === q.courseId)?.shortTitle || q.courseId} · Module {q.moduleNumber} · {q.difficulty}
                </p>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{q.question}</p>
                <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  Correct Answer: {q.options[q.correctIndex]}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {q.explanation}
                </p>
              </article>
            ))
          )}
        </section>
      )}

      {/* PERFORMANCE ANALYTICS */}
      {subView === 'analytics' && (
        <section className="space-y-5">
          {progress.examAttempts.length === 0 ? (
            <div className="p-8 text-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-500 dark:text-slate-400">
              No exam attempts recorded yet. Take a Subject MCQ or Timed Mock Test to track exam analytics.
            </div>
          ) : (
            <>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                    <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                      Exam Score Progression Trend
                    </h2>
                  </div>
                  <span className="text-xs font-mono text-slate-500">Target Pass: 70%</span>
                </div>
                <div className="h-52 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={[...progress.examAttempts]
                        .reverse()
                        .slice(-12)
                        .map((a, i) => ({
                          name: `#${i + 1}`,
                          score: a.scorePercent,
                          mode: a.mode,
                        }))}
                      margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="examScoreGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#0f766e" stopOpacity={0.35} />
                          <stop offset="95%" stopColor="#0f766e" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.2} />
                      <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} unit="%" />
                      <Tooltip
                        formatter={(val) => [`${val ?? 0}%`, 'Score']}
                        contentStyle={{
                          borderRadius: '8px',
                          borderColor: '#cbd5e1',
                          fontSize: '12px',
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="score"
                        stroke="#0d9488"
                        strokeWidth={2.5}
                        fill="url(#examScoreGrad)"
                        animationDuration={650}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                  <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    Recent Exam Attempts ({progress.examAttempts.length})
                  </h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                        <th className="py-2 pr-3">Date</th>
                        <th className="py-2 pr-3">Mode</th>
                        <th className="py-2 pr-3">Course</th>
                        <th className="py-2 pr-3">Difficulty</th>
                        <th className="py-2 text-right">Score</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {progress.examAttempts.map((a) => (
                        <tr key={a.id} className="text-slate-700 dark:text-slate-300">
                          <td className="py-2.5 pr-3 font-mono tabular-nums">
                            {new Date(a.date).toLocaleDateString()}
                          </td>
                          <td className="py-2.5 pr-3 font-medium">{a.mode}</td>
                          <td className="py-2.5 pr-3">
                            {a.courseId === 'ALL'
                              ? 'All Subjects'
                              : NURSING_COURSES.find((c) => c.id === a.courseId)?.shortTitle || a.courseId}
                          </td>
                          <td className="py-2.5 pr-3">{a.difficulty}</td>
                          <td className="py-2.5 text-right font-mono font-bold tabular-nums">
                            {a.correctCount}/{a.totalQuestions} ({a.scorePercent}%)
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </section>
      )}
    </div>
  );
};
