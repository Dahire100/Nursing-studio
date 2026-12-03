import React, { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  GraduationCap,
  Moon,
  Sun,
  X,
} from 'lucide-react';
import { NursingTabId } from '../../types/education';
import { useProgress } from '../../context/ProgressContext';
import { NURSING_COURSES } from '../../data/nursingCourses';
import type { SyllabusProgramTrack } from '../curriculum/BscSyllabusRoadmap';

interface NursingSidebarProps {
  activeTab: NursingTabId;
  activeSyllabusTrack?: SyllabusProgramTrack;
  activeLessonId?: string | null;
  isSignedIn?: boolean;
  onSelectTab: (tab: NursingTabId) => void;
  onSelectLearningPath?: (track: SyllabusProgramTrack) => void;
  onOpenLesson: (lessonId: string) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const LEARNING_PATHS: { id: SyllabusProgramTrack; label: string; badge: string }[] = [
  { id: 'BSC', label: 'B.Sc Nursing', badge: '4-Yr' },
  { id: 'GNM', label: 'GNM Diploma', badge: '3-Yr' },
  { id: 'ANM', label: 'ANM Diploma', badge: '2-Yr' },
];

const LEARNING_TOOLS: {
  id: NursingTabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'courses', label: 'All Subjects & Lessons', icon: BookOpen },
  { id: 'bsc-syllabus', label: 'B.Sc & Diploma Syllabus', icon: GraduationCap },
];

const MOBILE_TOP_LINKS: { id: NursingTabId; label: string }[] = [
  { id: 'clinical-labs', label: 'Learning Labs' },
  { id: 'case-studies', label: 'Case Studies' },
  { id: 'drug-reference', label: 'Drug Reference' },
  { id: 'anatomy-explorer', label: 'Anatomy Explorer' },
  { id: 'practice', label: 'Practice' },
  { id: 'exams', label: 'Exam' },
  { id: 'flashcards', label: 'Flashcards' },
  { id: 'cheatsheets', label: 'Cheat Sheets' },
];

export const NursingSidebar: React.FC<NursingSidebarProps> = ({
  activeTab,
  activeSyllabusTrack = 'BSC',
  activeLessonId = null,
  isSignedIn = false,
  onSelectTab,
  onSelectLearningPath,
  onOpenLesson,
  mobileOpen,
  onCloseMobile,
}) => {
  const { progress, overallNursingCompletionPct, toggleTheme } = useProgress();
  const [expandedCourseId, setExpandedCourseId] = useState<string | null>('nur-01');

  const renderContent = () => (
    <div className="flex flex-col h-full bg-white dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800">
      <div className="px-4 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400">
            Learning Navigation
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {NURSING_COURSES.length} Subjects · 375 Lessons
          </p>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation drawer"
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav
        aria-label="Subjects, lessons, and learning paths"
        className="flex-1 overflow-y-auto px-3 py-4 space-y-5"
      >
        {/* Core Learning Views */}
        <div>
          <p className="px-2.5 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Learning Workspace
          </p>
          <ul className="space-y-0.5">
            {LEARNING_TOOLS.map((item) => {
              const Icon = item.icon;
              const isActive = !activeLessonId && activeTab === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectTab(item.id);
                      onCloseMobile();
                    }}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                      isActive
                        ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-teal-700 dark:text-teal-400' : 'text-slate-400'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Learning Paths (B.Sc & Diploma) */}
        <div>
          <p className="px-2.5 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400">
            Learning Paths (B.Sc &amp; Diploma)
          </p>
          <div className="space-y-1">
            {LEARNING_PATHS.map((path) => {
              const isSelected =
                !activeLessonId &&
                activeTab === 'bsc-syllabus' &&
                activeSyllabusTrack === path.id;
              return (
                <button
                  key={path.id}
                  type="button"
                  onClick={() => {
                    if (onSelectLearningPath) {
                      onSelectLearningPath(path.id);
                    } else {
                      onSelectTab('bsc-syllabus');
                    }
                    onCloseMobile();
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                    isSelected
                      ? 'bg-teal-700 text-white'
                      : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-teal-50 dark:hover:bg-teal-950/50 border border-slate-200/80 dark:border-slate-800'
                  }`}
                >
                  <span className="truncate">{path.label}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-mono ${
                      isSelected
                        ? 'bg-teal-800 text-teal-100'
                        : 'bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {path.badge}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* All Subjects & Lessons Tree */}
        <div>
          <p className="px-2.5 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Subjects &amp; Lessons ({NURSING_COURSES.length})
          </p>
          <div className="space-y-1">
            {NURSING_COURSES.map((course) => {
              const isExpanded = expandedCourseId === course.id;
              return (
                <div
                  key={course.id}
                  className="rounded-lg border border-slate-200/70 dark:border-slate-800/80 bg-slate-50/40 dark:bg-slate-900/40 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedCourseId(isExpanded ? null : course.id)
                    }
                    className="w-full flex items-center justify-between gap-2 px-2.5 py-2 text-left text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors"
                  >
                    <span className="truncate">
                      <span className="font-mono text-[10px] text-teal-700 dark:text-teal-400 mr-1.5">
                        {course.code}
                      </span>
                      {course.title}
                    </span>
                    {isExpanded ? (
                      <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    )}
                  </button>

                  {isExpanded && (
                    <div className="px-2 pb-2 pt-1.5 space-y-2 border-t border-slate-200/60 dark:border-slate-800">
                      {course.modules.map((mod) => (
                        <div key={mod.id} className="space-y-0.5">
                          <p className="px-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 truncate">
                            M{mod.moduleNumber}: {mod.title}
                          </p>
                          <ul className="space-y-0.5">
                            {mod.lessons.map((lesson) => {
                              const isLessonActive = activeLessonId === lesson.id;
                              const isDone = progress.completedLessons.includes(lesson.id);
                              return (
                                <li key={lesson.id}>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onOpenLesson(lesson.id);
                                      onCloseMobile();
                                    }}
                                    className={`w-full flex items-center gap-1.5 px-2 py-1.5 rounded-md text-left text-[11px] transition-colors ${
                                      isLessonActive
                                        ? 'bg-teal-700 text-white font-semibold'
                                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800'
                                    }`}
                                  >
                                    {isDone ? (
                                      <CheckCircle2
                                        className={`w-3 h-3 shrink-0 ${
                                          isLessonActive
                                            ? 'text-teal-100'
                                            : 'text-emerald-600 dark:text-emerald-400'
                                        }`}
                                      />
                                    ) : (
                                      <span
                                        className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                          isLessonActive ? 'bg-white' : 'bg-slate-400'
                                        }`}
                                      />
                                    )}
                                    <span className="truncate">{lesson.title}</span>
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Mobile-only quick access to Top Bar topics */}
        <div className="md:hidden pt-2 border-t border-slate-200 dark:border-slate-800">
          <p className="px-2.5 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Labs, Practice &amp; Record
          </p>
          <div className="grid grid-cols-2 gap-1">
            {MOBILE_TOP_LINKS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectTab(item.id);
                  onCloseMobile();
                }}
                className="px-2.5 py-1.5 rounded-md text-left text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
              >
                {item.label}
              </button>
            ))}
            {isSignedIn && (
              <button
                type="button"
                onClick={() => {
                  onSelectTab('profile');
                  onCloseMobile();
                }}
                className="px-2.5 py-1.5 rounded-md text-left text-xs font-semibold text-teal-800 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800"
              >
                Profile
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* Bottom Progress & Theme Switch */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
        <div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-medium text-slate-600 dark:text-slate-400">
              Overall Progress
            </span>
            <span className="font-mono font-semibold text-teal-700 dark:text-teal-400 tabular-nums">
              {overallNursingCompletionPct}%
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-teal-600 dark:bg-teal-500 transition-all duration-300"
              style={{ width: `${overallNursingCompletionPct}%` }}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          className="w-full flex items-center justify-between px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors"
        >
          <span>{progress.profile.theme === 'dark' ? 'Dark Mode' : 'Light Mode'}</span>
          {progress.profile.theme === 'dark' ? (
            <Sun className="w-3.5 h-3.5 text-amber-400" />
          ) : (
            <Moon className="w-3.5 h-3.5 text-slate-500" />
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-72 shrink-0">{renderContent()}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10">{renderContent()}</div>
        </div>
      )}
    </>
  );
};
