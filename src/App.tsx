import React, { useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { ProgressProvider, useProgress } from './context/ProgressContext';
import { KnowledgeBaseProvider } from './context/KnowledgeBaseContext';
import { NursingTabId } from './types/education';
import { getLessonById } from './data/nursingCourses';
import { TopHeader } from './components/layout/TopHeader';
import { NursingSidebar } from './components/layout/NursingSidebar';
import { SignInModal } from './components/layout/SignInModal';
import { LessonEngine } from './components/lesson/LessonEngine';
import { LearnView } from './components/views/LearnView';
import { PracticeView } from './components/views/PracticeView';
import { ClinicalLabsView } from './components/labs/ClinicalLabsView';
import { CaseStudiesView } from './components/views/CaseStudiesView';
import { ExamsView } from './components/views/ExamsView';
import { FlashcardsView } from './components/views/FlashcardsView';
import { CheatsheetsView } from './components/views/CheatsheetsView';
import { DrugReferenceView } from './components/views/DrugReferenceView';
import { AnatomyExplorerView } from './components/views/AnatomyExplorerView';
import { KnowledgeBaseView } from './components/views/KnowledgeBaseView';
import { BscSyllabusRoadmap, SyllabusProgramTrack } from './components/curriculum/BscSyllabusRoadmap';
import { CoursesView } from './components/views/CoursesView';
import { ProfileView } from './components/views/ProfileView';

const NursingStudioShell: React.FC = () => {
  const { progress } = useProgress();
  const [activeTab, setActiveTab] = useState<NursingTabId>('learn');
  const [syllabusTrack, setSyllabusTrack] = useState<SyllabusProgramTrack>('BSC');
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [signInOpen, setSignInOpen] = useState(false);
  const [isSignedIn, setIsSignedIn] = useState<boolean>(() => {
    try {
      return localStorage.getItem('ns_signed_in_v1') === 'true';
    } catch {
      return false;
    }
  });

  const handleSignedIn = () => {
    setIsSignedIn(true);
    try {
      localStorage.setItem('ns_signed_in_v1', 'true');
    } catch {
      // ignore
    }
  };

  const handleSignOut = () => {
    setIsSignedIn(false);
    if (activeTab === 'profile' || activeTab === 'progress' || activeTab === 'certificates') {
      setActiveTab('learn');
    }
    try {
      localStorage.removeItem('ns_signed_in_v1');
    } catch {
      // ignore
    }
  };

  const activeLessonBundle = activeLessonId ? getLessonById(activeLessonId) : undefined;
  const isValidNursingLesson =
    activeLessonBundle && activeLessonBundle.course.department === 'nursing';

  const handleOpenLesson = (lessonId: string) => {
    const found = getLessonById(lessonId);
    if (!found || found.course.department !== 'nursing') return;
    setActiveLessonId(lessonId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResumeLesson = () => {
    const saved = progress.lastVisitedLessonId;
    const found = saved ? getLessonById(saved) : undefined;
    const targetId =
      found && found.course.department === 'nursing' ? found.lesson.id : 'nur-01-m1-l1';
    handleOpenLesson(targetId);
  };

  const handleSelectTab = (tab: NursingTabId) => {
    setActiveTab(tab);
    setActiveLessonId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectLearningPath = (track: SyllabusProgramTrack) => {
    setSyllabusTrack(track);
    setActiveTab('bsc-syllabus');
    setActiveLessonId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderNursingTab = () => {
    switch (activeTab) {
      case 'learn':
        return <LearnView onOpenLesson={handleOpenLesson} onSelectTab={handleSelectTab} />;
      case 'courses':
        return <CoursesView onOpenLesson={handleOpenLesson} />;
      case 'bsc-syllabus':
        return (
          <BscSyllabusRoadmap
            onOpenLesson={handleOpenLesson}
            onSelectTab={handleSelectTab}
            fullPage
            initialTrack={syllabusTrack}
          />
        );
      case 'practice':
        return <PracticeView onSelectTab={handleSelectTab} />;
      case 'clinical-labs':
        return <ClinicalLabsView />;
      case 'case-studies':
        return <CaseStudiesView />;
      case 'exams':
        return <ExamsView />;
      case 'flashcards':
        return <FlashcardsView />;
      case 'cheatsheets':
        return <CheatsheetsView />;
      case 'drug-reference':
        return <DrugReferenceView />;
      case 'anatomy-explorer':
        return <AnatomyExplorerView />;
      case 'knowledge-base':
        return <KnowledgeBaseView />;
      case 'progress':
        return isSignedIn ? <ProfileView initialTab="progress" /> : <LearnView onOpenLesson={handleOpenLesson} onSelectTab={handleSelectTab} />;
      case 'certificates':
        return isSignedIn ? <ProfileView initialTab="certificates" /> : <LearnView onOpenLesson={handleOpenLesson} onSelectTab={handleSelectTab} />;
      case 'profile':
        return isSignedIn ? <ProfileView initialTab="account" /> : <LearnView onOpenLesson={handleOpenLesson} onSelectTab={handleSelectTab} />;
      default:
        return <LearnView onOpenLesson={handleOpenLesson} onSelectTab={handleSelectTab} />;
    }
  };

  const viewKey = isValidNursingLesson ? `lesson-${activeLessonBundle.lesson.id}` : `tab-${activeTab}`;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <TopHeader
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        onResumeLesson={handleResumeLesson}
        onOpenMobileMenu={() => setMobileMenuOpen(true)}
        isSignedIn={isSignedIn}
        learnerName={progress.profile.fullName}
        onOpenSignIn={() => setSignInOpen(true)}
        onSignOut={handleSignOut}
      />

      <SignInModal
        open={signInOpen}
        onClose={() => setSignInOpen(false)}
        onSignedIn={handleSignedIn}
      />

      <div className="flex-1 max-w-[1440px] w-full mx-auto flex">
        <NursingSidebar
          activeTab={activeTab}
          activeSyllabusTrack={syllabusTrack}
          activeLessonId={activeLessonId}
          isSignedIn={isSignedIn}
          onSelectTab={handleSelectTab}
          onSelectLearningPath={handleSelectLearningPath}
          onOpenLesson={handleOpenLesson}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={viewKey}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
            >
              {isValidNursingLesson ? (
                <LessonEngine
                  course={activeLessonBundle.course}
                  lesson={activeLessonBundle.lesson}
                  onBack={() => setActiveLessonId(null)}
                  onOpenLesson={handleOpenLesson}
                />
              ) : (
                renderNursingTab()
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <footer className="no-print border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-5 px-4 sm:px-6">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <p className="font-medium text-slate-700 dark:text-slate-300">
            Nursing Studio · Interactive Clinical Education &amp; Simulation Platform
          </p>
          <p>
            Educational simulation platform only — interactive animations supplement and never
            replace supervised clinical training, licensed medical judgment, or statutory licensure.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ProgressProvider>
        <KnowledgeBaseProvider>
          <NursingStudioShell />
        </KnowledgeBaseProvider>
      </ProgressProvider>
    </MotionConfig>
  );
}
