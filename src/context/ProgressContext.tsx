import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  ExamAttempt,
  LearningHistoryEntry,
  StudentProfile,
  StudentProgress,
} from '../types/education';
import { NURSING_COURSES, getAllNursingLessons, getCourseLessons } from '../data/nursingCourses';
import { PRACTICE_LABS } from '../data/practiceLabs';
import { CASE_STUDIES } from '../data/caseStudies';
import { apiUrl } from '../utils/api';

const STORAGE_KEY = 'sds_nursing_department_progress_v1';

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const DEFAULT_PROGRESS: StudentProgress = {
  profile: {
    fullName: 'Clinical Nursing Learner',
    learnerId: 'NUR-2026-0418',
    qualification: 'BSC',
    dailyGoalMinutes: 30,
    institution: 'Nursing Studio — Clinical Education Center',
    theme: 'light',
  },
  completedSteps: {},
  completedLessons: [],
  labResults: {},
  caseStudyResults: {},
  examAttempts: [],
  flashcardStatus: {},
  studyDates: [],
  history: [],
  lastVisitedLessonId: 'nur-01-m1-l1',
};

function loadInitialProgress(): StudentProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<StudentProgress>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      profile: {
        ...DEFAULT_PROGRESS.profile,
        ...(parsed.profile || {}),
      },
      completedSteps: parsed.completedSteps || {},
      completedLessons: Array.isArray(parsed.completedLessons) ? parsed.completedLessons : [],
      labResults: parsed.labResults || {},
      caseStudyResults: parsed.caseStudyResults || {},
      examAttempts: Array.isArray(parsed.examAttempts) ? parsed.examAttempts : [],
      flashcardStatus: parsed.flashcardStatus || {},
      studyDates: Array.isArray(parsed.studyDates) ? parsed.studyDates : [],
      history: Array.isArray(parsed.history) ? parsed.history : [],
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function computeStudyStreak(studyDates: string[]): number {
  if (!studyDates.length) return 0;
  const uniqueSorted = Array.from(new Set(studyDates)).sort().reverse();
  const today = getTodayIso();
  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterday = `${yesterdayDate.getFullYear()}-${String(yesterdayDate.getMonth() + 1).padStart(2, '0')}-${String(
    yesterdayDate.getDate()
  ).padStart(2, '0')}`;

  if (uniqueSorted[0] !== today && uniqueSorted[0] !== yesterday) {
    return 0;
  }

  let streak = 1;
  let cursor = new Date(`${uniqueSorted[0]}T00:00:00`);
  for (let i = 1; i < uniqueSorted.length; i++) {
    cursor.setDate(cursor.getDate() - 1);
    const expected = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}-${String(
      cursor.getDate()
    ).padStart(2, '0')}`;
    if (uniqueSorted[i] === expected) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
}

interface ProgressContextValue {
  progress: StudentProgress;
  studyStreak: number;
  overallNursingCompletionPct: number;
  totalStepsCompleted: number;
  completedLabsCount: number;
  completedCaseStudiesCount: number;
  averageExamScorePct: number | null;
  getCourseCompletionPct: (courseId: string) => number;
  isCertificateEarned: (courseId: string) => boolean;
  getBestCourseExamPct: (courseId: string) => number | null;
  markStepComplete: (lessonId: string, stepIndex: number) => void;
  markLessonComplete: (lessonId: string, lessonTitle: string) => void;
  setLastVisitedLesson: (lessonId: string) => void;
  recordLabResult: (labId: string, labTitle: string, score: number, total: number) => void;
  recordCaseStudyResult: (caseId: string, caseTitle: string, score: number, total: number) => void;
  recordExamAttempt: (attempt: Omit<ExamAttempt, 'id' | 'date'>) => void;
  setFlashcardStatus: (cardId: string, status: 'mastered' | 'review') => void;
  updateProfile: (patch: Partial<StudentProfile>) => void;
  toggleTheme: () => void;
  exportProgressJson: () => string;
  importProgressJson: (raw: string) => { ok: boolean; error?: string };
  resetAllProgress: () => void;
  downloadProgressReportHtml: () => void;
}

const ProgressContext = createContext<ProgressContextValue | undefined>(undefined);

function appendToday(dates: string[]): string[] {
  const today = getTodayIso();
  return dates.includes(today) ? dates : [...dates, today];
}

function prependHistory(
  history: LearningHistoryEntry[],
  entry: Omit<LearningHistoryEntry, 'id' | 'timestamp'>
): LearningHistoryEntry[] {
  const next: LearningHistoryEntry = {
    id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
    ...entry,
  };
  return [next, ...history].slice(0, 60);
}

export const ProgressProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [progress, setProgress] = useState<StudentProgress>(loadInitialProgress);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Storage full or restricted
    }

    // Sync student progress to MongoDB Atlas backend when signed in
    let isSignedIn = false;
    try {
      isSignedIn = localStorage.getItem('ns_signed_in_v1') === 'true';
    } catch {
      isSignedIn = false;
    }
    const id = progress.profile.learnerId?.trim();
    if (!isSignedIn || !id) return;

    const timer = window.setTimeout(() => {
      fetch(apiUrl(`/api/progress/${encodeURIComponent(id)}`), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ progress }),
      }).catch(() => {
        // Offline or backend not running; localStorage already saved
      });
    }, 800);

    return () => window.clearTimeout(timer);
  }, [progress]);

  useEffect(() => {
    const root = document.documentElement;
    if (progress.profile.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [progress.profile.theme]);

  const studyStreak = useMemo(() => computeStudyStreak(progress.studyDates), [progress.studyDates]);

  const totalStepsCompleted = useMemo(() => {
    return Object.values(progress.completedSteps).reduce((acc, arr) => acc + arr.length, 0);
  }, [progress.completedSteps]);

  const overallNursingCompletionPct = useMemo(() => {
    const allNursingIds = new Set(getAllNursingLessons().map((l) => l.id));
    if (allNursingIds.size === 0) return 0;
    let done = 0;
    progress.completedLessons.forEach((id) => {
      if (allNursingIds.has(id)) done++;
    });
    return Math.round((done / allNursingIds.size) * 100);
  }, [progress.completedLessons]);

  const completedLabsCount = useMemo(
    () => Object.values(progress.labResults).filter((r) => r.completed).length,
    [progress.labResults]
  );

  const completedCaseStudiesCount = useMemo(
    () => Object.values(progress.caseStudyResults).filter((r) => r.completed).length,
    [progress.caseStudyResults]
  );

  const averageExamScorePct = useMemo(() => {
    if (progress.examAttempts.length === 0) return null;
    const sum = progress.examAttempts.reduce((acc, a) => acc + a.scorePercent, 0);
    return Math.round(sum / progress.examAttempts.length);
  }, [progress.examAttempts]);

  const getCourseCompletionPct = (courseId: string): number => {
    const course = NURSING_COURSES.find((c) => c.id === courseId);
    if (!course) return 0;
    const lessons = getCourseLessons(course);
    if (!lessons.length) return 0;
    const completedSet = new Set(progress.completedLessons);
    const done = lessons.filter((l) => completedSet.has(l.id)).length;
    return Math.round((done / lessons.length) * 100);
  };

  const getBestCourseExamPct = (courseId: string): number | null => {
    const matching = progress.examAttempts.filter((a) => a.courseId === courseId);
    if (!matching.length) return null;
    return Math.max(...matching.map((a) => a.scorePercent));
  };

  const isCertificateEarned = (courseId: string): boolean => {
    const lessonPct = getCourseCompletionPct(courseId);
    const bestExam = getBestCourseExamPct(courseId);
    return lessonPct === 100 || (lessonPct >= 80 && bestExam !== null && bestExam >= 70);
  };

  const markStepComplete = (lessonId: string, stepIndex: number) => {
    setProgress((prev) => {
      const existing = prev.completedSteps[lessonId] || [];
      if (existing.includes(stepIndex)) return prev;
      return {
        ...prev,
        completedSteps: {
          ...prev.completedSteps,
          [lessonId]: [...existing, stepIndex].sort((a, b) => a - b),
        },
        studyDates: appendToday(prev.studyDates),
      };
    });
  };

  const markLessonComplete = (lessonId: string, lessonTitle: string) => {
    setProgress((prev) => {
      const allTwelve = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
      const alreadyDone = prev.completedLessons.includes(lessonId);
      return {
        ...prev,
        completedSteps: {
          ...prev.completedSteps,
          [lessonId]: allTwelve,
        },
        completedLessons: alreadyDone ? prev.completedLessons : [...prev.completedLessons, lessonId],
        studyDates: appendToday(prev.studyDates),
        history: alreadyDone
          ? prev.history
          : prependHistory(prev.history, {
              type: 'lesson',
              title: lessonTitle,
              detail: 'Completed 12-step guided lesson & knowledge check',
            }),
      };
    });
  };

  const setLastVisitedLesson = (lessonId: string) => {
    setProgress((prev) => (prev.lastVisitedLessonId === lessonId ? prev : { ...prev, lastVisitedLessonId: lessonId }));
  };

  const recordLabResult = (labId: string, labTitle: string, score: number, total: number) => {
    const pct = total > 0 ? Math.round((score / total) * 100) : 0;
    const passed = pct >= 70;
    setProgress((prev) => {
      const prior = prev.labResults[labId];
      return {
        ...prev,
        labResults: {
          ...prev.labResults,
          [labId]: {
            score: prior ? Math.max(prior.score, score) : score,
            total,
            completed: prior?.completed || passed,
            attempts: (prior?.attempts || 0) + 1,
            lastDate: new Date().toISOString(),
          },
        },
        studyDates: appendToday(prev.studyDates),
        history: prependHistory(prev.history, {
          type: 'lab',
          title: labTitle,
          detail: `Scored ${score}/${total} (${pct}%) — ${passed ? 'Competency Met' : 'Retry Recommended'}`,
        }),
      };
    });
  };

  const recordCaseStudyResult = (caseId: string, caseTitle: string, score: number, total: number) => {
    const pct = total > 0 ? Math.round((score / total) * 100) : 0;
    setProgress((prev) => {
      const prior = prev.caseStudyResults[caseId];
      return {
        ...prev,
        caseStudyResults: {
          ...prev.caseStudyResults,
          [caseId]: {
            score: prior ? Math.max(prior.score, score) : score,
            total,
            completed: true,
            lastDate: new Date().toISOString(),
          },
        },
        studyDates: appendToday(prev.studyDates),
        history: prependHistory(prev.history, {
          type: 'case-study',
          title: caseTitle,
          detail: `Completed clinical scenario (${score}/${total} · ${pct}%)`,
        }),
      };
    });
  };

  const recordExamAttempt = (attempt: Omit<ExamAttempt, 'id' | 'date'>) => {
    const newAttempt: ExamAttempt = {
      id: `exam-${Date.now()}`,
      date: new Date().toISOString(),
      ...attempt,
    };
    const courseLabel =
      attempt.courseId === 'ALL'
        ? 'All Nursing Subjects'
        : NURSING_COURSES.find((c) => c.id === attempt.courseId)?.shortTitle || attempt.courseId;

    setProgress((prev) => ({
      ...prev,
      examAttempts: [newAttempt, ...prev.examAttempts].slice(0, 50),
      studyDates: appendToday(prev.studyDates),
      history: prependHistory(prev.history, {
        type: 'exam',
        title: `${attempt.mode}: ${courseLabel}`,
        detail: `${attempt.correctCount}/${attempt.totalQuestions} (${attempt.scorePercent}%) · ${attempt.difficulty}`,
      }),
    }));
  };

  const setFlashcardStatus = (cardId: string, status: 'mastered' | 'review') => {
    setProgress((prev) => ({
      ...prev,
      flashcardStatus: {
        ...prev.flashcardStatus,
        [cardId]: status,
      },
      studyDates: appendToday(prev.studyDates),
    }));
  };

  const updateProfile = (patch: Partial<StudentProfile>) => {
    setProgress((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        ...patch,
      },
    }));
  };

  const toggleTheme = () => {
    setProgress((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        theme: prev.profile.theme === 'dark' ? 'light' : 'dark',
      },
    }));
  };

  const exportProgressJson = () => JSON.stringify(progress, null, 2);

  const importProgressJson = (raw: string): { ok: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(raw) as StudentProgress;
      if (!parsed || typeof parsed !== 'object' || !parsed.profile) {
        return { ok: false, error: 'Invalid progress backup structure.' };
      }
      setProgress({
        ...DEFAULT_PROGRESS,
        ...parsed,
        profile: { ...DEFAULT_PROGRESS.profile, ...parsed.profile },
      });
      return { ok: true };
    } catch {
      return { ok: false, error: 'Could not parse JSON file. Please verify the backup format.' };
    }
  };

  const resetAllProgress = () => {
    setProgress({
      ...DEFAULT_PROGRESS,
      profile: {
        ...progress.profile,
      },
    });
  };

  const downloadProgressReportHtml = () => {
    const courseRows = NURSING_COURSES.map((c) => {
      const pct = getCourseCompletionPct(c.id);
      const exam = getBestCourseExamPct(c.id);
      return `<tr><td>${c.code}</td><td>${c.title}</td><td>${pct}%</td><td>${
        exam !== null ? `${exam}%` : 'Not attempted'
      }</td><td>${isCertificateEarned(c.id) ? 'Earned' : 'In Progress'}</td></tr>`;
    }).join('');

    const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Nursing Learning Progress Report — ${progress.profile.fullName}</title>
<style>
  body { font-family: system-ui, sans-serif; max-width: 900px; margin: 32px auto; color: #0f172a; line-height: 1.5; padding: 0 20px; }
  h1 { margin-bottom: 4px; } .meta { color: #475569; font-size: 14px; margin-bottom: 24px; }
  .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 24px; }
  .card { border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; }
  .label { font-size: 12px; color: #64748b; } .val { font-size: 22px; font-weight: 700; margin-top: 4px; }
  table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 14px; }
  th, td { text-align: left; border-bottom: 1px solid #e2e8f0; padding: 8px; }
  th { background: #f8fafc; font-weight: 600; }
  .disclaimer { margin-top: 28px; font-size: 12px; color: #64748b; border-top: 1px solid #e2e8f0; padding-top: 12px; }
</style></head><body>
  <h1>Nursing Education Progress Report</h1>
  <div class="meta">${progress.profile.fullName} · ID: ${progress.profile.learnerId} · Pathway: ${
      progress.profile.qualification
    } · Generated ${new Date().toLocaleDateString()}</div>
  <div class="grid">
    <div class="card"><div class="label">Overall Syllabus</div><div class="val">${overallNursingCompletionPct}%</div></div>
    <div class="card"><div class="label">Labs Completed</div><div class="val">${completedLabsCount}/${
      PRACTICE_LABS.length
    }</div></div>
    <div class="card"><div class="label">Case Studies</div><div class="val">${completedCaseStudiesCount}/${
      CASE_STUDIES.length
    }</div></div>
    <div class="card"><div class="label">Avg Exam Score</div><div class="val">${
      averageExamScorePct !== null ? `${averageExamScorePct}%` : 'N/A'
    }</div></div>
  </div>
  <h2>Course-Wise Mastery</h2>
  <table><thead><tr><th>Code</th><th>Course</th><th>Lessons</th><th>Best Exam</th><th>Certificate</th></tr></thead><tbody>${courseRows}</tbody></table>
  <div class="disclaimer">Educational record generated by Nursing Studio. Simulated training supplements and never replaces supervised clinical practice or official regulatory licensure.</div>
</body></html>`;

    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nursing-progress-report-${getTodayIso()}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <ProgressContext.Provider
      value={{
        progress,
        studyStreak,
        overallNursingCompletionPct,
        totalStepsCompleted,
        completedLabsCount,
        completedCaseStudiesCount,
        averageExamScorePct,
        getCourseCompletionPct,
        isCertificateEarned,
        getBestCourseExamPct,
        markStepComplete,
        markLessonComplete,
        setLastVisitedLesson,
        recordLabResult,
        recordCaseStudyResult,
        recordExamAttempt,
        setFlashcardStatus,
        updateProfile,
        toggleTheme,
        exportProgressJson,
        importProgressJson,
        resetAllProgress,
        downloadProgressReportHtml,
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
};

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress must be used inside ProgressProvider');
  return ctx;
}
