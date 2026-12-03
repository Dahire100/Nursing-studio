import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  GraduationCap,
  Search,
} from 'lucide-react';
import { NURSING_COURSES, getCourseLessons } from '../../data/nursingCourses';
import { QUALIFICATION_PATHWAYS } from '../../data/qualifications';
import { Course, QualificationId } from '../../types/education';
import { useProgress } from '../../context/ProgressContext';

interface CoursesViewProps {
  onOpenLesson: (lessonId: string) => void;
}

const LEVELS: Array<'ALL' | Course['level']> = [
  'ALL',
  'Foundation',
  'Core Clinical',
  'Specialty Clinical',
  'Advanced & Leadership',
];

export const CoursesView: React.FC<CoursesViewProps> = ({ onOpenLesson }) => {
  const { progress, getCourseCompletionPct } = useProgress();
  const [selectedQualification, setSelectedQualification] = useState<QualificationId>('ALL');
  const [selectedLevel, setSelectedLevel] = useState<'ALL' | Course['level']>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedCourseId, setExpandedCourseId] = useState<string | null>('nur-01');

  const activePathway = useMemo(
    () =>
      selectedQualification === 'ALL'
        ? null
        : QUALIFICATION_PATHWAYS.find((q) => q.id === selectedQualification) || null,
    [selectedQualification]
  );

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return NURSING_COURSES.filter((course) => {
      if (selectedLevel !== 'ALL' && course.level !== selectedLevel) return false;
      if (selectedQualification !== 'ALL') {
        const pathway = QUALIFICATION_PATHWAYS.find((p) => p.id === selectedQualification);
        if (
          pathway &&
          !pathway.coreCourseIds.includes(course.id) &&
          !pathway.advancedCourseIds.includes(course.id)
        ) {
          return false;
        }
      }
      if (!q) return true;
      if (
        course.title.toLowerCase().includes(q) ||
        course.code.toLowerCase().includes(q) ||
        course.description.toLowerCase().includes(q)
      ) {
        return true;
      }
      return course.modules.some(
        (m) =>
          m.title.toLowerCase().includes(q) ||
          m.lessons.some((l) => l.title.toLowerCase().includes(q))
      );
    });
  }, [selectedQualification, selectedLevel, searchQuery]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          All 15 Nursing Courses &amp; Guided Lessons
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
          Pick a qualification filter or search any topic to open its 12-step guided lesson.
        </p>
      </div>

      {/* Qualification Pathway Distinction Selector */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-teal-700 dark:text-teal-400" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Filter by Nursing Program
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Shows core and bridging subjects for each nursing track
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedQualification('ALL')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
              selectedQualification === 'ALL'
                ? 'bg-teal-700 border-teal-700 text-white'
                : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-teal-500'
            }`}
          >
            All 15 Courses
          </button>
          {QUALIFICATION_PATHWAYS.map((pathway) => (
            <button
              key={pathway.id}
              type="button"
              onClick={() => setSelectedQualification(pathway.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                selectedQualification === pathway.id
                  ? 'bg-teal-700 border-teal-700 text-white'
                  : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-teal-500'
              }`}
            >
              {pathway.name}
            </button>
          ))}
        </div>

        {activePathway && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-2"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {activePathway.fullName}
              </h3>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {activePathway.duration} · {activePathway.entryLevel}
              </span>
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                Scope Distinction:{' '}
              </span>
              {activePathway.scopeDistinction}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Primary Clinical Focus: {activePathway.clinicalFocus}
            </p>
          </motion.div>
        )}
      </section>

      {/* Search & Level Controls */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search nursing courses, modules, or lessons..."
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-teal-600"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {LEVELS.map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => setSelectedLevel(level)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                selectedLevel === level
                  ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {level === 'ALL' ? 'All Levels' : level}
            </button>
          ))}
        </div>
      </section>

      {/* 15-Course List */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            Nursing Curriculum ({filteredCourses.length} Courses · 75 Modules · 375 Lessons)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 hidden sm:block">
            Every lesson includes 12 guided steps
          </p>
        </div>

        {filteredCourses.length === 0 ? (
          <div className="p-8 text-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-500 dark:text-slate-400">
            No nursing courses match your current filter. Clear search or select All 15 Courses.
          </div>
        ) : (
          <div className="space-y-3">
            {filteredCourses.map((course) => {
              const isOpen = expandedCourseId === course.id;
              const courseLessons = getCourseLessons(course);
              const pct = getCourseCompletionPct(course.id);
              const completedCount = courseLessons.filter((l) =>
                progress.completedLessons.includes(l.id)
              ).length;

              const pathwayStatus = activePathway
                ? activePathway.coreCourseIds.includes(course.id)
                  ? `Core for ${activePathway.name}`
                  : `Bridging / Advanced for ${activePathway.name}`
                : course.qualifications.join(' · ');

              return (
                <article
                  key={course.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedCourseId(isOpen ? null : course.id)}
                    className="w-full text-left p-5 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-mono font-semibold text-teal-700 dark:text-teal-400">
                            {course.code}
                          </span>
                          <span>·</span>
                          <span>{course.level}</span>
                          <span>·</span>
                          <span>{pathwayStatus}</span>
                          <span>·</span>
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Clock className="w-3 h-3" /> {course.estimatedHours}h
                          </span>
                        </div>

                        <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50">
                          {course.title}
                        </h3>
                        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                          {course.description}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 pt-0.5">
                          Curriculum scope: {course.qualificationNote}
                        </p>
                      </div>

                      <div className="flex flex-col items-end gap-2 shrink-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
                            {completedCount}/{courseLessons.length} ({pct}%)
                          </span>
                          {isOpen ? (
                            <ChevronDown className="w-5 h-5 text-slate-400" />
                          ) : (
                            <ChevronRight className="w-5 h-5 text-slate-400" />
                          )}
                        </div>
                        <div className="w-24 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          <div
                            className="h-full bg-teal-600 dark:bg-teal-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </button>

                  {isOpen && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.2 }}
                      className="border-t border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40 p-5 space-y-5"
                    >
                      {course.modules.map((mod) => (
                        <div key={mod.id} className="space-y-2.5">
                          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                            <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                              Module {mod.moduleNumber}: {mod.title}
                            </h4>
                            <span className="text-xs text-slate-500 dark:text-slate-400">
                              {mod.lessons.length} lessons · 12 steps each
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-400">
                            {mod.overview}
                          </p>

                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-1">
                            {mod.lessons.map((lesson) => {
                              const done = progress.completedLessons.includes(lesson.id);
                              const stepsDone = (progress.completedSteps[lesson.id] || []).length;
                              return (
                                <motion.button
                                  key={lesson.id}
                                  type="button"
                                  whileHover={{ y: -2 }}
                                  onClick={() => onOpenLesson(lesson.id)}
                                  className="text-left p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-teal-500 dark:hover:border-teal-500 transition-colors flex flex-col justify-between gap-2"
                                >
                                  <div className="flex items-start justify-between gap-2">
                                    <span className="text-xs font-mono text-slate-400 dark:text-slate-500 tabular-nums">
                                      M{mod.moduleNumber}·L{lesson.lessonNumber}
                                    </span>
                                    {done ? (
                                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                                    ) : (
                                      <BookOpen className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
                                    )}
                                  </div>
                                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                                    {lesson.title}
                                  </p>
                                  <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                                    {done
                                      ? 'Completed · 12/12 steps'
                                      : stepsDone > 0
                                      ? `In progress · ${stepsDone}/12 steps`
                                      : `${lesson.durationMinutes} min · Interactive`}
                                  </p>
                                </motion.button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </motion.div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
