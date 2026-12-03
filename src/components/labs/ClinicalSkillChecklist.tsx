import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CheckCircle2,
  ClipboardCheck,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';

export interface ClinicalSkillStep {
  id: string;
  label: string;
  critical?: boolean;
  cue?: string;
}

interface ClinicalSkillChecklistProps {
  title?: string;
  subtitle?: string;
  steps: ClinicalSkillStep[];
  referenceSource?: string;
  onAllComplete?: () => void;
}

export const ClinicalSkillChecklist: React.FC<ClinicalSkillChecklistProps> = ({
  title = 'Procedure Competency Checklist',
  subtitle = 'Verify every safety and procedural sub-task in sequence.',
  steps,
  referenceSource,
  onAllComplete,
}) => {
  const [completedIds, setCompletedIds] = useState<string[]>([]);

  // Reset checklist cleanly when switching to a different lab/procedure
  useEffect(() => {
    setCompletedIds([]);
  }, [title, steps.length]);

  const toggleStep = (stepId: string) => {
    setCompletedIds((prev) => {
      const next = prev.includes(stepId)
        ? prev.filter((id) => id !== stepId)
        : [...prev, stepId];
      if (next.length === steps.length && prev.length < steps.length) {
        onAllComplete?.();
      }
      return next;
    });
  };

  const resetChecklist = () => {
    setCompletedIds([]);
  };

  const completedCount = completedIds.length;
  const totalCount = Math.max(1, steps.length);
  const progressPct = Math.round((completedCount / totalCount) * 100);
  const allDone = completedCount === steps.length && steps.length > 0;

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-0.5">
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <ClipboardCheck className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
            <span>{title}</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
        </div>

        <button
          type="button"
          onClick={resetChecklist}
          disabled={completedCount === 0}
          aria-label="Reset checklist"
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3 h-3" />
          Reset
        </button>
      </div>

      {/* Animated Spring Progress Bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs font-mono tabular-nums">
          <span className="text-slate-600 dark:text-slate-300">
            Sub-tasks Verified: {completedCount}/{steps.length}
          </span>
          <span
            className={`font-bold ${
              allDone
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-teal-700 dark:text-teal-400'
            }`}
          >
            {progressPct}%
          </span>
        </div>
        <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <motion.div
            className={`h-full origin-left rounded-full ${
              allDone
                ? 'bg-emerald-600 dark:bg-emerald-500'
                : 'bg-teal-600 dark:bg-teal-400'
            }`}
            initial={false}
            animate={{ scaleX: progressPct / 100 }}
            transition={{ type: 'spring', stiffness: 160, damping: 22 }}
          />
        </div>
      </div>

      {/* Interactive Sub-Task Steps with Animated Checkmark Draw */}
      <ol className="space-y-2">
        {steps.map((step, idx) => {
          const checked = completedIds.includes(step.id);
          return (
            <li key={step.id}>
              <motion.button
                type="button"
                whileHover={{ x: 2 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => toggleStep(step.id)}
                className={`w-full text-left p-3 rounded-lg border transition-colors flex items-start gap-3 ${
                  checked
                    ? 'border-emerald-300 dark:border-emerald-800/80 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-950 dark:text-emerald-100'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 text-slate-800 dark:text-slate-200 hover:border-teal-500'
                }`}
              >
                {/* Animated Checkmark Box */}
                <motion.span
                  animate={checked ? { scale: [0.85, 1.12, 1] } : { scale: 1 }}
                  transition={{ duration: 0.22 }}
                  className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                    checked
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700'
                  }`}
                >
                  <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="none">
                    <motion.path
                      d="M 3.2 8.4 L 6.5 11.6 L 12.8 4.6"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={false}
                      animate={{
                        pathLength: checked ? 1 : 0,
                        opacity: checked ? 1 : 0,
                      }}
                      transition={{ duration: 0.22, ease: 'easeOut' }}
                    />
                  </svg>
                </motion.span>

                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span
                      className={`text-xs leading-relaxed font-medium transition-opacity ${
                        checked ? 'line-through opacity-80' : ''
                      }`}
                    >
                      <span className="font-mono text-[11px] text-slate-400 dark:text-slate-500 mr-1.5 tabular-nums">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      {step.label}
                    </span>
                    {step.critical && (
                      <span className="text-[10px] font-mono font-semibold text-amber-700 dark:text-amber-400 shrink-0">
                        SAFETY
                      </span>
                    )}
                  </div>
                  {step.cue && (
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                      {step.cue}
                    </p>
                  )}
                </div>
              </motion.button>
            </li>
          );
        })}
      </ol>

      {/* Completion Confirmation Banner */}
      <AnimatePresence>
        {allDone && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="p-3 rounded-lg border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 flex items-center gap-2 text-xs text-emerald-950 dark:text-emerald-100"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="font-medium">
              All procedure sub-tasks verified — Ready to document and sign off.
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {referenceSource && (
        <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
          <ShieldCheck className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
          <span>Reference: {referenceSource}</span>
        </div>
      )}
    </div>
  );
};
