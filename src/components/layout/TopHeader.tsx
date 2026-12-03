import React from 'react';
import { HeartPulse, LogIn, LogOut, Menu, UserCheck } from 'lucide-react';
import { NursingTabId } from '../../types/education';

interface TopHeaderProps {
  activeTab: NursingTabId;
  onSelectTab: (tab: NursingTabId) => void;
  onResumeLesson?: () => void;
  onOpenMobileMenu: () => void;
  isSignedIn?: boolean;
  learnerName?: string;
  onOpenSignIn?: () => void;
  onSignOut?: () => void;
}

const TOP_BAR_ITEMS: { id: NursingTabId; label: string }[] = [
  { id: 'clinical-labs', label: 'Learning Labs' },
  { id: 'case-studies', label: 'Case Studies' },
  { id: 'drug-reference', label: 'Drug Reference' },
  { id: 'anatomy-explorer', label: 'Anatomy Explorer' },
  { id: 'practice', label: 'Practice' },
  { id: 'exams', label: 'Exam' },
  { id: 'flashcards', label: 'Flashcards' },
  { id: 'cheatsheets', label: 'Cheat Sheets' },
  { id: 'progress', label: 'Progress' },
  { id: 'certificates', label: 'Certificates' },
  { id: 'profile', label: 'Profile' },
];

export const TopHeader: React.FC<TopHeaderProps> = ({
  activeTab,
  onSelectTab,
  onOpenMobileMenu,
  isSignedIn = false,
  learnerName,
  onOpenSignIn,
  onSignOut,
}) => {
  return (
    <header className="sticky top-0 z-40 h-16 border-b border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md">
      <div className="max-w-[1440px] mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-3">
        {/* Brand & Mobile Drawer Button */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open Nursing Studio navigation menu"
            className="lg:hidden p-2 -ml-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('learn')}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus:outline-none group"
          >
            <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-teal-600 to-teal-800 text-white flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
              <HeartPulse className="w-4 h-4" />
            </span>
            <span className="font-bold text-base tracking-tight text-slate-900 dark:text-slate-50">
              Nursing Studio
            </span>
          </button>
        </div>

        {/* Polished Pill-Group Top Bar Navigation */}
        <nav
          aria-label="Top bar study tools and learner record"
          className="hidden md:flex items-center gap-0.5 p-1 rounded-xl bg-slate-100/90 dark:bg-slate-900/90 border border-slate-200/70 dark:border-slate-800 overflow-x-auto no-scrollbar min-w-0"
        >
          {TOP_BAR_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                  active
                    ? 'bg-white dark:bg-slate-800 text-teal-800 dark:text-teal-300 font-semibold shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-white/60 dark:hover:bg-slate-800/60'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Sign In / Signed-In Account Action */}
        <div className="flex items-center gap-2 shrink-0">
          {isSignedIn ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onSelectTab('profile')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-200 border border-teal-200 dark:border-teal-800 hover:bg-teal-100 dark:hover:bg-teal-900/60 transition-colors"
              >
                <UserCheck className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
                <span className="max-w-[110px] truncate">{learnerName || 'Signed In'}</span>
              </button>
              {onSignOut && (
                <button
                  type="button"
                  onClick={onSignOut}
                  title="Sign out"
                  aria-label="Sign out"
                  className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenSignIn}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white transition-colors shadow-xs"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
