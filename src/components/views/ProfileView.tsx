import React, { useState } from 'react';
import { Award, BarChart3, Check, Download, Moon, RotateCcw, Sun, Upload, User } from 'lucide-react';
import { QUALIFICATION_PATHWAYS } from '../../data/qualifications';
import { QualificationId } from '../../types/education';
import { useProgress } from '../../context/ProgressContext';
import { ProgressView } from './ProgressView';
import { CertificatesView } from './CertificatesView';

interface ProfileViewProps {
  initialTab?: 'account' | 'progress' | 'certificates';
}

export const ProfileView: React.FC<ProfileViewProps> = ({ initialTab = 'account' }) => {
  const {
    progress,
    updateProfile,
    toggleTheme,
    exportProgressJson,
    importProgressJson,
    resetAllProgress,
  } = useProgress();

  const [fullName, setFullName] = useState(progress.profile.fullName);
  const [learnerId, setLearnerId] = useState(progress.profile.learnerId);
  const [institution, setInstitution] = useState(progress.profile.institution);
  const [qualification, setQualification] = useState<Exclude<QualificationId, 'ALL'>>(
    progress.profile.qualification
  );
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState(progress.profile.dailyGoalMinutes);
  const [savedNotice, setSavedNotice] = useState(false);
  const [profileTab, setProfileTab] = useState<'account' | 'progress' | 'certificates'>(initialTab);

  const [importText, setImportText] = useState('');
  const [importMessage, setImportMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      fullName: fullName.trim() || 'Clinical Nursing Learner',
      learnerId: learnerId.trim() || 'NUR-2026-0418',
      institution: institution.trim() || 'Nursing Studio — Clinical Education Center',
      qualification,
      dailyGoalMinutes: Math.max(10, Math.min(240, Number(dailyGoalMinutes) || 30)),
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleDownloadBackup = () => {
    const json = exportProgressJson();
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nursing-studio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    if (!importText.trim()) return;
    const res = importProgressJson(importText);
    if (res.ok) {
      setImportMessage({ ok: true, text: 'Progress backup restored successfully.' });
      setImportText('');
    } else {
      setImportMessage({ ok: false, text: res.error || 'Import failed.' });
    }
  };

  return (
    <div className="space-y-6">
      {/* Profile Sub-Navigation Tabs: Account, Progress & Certificates */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          {(
            [
              ['account', 'Profile & Settings', User],
              ['progress', 'Progress', BarChart3],
              ['certificates', 'Certificates', Award],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setProfileTab(id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                profileTab === id
                  ? 'bg-white dark:bg-slate-800 text-teal-800 dark:text-teal-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {profileTab === 'progress' && <ProgressView />}
      {profileTab === 'certificates' && <CertificatesView />}

      {profileTab === 'account' && (
    <div className="max-w-4xl space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400">
          Learner Settings & Backup
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 mt-1">
          Student Profile & Preferences
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
          Personalize your nursing qualification track, certificate name, appearance, and local progress backup.
        </p>
      </div>

      {/* Profile Form */}
      <form
        onSubmit={handleSave}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5"
      >
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
          <User className="w-4 h-4 text-teal-700 dark:text-teal-400" />
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Academic Identity
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="space-y-1.5 text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              Full Name (appears on Certificates & Reports)
            </span>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
            />
          </label>

          <label className="space-y-1.5 text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-300">Learner ID</span>
            <input
              type="text"
              value={learnerId}
              onChange={(e) => setLearnerId(e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-sm text-slate-900 dark:text-slate-100"
            />
          </label>

          <label className="space-y-1.5 text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              Nursing Qualification Pathway
            </span>
            <select
              value={qualification}
              onChange={(e) =>
                setQualification(e.target.value as Exclude<QualificationId, 'ALL'>)
              }
              className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
            >
              {QUALIFICATION_PATHWAYS.map((q) => (
                <option key={q.id} value={q.id}>
                  {q.name} — {q.fullName}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1.5 text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              Daily Study Target (minutes)
            </span>
            <input
              type="number"
              min={10}
              max={240}
              value={dailyGoalMinutes}
              onChange={(e) => setDailyGoalMinutes(Number(e.target.value))}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-sm text-slate-900 dark:text-slate-100"
            />
          </label>

          <label className="md:col-span-2 space-y-1.5 text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              College / Nursing School / Clinical Institution
            </span>
            <input
              type="text"
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            {progress.profile.theme === 'dark' ? (
              <>
                <Sun className="w-4 h-4" /> Switch to Light Mode
              </>
            ) : (
              <>
                <Moon className="w-4 h-4" /> Switch to Dark Mode
              </>
            )}
          </button>

          <div className="flex items-center gap-3">
            {savedNotice && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                <Check className="w-4 h-4" /> Profile saved
              </span>
            )}
            <button
              type="submit"
              className="px-5 py-2 rounded-lg text-sm font-semibold bg-teal-700 hover:bg-teal-800 text-white"
            >
              Save Profile Changes
            </button>
          </div>
        </div>
      </form>

      {/* Data Backup & Reset */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
        <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
          Progress Backup & Data Management
        </h2>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleDownloadBackup}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <Download className="w-4 h-4" /> Export Progress JSON
          </button>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Restore from Backup JSON
          </label>
          <textarea
            rows={3}
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            placeholder="Paste exported JSON backup here..."
            className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs text-slate-800 dark:text-slate-200"
          />
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={!importText.trim()}
              onClick={handleImport}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 disabled:opacity-40"
            >
              <Upload className="w-3.5 h-3.5" /> Restore Backup
            </button>
            {importMessage && (
              <span
                className={`text-xs font-medium ${
                  importMessage.ok
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-rose-700 dark:text-rose-400'
                }`}
              >
                {importMessage.text}
              </span>
            )}
          </div>
        </div>

        {/* Inline double-confirmed Reset */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700 dark:text-rose-400 hover:underline"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset All Learning Progress
            </button>
          ) : (
            <div className="p-3.5 rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-rose-900 dark:text-rose-200">
                This clears all completed lessons, labs, case studies, exams, and streaks. Your profile details remain.
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    resetAllProgress();
                    setConfirmReset(false);
                  }}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white"
                >
                  Confirm Reset
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
      )}
    </div>
  );
};
