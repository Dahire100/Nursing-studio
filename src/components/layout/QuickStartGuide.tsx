import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronUp,
  FlaskConical,
  HeartPulse,
  HelpCircle,
  Stethoscope,
} from 'lucide-react';
import { NursingTabId } from '../../types/education';

interface QuickStartGuideProps {
  onOpenFirstLesson: () => void;
  onSelectTab: (tab: NursingTabId) => void;
}

export const QuickStartGuide: React.FC<QuickStartGuideProps> = ({
  onOpenFirstLesson,
  onSelectTab,
}) => {
  const [expanded, setExpanded] = useState(true);

  const steps = [
    {
      num: '01',
      title: 'Learn with Moving Visuals',
      plainDesc:
        'Open any nursing lesson to read clear everyday explanations paired with interactive human body and medicine animations.',
      actionLabel: 'Open Lesson 1',
      icon: BookOpen,
      onClick: onOpenFirstLesson,
    },
    {
      num: '02',
      title: 'Practice Hands-On Skills',
      plainDesc:
        'Drag needle angles, squeeze blood pressure cuffs, time procedures, and check off safety steps in 12 virtual labs.',
      actionLabel: 'Try Clinical Labs',
      icon: FlaskConical,
      onClick: () => onSelectTab('clinical-labs'),
    },
    {
      num: '03',
      title: 'Care for Virtual Patients',
      plainDesc:
        'Examine a breathing patient body, watch live heart and oxygen waves respond, and choose the safest nursing care.',
      actionLabel: 'Open Case Studies',
      icon: Stethoscope,
      onClick: () => onSelectTab('case-studies'),
    },
    {
      num: '04',
      title: 'Peel Body Layers',
      plainDesc:
        'Click any organ to peel smoothly from surface skin to muscles and bones, or drag joints to see how they move.',
      actionLabel: 'Explore Anatomy',
      icon: HeartPulse,
      onClick: () => onSelectTab('anatomy-explorer'),
    },
  ];

  return (
    <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
      <div className="px-5 py-3.5 flex items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2 min-w-0">
          <HelpCircle className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
          <p className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
            New here? Start in 4 simple steps — no technical setup needed
          </p>
        </div>
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline whitespace-nowrap shrink-0"
        >
          {expanded ? (
            <>
              Hide Guide <ChevronUp className="w-3.5 h-3.5" />
            </>
          ) : (
            <>
              Show Guide <ChevronDown className="w-3.5 h-3.5" />
            </>
          )}
        </button>
      </div>

      {expanded && (
        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <motion.button
                key={step.num}
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.99 }}
                onClick={step.onClick}
                className="text-left p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 hover:border-teal-500 transition-colors flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-teal-700 dark:text-teal-400">
                      STEP {step.num}
                    </span>
                    <Icon className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {step.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {step.plainDesc}
                  </p>
                </div>

                <span className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 dark:text-teal-400 pt-1">
                  {step.actionLabel}
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </motion.button>
            );
          })}
        </div>
      )}
    </section>
  );
};
