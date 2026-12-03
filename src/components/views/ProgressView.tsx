import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  Award,
  BookOpen,
  ClipboardCheck,
  Download,
  Flame,
  FlaskConical,
  Stethoscope,
} from 'lucide-react';
import { NURSING_COURSES, getCourseLessons } from '../../data/nursingCourses';
import { PRACTICE_LABS } from '../../data/practiceLabs';
import { CASE_STUDIES } from '../../data/caseStudies';
import { useProgress } from '../../context/ProgressContext';

export const ProgressView: React.FC = () => {
  const {
    progress,
    studyStreak,
    overallNursingCompletionPct,
    totalStepsCompleted,
    completedLabsCount,
    completedCaseStudiesCount,
    averageExamScorePct,
    getCourseCompletionPct,
    getBestCourseExamPct,
    isCertificateEarned,
    downloadProgressReportHtml,
  } = useProgress();

  const earnedCertificatesCount = NURSING_COURSES.filter((c) => isCertificateEarned(c.id)).length;

  const courseChartData = useMemo(
    () =>
      NURSING_COURSES.map((c) => ({
        code: c.code.replace('NUR-', 'N'),
        title: c.shortTitle,
        completion: getCourseCompletionPct(c.id),
      })),
    [getCourseCompletionPct]
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400">
            Persistent Academic Record
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 mt-1">
            Nursing Learning Progress
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            All metrics reflect your real completed lessons, labs, case scenarios, and exams stored locally.
          </p>
        </div>

        <button
          type="button"
          onClick={downloadProgressReportHtml}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-teal-700 hover:bg-teal-800 text-white self-start sm:self-auto"
        >
          <Download className="w-4 h-4" />
          Download Progress Report
        </button>
      </div>

      {/* KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-6 gap-3">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-1">
          <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-teal-600" /> Overall Syllabus
          </p>
          <p className="text-2xl font-bold font-mono text-slate-900 dark:text-slate-50 tabular-nums">
            {overallNursingCompletionPct}%
          </p>
          <p className="text-[11px] text-slate-500 tabular-nums">
            {progress.completedLessons.length}/375 lessons
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-1">
          <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-teal-600" /> Guided Steps
          </p>
          <p className="text-2xl font-bold font-mono text-slate-900 dark:text-slate-50 tabular-nums">
            {totalStepsCompleted}
          </p>
          <p className="text-[11px] text-slate-500">Steps completed</p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-1">
          <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <FlaskConical className="w-3.5 h-3.5 text-teal-600" /> Clinical Labs
          </p>
          <p className="text-2xl font-bold font-mono text-slate-900 dark:text-slate-50 tabular-nums">
            {completedLabsCount}/{PRACTICE_LABS.length}
          </p>
          <p className="text-[11px] text-slate-500">Passed (≥70%)</p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-1">
          <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Stethoscope className="w-3.5 h-3.5 text-teal-600" /> Case Studies
          </p>
          <p className="text-2xl font-bold font-mono text-slate-900 dark:text-slate-50 tabular-nums">
            {completedCaseStudiesCount}/{CASE_STUDIES.length}
          </p>
          <p className="text-[11px] text-slate-500">Scenarios solved</p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-1">
          <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <ClipboardCheck className="w-3.5 h-3.5 text-teal-600" /> Exam Average
          </p>
          <p className="text-2xl font-bold font-mono text-slate-900 dark:text-slate-50 tabular-nums">
            {averageExamScorePct !== null ? `${averageExamScorePct}%` : '--'}
          </p>
          <p className="text-[11px] text-slate-500 tabular-nums">
            {progress.examAttempts.length} attempts
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-1">
          <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 text-amber-500" /> Study Streak
          </p>
          <p className="text-2xl font-bold font-mono text-slate-900 dark:text-slate-50 tabular-nums">
            {studyStreak} {studyStreak === 1 ? 'day' : 'days'}
          </p>
          <p className="text-[11px] text-slate-500 tabular-nums">
            {earnedCertificatesCount} certificates earned
          </p>
        </div>
      </section>

      {/* Animated Recharts Syllabus Mastery Overview */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Visual Course Mastery Across All 15 Courses
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Hover any bar to inspect exact lesson completion percentage per course.
            </p>
          </div>
          <span className="text-xs font-mono text-teal-700 dark:text-teal-400 tabular-nums">
            Overall: {overallNursingCompletionPct}%
          </span>
        </div>

        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={courseChartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.2} />
              <XAxis dataKey="code" tick={{ fontSize: 10, fill: '#64748b' }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} unit="%" />
              <Tooltip
                formatter={(value) => [`${value ?? 0}%`, 'Lessons Completed']}
                labelFormatter={(label, payload) =>
                  payload?.[0]?.payload?.title ? `${label} · ${payload[0].payload.title}` : label
                }
                contentStyle={{
                  borderRadius: '8px',
                  borderColor: '#cbd5e1',
                  fontSize: '12px',
                }}
              />
              <Bar
                dataKey="completion"
                fill="#0f766e"
                radius={[4, 4, 0, 0]}
                animationDuration={700}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Course-Wise Mastery Table */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Course-Wise Mastery (All 15 Nursing Courses)
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Certificate unlocks at 100% lessons or ≥80% lessons + ≥70% course exam
          </span>
        </div>

        <div className="space-y-3">
          {NURSING_COURSES.map((course) => {
            const pct = getCourseCompletionPct(course.id);
            const lessons = getCourseLessons(course);
            const done = lessons.filter((l) => progress.completedLessons.includes(l.id)).length;
            const bestExam = getBestCourseExamPct(course.id);
            const earned = isCertificateEarned(course.id);

            return (
              <div
                key={course.id}
                className="p-3.5 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-mono font-semibold text-teal-700 dark:text-teal-400">
                      {course.code}
                    </span>
                    <span className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {course.title}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 font-mono text-slate-600 dark:text-slate-300 tabular-nums">
                    <span>
                      Lessons: {done}/{lessons.length} ({pct}%)
                    </span>
                    <span>·</span>
                    <span>Exam: {bestExam !== null ? `${bestExam}%` : '—'}</span>
                    {earned && (
                      <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold">
                        <Award className="w-3.5 h-3.5" /> Certified
                      </span>
                    )}
                  </div>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <motion.div
                    className="h-full bg-teal-600 dark:bg-teal-500"
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent Learning History */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
          Recent Learning Activity
        </h2>
        {progress.history.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Complete a lesson, practice lab, case study, or exam to populate your learning timeline.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {progress.history.slice(0, 15).map((entry) => (
              <li
                key={entry.id}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs"
              >
                <div>
                  <span className="font-mono uppercase text-teal-700 dark:text-teal-400 mr-2">
                    {entry.type}
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    {entry.title}
                  </span>
                  <p className="text-slate-500 dark:text-slate-400 mt-0.5">{entry.detail}</p>
                </div>
                <span className="font-mono text-slate-400 tabular-nums shrink-0">
                  {new Date(entry.timestamp).toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};
