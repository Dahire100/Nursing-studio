import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  GraduationCap,
  Play,
  Search,
  Stethoscope,
} from 'lucide-react';
import { BSC_NURSING_SYLLABUS, SyllabusSubject } from '../../data/bscNursingSyllabus';
import {
  DIPLOMA_NURSING_SYLLABI,
  DiplomaTrackId,
} from '../../data/diplomaNursingSyllabus';
import { getCourseById, getLessonById } from '../../data/nursingCourses';
import { NursingTabId } from '../../types/education';
import { useKnowledgeBase } from '../../context/KnowledgeBaseContext';
import { TopicMatchedAnimationStage } from '../animations/TopicMatchedAnimationStage';

const TOPIC_PROGRESS_KEY = 'ns_bsc_syllabus_topics_v2';

interface BscSyllabusRoadmapProps {
  onOpenLesson: (lessonId: string) => void;
  onSelectTab: (tab: NursingTabId) => void;
  fullPage?: boolean;
  initialTrack?: SyllabusProgramTrack;
}

function loadCheckedTopics(): string[] {
  try {
    const raw = localStorage.getItem(TOPIC_PROGRESS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function topicKey(subjectId: string, topic: string): string {
  return `${subjectId}::${topic}`;
}

export type SyllabusProgramTrack = 'BSC' | DiplomaTrackId;

export const BscSyllabusRoadmap: React.FC<BscSyllabusRoadmapProps> = ({
  onOpenLesson,
  onSelectTab,
  fullPage = false,
  initialTrack,
}) => {
  const { addNote } = useKnowledgeBase();
  const [programTrack, setProgramTrack] = useState<SyllabusProgramTrack>(initialTrack || 'BSC');
  const [activeYear, setActiveYear] = useState<1 | 2 | 3 | 4>(1);
  const [semesterFilter, setSemesterFilter] = useState<'ALL' | number>('ALL');
  const [search, setSearch] = useState('');
  const [checkedTopics, setCheckedTopics] = useState<string[]>(loadCheckedTopics);
  const [openSubjectId, setOpenSubjectId] = useState<string | null>(
    fullPage ? 'bsc-s1-anatomy' : null
  );
  const [activeTopicBySubject, setActiveTopicBySubject] = useState<Record<string, string>>({});
  const [savedNoticeId, setSavedNoticeId] = useState<string | null>(null);

  const handleTrackChange = (next: SyllabusProgramTrack) => {
    setProgramTrack(next);
    setActiveYear(1);
    setSemesterFilter('ALL');
    setSearch('');
    setOpenSubjectId(
      fullPage
        ? next === 'BSC'
          ? 'bsc-s1-anatomy'
          : next === 'GNM'
          ? 'gnm-y1-anatomy'
          : 'anm-y1-anatomy-primary'
        : null
    );
  };

  useEffect(() => {
    if (initialTrack) {
      handleTrackChange(initialTrack);
    }
  }, [initialTrack]);

  useEffect(() => {
    try {
      localStorage.setItem(TOPIC_PROGRESS_KEY, JSON.stringify(checkedTopics));
    } catch {
      // Ignore storage quota issues safely
    }
  }, [checkedTopics]);

  const activeDiplomaProgram =
    programTrack === 'BSC' ? null : DIPLOMA_NURSING_SYLLABI[programTrack];

  const allSubjects = useMemo(() => {
    if (programTrack === 'BSC') {
      return BSC_NURSING_SYLLABUS.flatMap((year) =>
        year.semesters.flatMap((sem) =>
          sem.subjects.map((sub) => ({
            ...sub,
            yearNumber: year.yearNumber,
            yearLevel: year.levelLabel,
            semesterNumber: sem.semesterNumber,
            semesterTitle: sem.title,
          }))
        )
      );
    }
    const diploma = DIPLOMA_NURSING_SYLLABI[programTrack];
    return diploma.years.flatMap((year) =>
      year.subjects.map((sub) => ({
        ...sub,
        yearNumber: year.yearNumber,
        yearLevel: year.levelLabel,
        semesterNumber: year.yearNumber,
        semesterTitle: year.title,
      }))
    );
  }, [programTrack]);

  const totalTopicsCount = useMemo(
    () => allSubjects.reduce((sum, s) => sum + s.topics.length, 0),
    [allSubjects]
  );

  const completedTopicsCount = useMemo(
    () =>
      allSubjects.reduce(
        (sum, s) =>
          sum + s.topics.filter((t) => checkedTopics.includes(topicKey(s.id, t))).length,
        0
      ),
    [allSubjects, checkedTopics]
  );

  const overallPct =
    totalTopicsCount > 0 ? Math.round((completedTopicsCount / totalTopicsCount) * 100) : 0;

  const currentYearData =
    BSC_NURSING_SYLLABUS.find((y) => y.yearNumber === activeYear) || BSC_NURSING_SYLLABUS[0];

  const currentDiplomaYearData = activeDiplomaProgram
    ? activeDiplomaProgram.years.find((y) => y.yearNumber === activeYear) ||
      activeDiplomaProgram.years[0]
    : null;

  const visibleSemesters = useMemo(() => {
    if (semesterFilter === 'ALL') return currentYearData.semesters;
    return currentYearData.semesters.filter((s) => s.semesterNumber === semesterFilter);
  }, [currentYearData, semesterFilter]);

  const searchQuery = search.trim().toLowerCase();

  const searchMatches = useMemo(() => {
    if (!searchQuery) return [];
    return allSubjects.filter(
      (s) =>
        s.name.toLowerCase().includes(searchQuery) ||
        s.overview.toLowerCase().includes(searchQuery) ||
        s.topics.some((t) => t.toLowerCase().includes(searchQuery)) ||
        s.semesterTitle.toLowerCase().includes(searchQuery)
    );
  }, [allSubjects, searchQuery]);

  const toggleSingleTopic = (subjectId: string, topic: string) => {
    const key = topicKey(subjectId, topic);
    setCheckedTopics((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  };

  const toggleEntireSubject = (subject: SyllabusSubject) => {
    const keys = subject.topics.map((t) => topicKey(subject.id, t));
    const allChecked = keys.every((k) => checkedTopics.includes(k));
    setCheckedTopics((prev) => {
      if (allChecked) {
        return prev.filter((k) => !keys.includes(k));
      }
      const set = new Set([...prev, ...keys]);
      return Array.from(set);
    });
  };

  const launchSubjectLesson = (subject: SyllabusSubject) => {
    const exactLesson = getLessonById(subject.starterLessonId);
    if (exactLesson) {
      onOpenLesson(exactLesson.lesson.id);
      return;
    }
    const course = getCourseById(subject.linkedCourseId);
    const fallbackLesson = course?.modules[0]?.lessons[0]?.id || 'nur-01-m1-l1';
    onOpenLesson(fallbackLesson);
  };

  const handleSaveToNotebook = (subject: SyllabusSubject, semLabel: string) => {
    addNote({
      title: `${subject.name} (${semLabel})`,
      category:
        subject.name.toLowerCase().includes('pharm')
          ? 'Pharmacology'
          : subject.name.toLowerCase().includes('anatomy') ||
            subject.name.toLowerCase().includes('physiology')
          ? 'Anatomy & Physiology'
          : subject.name.toLowerCase().includes('child') ||
            subject.name.toLowerCase().includes('midwifery') ||
            subject.name.toLowerCase().includes('obstet')
          ? 'Maternal & Pediatric'
          : subject.name.toLowerCase().includes('adult') ||
            subject.name.toLowerCase().includes('med-surg')
          ? 'Medical-Surgical'
          : 'Exam Pearls',
      summary: `${subject.overview} Bedside Focus: ${subject.clinicalFocus}`,
      keyPoints: [
        `Syllabus Topics: ${subject.topics.join(', ')}`,
        ...subject.examVivaFocus,
      ],
      sourceLabel: `B.Sc Nursing Syllabus · ${semLabel}`,
    });
    setSavedNoticeId(subject.id);
    window.setTimeout(() => {
      setSavedNoticeId((curr) => (curr === subject.id ? null : curr));
    }, 3000);
  };

  const renderSubjectCard = (
    subject: SyllabusSubject,
    semLabel: string,
    metaPrefix?: string
  ) => {
    const keys = subject.topics.map((t) => topicKey(subject.id, t));
    const doneInSubject = keys.filter((k) => checkedTopics.includes(k)).length;
    const isComplete = doneInSubject === subject.topics.length && subject.topics.length > 0;
    const subjectPct =
      subject.topics.length > 0 ? Math.round((doneInSubject / subject.topics.length) * 100) : 0;
    const isOpen = openSubjectId === subject.id;
    const selectedTopic = activeTopicBySubject[subject.id] || subject.topics[0];
    const linkedCourse = getCourseById(subject.linkedCourseId);

    return (
      <motion.article
        key={subject.id}
        layout
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className={`rounded-xl border overflow-hidden transition-colors ${
          isOpen ? 'md:col-span-2' : ''
        } ${
          isComplete
            ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/35 dark:bg-emerald-950/20'
            : isOpen
            ? 'border-teal-500 dark:border-teal-600 bg-white dark:bg-slate-900'
            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
        }`}
      >
        {/* Top Summary Row */}
        <div className="p-4 sm:p-5 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <button
              type="button"
              onClick={() => setOpenSubjectId(isOpen ? null : subject.id)}
              className="text-left flex-1 min-w-0 focus:outline-none"
            >
              {metaPrefix && (
                <p className="text-[11px] font-mono text-teal-700 dark:text-teal-400 mb-0.5">
                  {metaPrefix}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-2">
                <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-50 leading-snug">
                  {subject.name}
                </h4>
                <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                  · {doneInSubject}/{subject.topics.length} topics ({subjectPct}%)
                </span>
              </div>
              {linkedCourse && (
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {linkedCourse.code} · {linkedCourse.shortTitle}
                </p>
              )}
            </button>

            <div className="flex items-center gap-2 shrink-0">
              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={() => toggleEntireSubject(subject)}
                aria-label={
                  isComplete
                    ? `Uncheck all topics in ${subject.name}`
                    : `Mark all topics in ${subject.name} studied`
                }
                title={isComplete ? 'All topics studied' : 'Mark entire subject studied'}
                className={`w-6 h-6 rounded-md border flex items-center justify-center transition-colors ${
                  isComplete
                    ? 'bg-emerald-600 border-emerald-600 text-white'
                    : 'border-slate-300 dark:border-slate-700 text-transparent hover:border-teal-600'
                }`}
              >
                <Check className="w-3.5 h-3.5" />
              </motion.button>

              <button
                type="button"
                onClick={() => setOpenSubjectId(isOpen ? null : subject.id)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-teal-500 whitespace-nowrap"
              >
                {isOpen ? (
                  <>
                    Close Studio <ChevronUp className="w-3.5 h-3.5" />
                  </>
                ) : (
                  <>
                    Study &amp; Animate <ChevronDown className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Progress Strip */}
          <div className="h-1 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <motion.div
              className={`h-full ${isComplete ? 'bg-emerald-600' : 'bg-teal-600'}`}
              initial={{ width: 0 }}
              animate={{ width: `${subjectPct}%` }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            />
          </div>

          {/* Compact Topic List when collapsed */}
          {!isOpen && (
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {subject.topics.join(' · ')}
            </p>
          )}
        </div>

        {/* Expanded Interactive Subject Study Studio */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden border-t border-slate-200 dark:border-slate-800"
            >
              <div className="p-4 sm:p-5 space-y-5 bg-slate-50/70 dark:bg-slate-950/50">
                {/* Plain-English Overview & Bedside Focus */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                  <div className="lg:col-span-7 space-y-1.5">
                    <p className="text-xs font-semibold text-teal-700 dark:text-teal-400">
                      Subject Overview
                    </p>
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {subject.overview}
                    </p>
                  </div>
                  <div className="lg:col-span-5 p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
                    <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                      <Stethoscope className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                      Clinical &amp; Bedside Application
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {subject.clinicalFocus}
                    </p>
                  </div>
                </div>

                {/* Individual Topic Interactive Checklist & Animation Selector */}
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                      Important Syllabus Topics — Click any topic to focus its live animation or check it off
                    </p>
                    <span className="text-[11px] font-mono text-teal-700 dark:text-teal-400">
                      Active Topic: {selectedTopic}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {subject.topics.map((topic) => {
                      const checked = checkedTopics.includes(topicKey(subject.id, topic));
                      const isFocused = selectedTopic === topic;
                      return (
                        <div
                          key={topic}
                          className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg border text-xs transition-colors ${
                            isFocused
                              ? 'border-teal-600 bg-teal-50 dark:bg-teal-950/60 text-teal-950 dark:text-teal-100'
                              : checked
                              ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/25 text-slate-800 dark:text-slate-200'
                              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              setActiveTopicBySubject((prev) => ({
                                ...prev,
                                [subject.id]: topic,
                              }))
                            }
                            className="text-left flex-1 font-medium truncate hover:text-teal-700 dark:hover:text-teal-300"
                          >
                            {topic}
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleSingleTopic(subject.id, topic)}
                            aria-label={`Mark ${topic} studied`}
                            className={`w-5 h-5 rounded border flex items-center justify-center shrink-0 transition-colors ${
                              checked
                                ? 'bg-emerald-600 border-emerald-600 text-white'
                                : 'border-slate-300 dark:border-slate-700 text-transparent hover:border-teal-600'
                            }`}
                          >
                            <Check className="w-3 h-3" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Live Topic-Matched Interactive Animation Stage */}
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-teal-700 dark:text-teal-400">
                    Interactive Medical Simulation · {subject.name}: {selectedTopic}
                  </p>
                  <TopicMatchedAnimationStage
                    key={`${subject.id}-${selectedTopic}`}
                    courseId={subject.linkedCourseId}
                    lessonTitle={`${subject.name} ${selectedTopic}`}
                    diagramKind={subject.diagramKind}
                    caption={`Interactive visual matched to ${subject.name} — ${selectedTopic}`}
                    compact
                  />
                </div>

                {/* University Exam & Practical Viva Focus */}
                <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                  <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                    University Exam &amp; Practical Viva Key Checkpoints
                  </p>
                  <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300 list-disc pl-4">
                    {subject.examVivaFocus.map((point, idx) => (
                      <li key={idx} className="leading-relaxed">
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Action Footer */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => launchSubjectLesson(subject)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold whitespace-nowrap"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      Open Full 12-Step Lesson
                    </button>

                    {subject.recommendedTab && subject.recommendedTabLabel && (
                      <button
                        type="button"
                        onClick={() => onSelectTab(subject.recommendedTab!)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-teal-500 whitespace-nowrap"
                      >
                        {subject.recommendedTabLabel}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSaveToNotebook(subject, semLabel)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:border-teal-500 whitespace-nowrap"
                  >
                    {savedNoticeId === subject.id ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        Saved to Notebook DB
                      </>
                    ) : (
                      <>
                        <BookMarked className="w-3.5 h-3.5" />
                        Save to Notebook DB
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Quick Collapsed Action Strip */}
        {!isOpen && (
          <div className="px-4 sm:px-5 py-2.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-50/50 dark:bg-slate-950/30">
            <button
              type="button"
              onClick={() => launchSubjectLesson(subject)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline whitespace-nowrap"
            >
              <Play className="w-3 h-3 fill-current" />
              Start Guided Lesson
            </button>

            {subject.recommendedTab && subject.recommendedTabLabel && (
              <button
                type="button"
                onClick={() => onSelectTab(subject.recommendedTab!)}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 whitespace-nowrap"
              >
                {subject.recommendedTabLabel}
                <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </div>
        )}
      </motion.article>
    );
  };

  return (
    <section
      className={
        fullPage
          ? 'space-y-6'
          : 'rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5'
      }
    >
      {/* Program Track Switcher: B.Sc & Diploma ONLY */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="inline-flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
          {(
            [
              ['BSC', 'B.Sc Nursing (4-Yr Degree)'],
              ['GNM', 'GNM (3-Yr Diploma)'],
              ['ANM', 'ANM (2-Yr Diploma)'],
            ] as [SyllabusProgramTrack, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => handleTrackChange(id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                programTrack === id
                  ? 'bg-teal-700 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
          Scoped to B.Sc &amp; Diploma (GNM / ANM) curricula
        </span>
      </div>

      {/* Header & Overall B.Sc / Diploma Progress */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-teal-700 dark:text-teal-400 flex items-center gap-1.5">
            <GraduationCap className="w-4 h-4" />
            {programTrack === 'BSC'
              ? `B.Sc Nursing · 4 Years · 8 Semesters · ${allSubjects.length} Subjects & Clinical Rotations`
              : `${activeDiplomaProgram?.fullName} · ${allSubjects.length} Core Subjects`}
          </p>
          {fullPage ? (
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              {programTrack === 'BSC'
                ? 'B.Sc Nursing – 4 Years Complete Interactive Syllabus'
                : `${activeDiplomaProgram?.name} – Interactive Diploma Syllabus`}
            </h1>
          ) : (
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              {programTrack === 'BSC'
                ? 'B.Sc Nursing 4-Year Semester Syllabus Roadmap'
                : `${activeDiplomaProgram?.name} Syllabus Roadmap`}
            </h2>
          )}
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
            {programTrack === 'BSC'
              ? 'Click Study & Animate on any subject across Semesters 1–8 to explore topic-matched live medical & biomechanical simulations, university viva cues, and topic checklists.'
              : activeDiplomaProgram?.subtitle}
          </p>
        </div>

        <div className="w-full lg:w-64 space-y-1.5 shrink-0">
          <div className="flex items-center justify-between text-xs font-mono text-slate-600 dark:text-slate-300 tabular-nums">
            <span>Topics Mastered</span>
            <span>
              {completedTopicsCount}/{totalTopicsCount} ({overallPct}%)
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <motion.div
              className="h-full bg-teal-600 dark:bg-teal-500"
              initial={{ width: 0 }}
              animate={{ width: `${overallPct}%` }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            />
          </div>
        </div>
      </div>

      {/* Year Switcher + Instant Topic Search */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div
          className={`grid gap-2 flex-1 ${
            programTrack === 'BSC'
              ? 'grid-cols-2 sm:grid-cols-4'
              : programTrack === 'GNM'
              ? 'grid-cols-1 sm:grid-cols-3'
              : 'grid-cols-1 sm:grid-cols-2'
          }`}
        >
          {(programTrack === 'BSC'
            ? BSC_NURSING_SYLLABUS.map((year) => ({
                yearNumber: year.yearNumber,
                title: year.title,
                levelLabel: year.levelLabel,
                yearTopics: year.semesters.flatMap((s) =>
                  s.subjects.flatMap((sub) => sub.topics.map((t) => topicKey(sub.id, t)))
                ),
              }))
            : (activeDiplomaProgram?.years || []).map((year) => ({
                yearNumber: year.yearNumber,
                title: year.title,
                levelLabel: year.levelLabel,
                yearTopics: year.subjects.flatMap((sub) =>
                  sub.topics.map((t) => topicKey(sub.id, t))
                ),
              }))
          ).map((year) => {
            const active = activeYear === year.yearNumber && !searchQuery;
            const yearDone = year.yearTopics.filter((k) => checkedTopics.includes(k)).length;
            return (
              <button
                key={year.yearNumber}
                type="button"
                onClick={() => {
                  setActiveYear(year.yearNumber as 1 | 2 | 3 | 4);
                  setSemesterFilter('ALL');
                  setSearch('');
                }}
                className={`text-left px-3.5 py-2.5 rounded-xl border transition-colors ${
                  active
                    ? 'border-teal-700 bg-teal-700 text-white'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-teal-500'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-bold whitespace-nowrap">{year.title}</span>
                  <span
                    className={`text-[11px] font-mono tabular-nums ${
                      active ? 'text-teal-100' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {yearDone}/{year.yearTopics.length}
                  </span>
                </div>
                <p
                  className={`text-[11px] truncate mt-0.5 ${
                    active ? 'text-teal-50' : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {year.levelLabel}
                </p>
              </button>
            );
          })}
        </div>

        <div className="relative xl:w-72 shrink-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search any subject or topic (e.g. ECG, Forensic)..."
            className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-teal-600"
          />
        </div>
      </div>

      {/* Semester / Year Header Row */}
      {!searchQuery && programTrack === 'BSC' && (
        <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              {currentYearData.title} — {currentYearData.levelLabel}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {currentYearData.subtitle}
            </p>
          </div>

          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setSemesterFilter('ALL')}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap transition-colors ${
                semesterFilter === 'ALL'
                  ? 'bg-white dark:bg-slate-800 text-teal-800 dark:text-teal-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Both Semesters
            </button>
            {currentYearData.semesters.map((sem) => (
              <button
                key={sem.semesterNumber}
                type="button"
                onClick={() => setSemesterFilter(sem.semesterNumber)}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap transition-colors ${
                  semesterFilter === sem.semesterNumber
                    ? 'bg-white dark:bg-slate-800 text-teal-800 dark:text-teal-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {sem.title}
              </button>
            ))}
          </div>
        </div>
      )}

      {!searchQuery && programTrack !== 'BSC' && currentDiplomaYearData && (
        <div className="pb-2 border-b border-slate-200 dark:border-slate-800">
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
            {currentDiplomaYearData.title} — {currentDiplomaYearData.levelLabel}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {currentDiplomaYearData.subtitle}
          </p>
        </div>
      )}

      {/* Search Results OR Selected Year's Semesters */}
      {searchQuery ? (
        <div className="space-y-3">
          <p className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
            Found {searchMatches.length} syllabus subject{searchMatches.length === 1 ? '' : 's'}{' '}
            matching “{search}” across Years 1–4
          </p>
          {searchMatches.length === 0 ? (
            <div className="p-8 text-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-500">
              No B.Sc Nursing syllabus subjects matched your search term.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {searchMatches.map((sub) =>
                renderSubjectCard(
                  sub,
                  `Year ${sub.yearNumber} · ${sub.semesterTitle}`,
                  `Year ${sub.yearNumber} · ${sub.semesterTitle} · ${sub.yearLevel}`
                )
              )}
            </div>
          )}
        </div>
      ) : programTrack === 'BSC' ? (
        <AnimatePresence mode="wait">
          <motion.div
            key={`bsc-${currentYearData.yearNumber}-${semesterFilter}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-6"
          >
            {visibleSemesters.map((semester) => (
              <div key={semester.semesterNumber} className="space-y-3">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                  <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {semester.title}
                  </h4>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                    · {semester.subjects.length}{' '}
                    {semester.semesterNumber === 8 ? 'Clinical Components' : 'Subjects'}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {semester.subjects.map((subject) =>
                    renderSubjectCard(subject, `Year ${currentYearData.yearNumber} · ${semester.title}`)
                  )}
                </div>
              </div>
            ))}
          </motion.div>
        </AnimatePresence>
      ) : (
        currentDiplomaYearData && (
          <AnimatePresence mode="wait">
            <motion.div
              key={`${programTrack}-${currentDiplomaYearData.yearNumber}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-1 md:grid-cols-2 gap-3.5"
            >
              {currentDiplomaYearData.subjects.map((subject) =>
                renderSubjectCard(subject, `${programTrack} · ${currentDiplomaYearData.title}`)
              )}
            </motion.div>
          </AnimatePresence>
        )
      )}
    </section>
  );
};
