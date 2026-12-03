import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { GraduationCap, HeartPulse, LogIn, UserPlus, X } from 'lucide-react';
import { QualificationId } from '../../types/education';
import { useProgress } from '../../context/ProgressContext';
import { apiUrl } from '../../utils/api';

interface SignInModalProps {
  open: boolean;
  onClose: () => void;
  onSignedIn: () => void;
}

interface StoredAccount {
  fullName: string;
  identifier: string;
  password: string;
  qualification: Exclude<QualificationId, 'ALL'>;
  institution: string;
}

const ACCOUNTS_KEY = 'ns_accounts_v1';

const TRACK_OPTIONS: { id: Exclude<QualificationId, 'ALL'>; label: string }[] = [
  { id: 'BSC', label: 'B.Sc Nursing (4-Yr Degree)' },
  { id: 'GNM', label: 'GNM (3-Yr Diploma)' },
  { id: 'ANM', label: 'ANM (2-Yr Diploma)' },
];

function loadAccounts(): StoredAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export const SignInModal: React.FC<SignInModalProps> = ({ open, onClose, onSignedIn }) => {
  const { progress, updateProfile } = useProgress();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [fullName, setFullName] = useState('');
  const [identifier, setIdentifier] = useState(
    progress.profile.learnerId === 'NUR-2026-0418' ? '' : progress.profile.learnerId
  );
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [qualification, setQualification] = useState<Exclude<QualificationId, 'ALL'>>(
    progress.profile.qualification
  );
  const [institution, setInstitution] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const resetMessages = () => setErrorMsg(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();

    const cleanId = identifier.trim();
    const accounts = loadAccounts();

    if (mode === 'signup') {
      if (!fullName.trim()) {
        setErrorMsg('Please enter your full name to create an account.');
        return;
      }
      if (!cleanId) {
        setErrorMsg('Please enter an email or Student / Nurse ID.');
        return;
      }
      if (password.length < 4) {
        setErrorMsg('Password must be at least 4 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg('Passwords do not match.');
        return;
      }

      setSubmitting(true);
      try {
        const res = await fetch(apiUrl('/api/auth/signup'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fullName: fullName.trim(),
            identifier: cleanId,
            password,
            qualification,
            institution: institution.trim() || 'Nursing Studio — Clinical Education Center',
          }),
        });
        if (res.ok) {
          const data = await res.json();
          updateProfile({
            fullName: data.user.fullName,
            learnerId: data.user.identifier,
            qualification: data.user.qualification,
            institution: data.user.institution,
          });
          onSignedIn();
          onClose();
          return;
        }
        if (res.status === 409 || res.status === 400) {
          const errData = await res.json().catch(() => ({}));
          setErrorMsg(errData.error || 'Could not create account.');
          return;
        }
      } catch {
        // Backend offline; fall back to local storage
      } finally {
        setSubmitting(false);
      }

      const exists = accounts.some((a) => a.identifier.toLowerCase() === cleanId.toLowerCase());
      if (exists) {
        setErrorMsg('An account with this ID/Email already exists. Please Sign In instead.');
        return;
      }

      const newAccount: StoredAccount = {
        fullName: fullName.trim(),
        identifier: cleanId,
        password,
        qualification,
        institution: institution.trim() || 'Nursing Studio — Clinical Education Center',
      };
      try {
        localStorage.setItem(ACCOUNTS_KEY, JSON.stringify([...accounts, newAccount]));
      } catch {
        // ignore quota errors
      }
      updateProfile({
        fullName: newAccount.fullName,
        learnerId: newAccount.identifier,
        qualification: newAccount.qualification,
        institution: newAccount.institution,
      });
      onSignedIn();
      onClose();
      return;
    }

    // Sign In mode
    if (!cleanId) {
      setErrorMsg('Please enter your Student ID or Email.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(apiUrl('/api/auth/signin'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: cleanId, password }),
      });
      if (res.ok) {
        const data = await res.json();
        updateProfile({
          fullName: data.user.fullName,
          learnerId: data.user.identifier,
          qualification: data.user.qualification,
          institution: data.user.institution,
        });
        onSignedIn();
        onClose();
        return;
      }
      if (res.status === 401 || res.status === 404 || res.status === 400) {
        const errData = await res.json().catch(() => ({}));
        setErrorMsg(errData.error || 'Sign in failed.');
        return;
      }
    } catch {
      // Backend offline; fall back to local storage
    } finally {
      setSubmitting(false);
    }

    const matched = accounts.find((a) => a.identifier.toLowerCase() === cleanId.toLowerCase());
    if (accounts.length > 0 && !matched) {
      setErrorMsg('No account found for that ID/Email. Switch to "Create Account" below.');
      return;
    }
    if (matched && matched.password !== password) {
      setErrorMsg('Incorrect password. Please try again.');
      return;
    }

    if (matched) {
      updateProfile({
        fullName: matched.fullName,
        learnerId: matched.identifier,
        qualification: matched.qualification,
        institution: matched.institution,
      });
    } else {
      updateProfile({
        fullName: fullName.trim() || cleanId,
        learnerId: cleanId,
        qualification,
        institution: institution.trim() || 'Nursing Studio — Clinical Education Center',
      });
    }
    onSignedIn();
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="signin-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-md max-h-[92vh] overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl"
          >
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/70 dark:bg-slate-950/50">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-teal-700 text-white flex items-center justify-center">
                  <HeartPulse className="w-4 h-4" />
                </span>
                <div>
                  <h2
                    id="signin-modal-title"
                    className="text-base font-bold text-slate-900 dark:text-slate-50"
                  >
                    {mode === 'signin' ? 'Sign In to Nursing Studio' : 'Create Nursing Account'}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {mode === 'signin'
                      ? 'Access your saved lessons, labs, and exam scores'
                      : 'Register a new student or faculty profile'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close account dialog"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Mode Switcher Tabs: Sign In vs Create Account */}
            <div className="px-6 pt-4">
              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => {
                    setMode('signin');
                    resetMessages();
                  }}
                  className={`py-2 rounded-lg transition-colors ${
                    mode === 'signin'
                      ? 'bg-white dark:bg-slate-800 text-teal-800 dark:text-teal-300 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    resetMessages();
                  }}
                  className={`py-2 rounded-lg transition-colors ${
                    mode === 'signup'
                      ? 'bg-white dark:bg-slate-800 text-teal-800 dark:text-teal-300 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Create Account
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-3.5 text-sm">
              {errorMsg && (
                <div className="p-3 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-xs text-rose-800 dark:text-rose-200">
                  {errorMsg}
                </div>
              )}

              {mode === 'signup' && (
                <div className="space-y-1">
                  <label
                    htmlFor="signin-name"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Full Name
                  </label>
                  <input
                    id="signin-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g., Priya Sharma"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:border-teal-600"
                  />
                </div>
              )}

              <div className="space-y-1">
                <label
                  htmlFor="signin-id"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Email or Student / Nurse ID
                </label>
                <input
                  id="signin-id"
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="e.g., priya@nursing.edu or NUR-2026-0418"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:border-teal-600"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="signin-password"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Password
                </label>
                <input
                  id="signin-password"
                  type="password"
                  required={mode === 'signup'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:border-teal-600"
                />
              </div>

              {mode === 'signup' && (
                <>
                  <div className="space-y-1">
                    <label
                      htmlFor="signin-confirm-password"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Confirm Password
                    </label>
                    <input
                      id="signin-confirm-password"
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:border-teal-600"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Nursing Program
                    </label>
                    <div className="grid grid-cols-1 gap-1.5">
                      {TRACK_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setQualification(opt.id)}
                          className={`flex items-center justify-between px-3 py-2 rounded-xl border text-xs font-semibold transition-colors ${
                            qualification === opt.id
                              ? 'bg-teal-50 dark:bg-teal-950/60 border-teal-600 text-teal-800 dark:text-teal-200'
                              : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-teal-500'
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <GraduationCap className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                            {opt.label}
                          </span>
                          {qualification === opt.id && (
                            <span className="text-[10px] font-mono text-teal-700 dark:text-teal-300">
                              Selected
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor="signin-inst"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      College / Hospital (Optional)
                    </label>
                    <input
                      id="signin-inst"
                      type="text"
                      value={institution}
                      onChange={(e) => setInstitution(e.target.value)}
                      placeholder="Nursing College or Hospital Name"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:border-teal-600"
                    />
                  </div>
                </>
              )}

              <div className="pt-2 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMode(mode === 'signin' ? 'signup' : 'signin');
                    resetMessages();
                  }}
                  className="text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline"
                >
                  {mode === 'signin' ? 'Need an account? Sign up' : 'Already have an account? Sign in'}
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-semibold bg-teal-700 hover:bg-teal-800 disabled:opacity-50 text-white shadow-xs transition-colors"
                >
                  {mode === 'signin' ? (
                    <>
                      <LogIn className="w-3.5 h-3.5" />
                      Sign In
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-3.5 h-3.5" />
                      Create Account
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
