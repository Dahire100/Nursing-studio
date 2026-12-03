import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Award, CheckCircle2, Lock, Printer, X } from 'lucide-react';
import { NURSING_COURSES } from '../../data/nursingCourses';
import { Course } from '../../types/education';
import { useProgress } from '../../context/ProgressContext';

export const CertificatesView: React.FC = () => {
  const { progress, getCourseCompletionPct, getBestCourseExamPct, isCertificateEarned } =
    useProgress();
  const [previewCourse, setPreviewCourse] = useState<Course | null>(null);

  const earnedCount = NURSING_COURSES.filter((c) => isCertificateEarned(c.id)).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400">
            Verified Course Completion Credentials
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 mt-1">
            Nursing Department Certificates
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Certificates unlock strictly upon completing 100% of course lessons OR ≥ 80% lessons plus ≥ 70% on that course exam.
          </p>
        </div>
        <span className="text-xs font-mono font-semibold text-teal-700 dark:text-teal-400 tabular-nums">
          Earned: {earnedCount} / {NURSING_COURSES.length}
        </span>
      </div>

      {/* Certificate Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {NURSING_COURSES.map((course) => {
          const pct = getCourseCompletionPct(course.id);
          const exam = getBestCourseExamPct(course.id);
          const earned = isCertificateEarned(course.id);

          return (
            <article
              key={course.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-semibold text-teal-700 dark:text-teal-400">
                    {course.code}
                  </span>
                  {earned ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Earned
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-slate-400">
                      <Lock className="w-3.5 h-3.5" /> Locked
                    </span>
                  )}
                </div>

                <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
                  {course.title}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                  Lessons: {pct}% · Best Course Exam: {exam !== null ? `${exam}%` : 'Not attempted'}
                </p>

                <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <motion.div
                    className={`h-full ${earned ? 'bg-emerald-600' : 'bg-teal-600'}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => setPreviewCourse(course)}
                className={`w-full py-2 rounded-lg text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 ${
                  earned
                    ? 'bg-teal-700 hover:bg-teal-800 text-white'
                    : 'border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <Award className="w-3.5 h-3.5" />
                {earned ? 'View & Print Certificate' : 'Preview Sample Certificate'}
              </button>
            </article>
          );
        })}
      </div>

      {/* Certificate Modal */}
      <AnimatePresence>
      {previewCourse && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: 'spring', stiffness: 280, damping: 26 }}
            className="w-full max-w-3xl bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-2xl"
          >
            <div className="no-print px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                {isCertificateEarned(previewCourse.id)
                  ? 'Verified Course Completion Certificate'
                  : 'Sample Preview — Complete Course Requirements to Unlock'}
              </span>
              <div className="flex items-center gap-2">
                {isCertificateEarned(previewCourse.id) && (
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-teal-700 hover:bg-teal-800 text-white"
                  >
                    <Printer className="w-3.5 h-3.5" /> Print / Save PDF
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setPreviewCourse(null)}
                  aria-label="Close certificate preview"
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Printable Certificate Body */}
            <div className="p-8 sm:p-12 bg-white text-slate-900">
              <div className="border-4 border-double border-teal-800 p-8 sm:p-10 text-center space-y-5 relative">
                {!isCertificateEarned(previewCourse.id) && (
                  <p className="text-xs font-mono font-bold uppercase tracking-widest text-amber-700">
                    SAMPLE PREVIEW — REQUIREMENTS NOT YET MET
                  </p>
                )}

                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-teal-800">
                    Nursing Studio · Interactive Clinical Education
                  </p>
                  <h2 className="text-3xl font-bold tracking-tight text-slate-900 mt-2">
                    Certificate of Course Completion
                  </h2>
                </div>

                <p className="text-sm text-slate-600">This certifies that</p>

                <p className="text-2xl sm:text-3xl font-bold text-teal-900 border-b border-slate-300 pb-2 max-w-md mx-auto">
                  {progress.profile.fullName}
                </p>

                <p className="text-sm text-slate-700 max-w-xl mx-auto leading-relaxed">
                  has completed the structured educational curriculum, 12-step guided clinical lessons,
                  and competency assessments for
                </p>

                <div className="space-y-1">
                  <p className="text-xl font-bold text-slate-900">{previewCourse.title}</p>
                  <p className="text-xs font-mono text-slate-600">
                    {previewCourse.code} · {previewCourse.level} · Pathway:{' '}
                    {progress.profile.qualification} · {previewCourse.estimatedHours} Study Hours
                  </p>
                </div>

                <div className="pt-6 grid grid-cols-3 gap-4 border-t border-slate-200 text-xs text-slate-600">
                  <div>
                    <p className="font-mono font-semibold text-slate-900">
                      {progress.profile.learnerId}
                    </p>
                    <p className="mt-0.5">Learner ID</p>
                  </div>
                  <div>
                    <p className="font-mono font-semibold text-slate-900">
                      {new Date().toLocaleDateString()}
                    </p>
                    <p className="mt-0.5">Issue Date</p>
                  </div>
                  <div>
                    <p className="font-mono font-semibold text-slate-900">
                      {getCourseCompletionPct(previewCourse.id)}%
                    </p>
                    <p className="mt-0.5">Syllabus Completed</p>
                  </div>
                </div>

                <p className="text-[10px] text-slate-500 pt-2">
                  Educational completion certificate issued by Nursing Studio. Does not confer
                  statutory nursing registration, hospital credentialing, or clinical licensure.
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
      </AnimatePresence>
    </div>
  );
};
