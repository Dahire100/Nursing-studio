import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Activity, Printer, Search, ShieldAlert } from 'lucide-react';
import { CHEATSHEETS } from '../../data/revisionTools';
import { Cheatsheet } from '../../types/education';
import { useKnowledgeBase } from '../../context/KnowledgeBaseContext';

export const CheatsheetsView: React.FC = () => {
  const { db } = useKnowledgeBase();

  const allSheets = useMemo<Cheatsheet[]>(() => {
    if (db.customCheatsheetRows.length === 0) return CHEATSHEETS;
    const notebookSheet: Cheatsheet = {
      id: 'notebook-db-rules',
      title: 'Notebook DB Clinical Rules',
      category: 'Connected Notebook Reference',
      summary: `Live quick-reference rules imported or added via your Notebook Knowledge Database (${db.notebookLabel}).`,
      safetyNote:
        'Always verify custom study formulas and clinical thresholds against your hospital policy and licensed prescriber orders.',
      sections: [
        {
          heading: 'Saved Notebook Parameters & Thresholds',
          rows: db.customCheatsheetRows.map((r) => ({
            label: r.label,
            value: r.value,
            note: r.note,
          })),
        },
      ],
    };
    return [notebookSheet, ...CHEATSHEETS];
  }, [db.customCheatsheetRows, db.notebookLabel]);

  const [selectedId, setSelectedId] = useState<string>(allSheets[0].id);
  const [search, setSearch] = useState('');
  const [focusedRow, setFocusedRow] = useState<{
    label: string;
    value: string;
    note: string;
    section: string;
  } | null>(null);

  const filteredSheets = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return allSheets;
    return allSheets.filter(
      (sheet) =>
        sheet.title.toLowerCase().includes(q) ||
        sheet.category.toLowerCase().includes(q) ||
        sheet.sections.some(
          (sec) =>
            sec.heading.toLowerCase().includes(q) ||
            sec.rows.some(
              (r) =>
                r.label.toLowerCase().includes(q) ||
                r.value.toLowerCase().includes(q) ||
                r.note.toLowerCase().includes(q)
            )
        )
    );
  }, [allSheets, search]);

  const activeSheet =
    filteredSheets.find((s) => s.id === selectedId) || filteredSheets[0] || null;

  const activeFocus =
    focusedRow ||
    (activeSheet && activeSheet.sections[0]?.rows[0]
      ? {
          ...activeSheet.sections[0].rows[0],
          section: activeSheet.sections[0].heading,
        }
      : null);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-teal-700 dark:text-teal-400">
            Pocket Clinical Guides · Click Any Row to Highlight Bedside Cue
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 mt-1">
            Nursing Clinical Cheatsheets
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Rapid-reference tables for normal vital signs, dosage formulas, lab values, emergency steps, and your synced Notebook DB rules.
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="no-print inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 self-start sm:self-auto"
        >
          <Printer className="w-4 h-4" /> Print Cheatsheet
        </button>
      </div>

      {/* Search + Sheet Tabs */}
      <div className="no-print space-y-3">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search values (e.g., potassium, SpO2, gtt/min, MAP)..."
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-teal-600"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {filteredSheets.map((sheet) => (
            <button
              key={sheet.id}
              type="button"
              onClick={() => {
                setSelectedId(sheet.id);
                setFocusedRow(null);
              }}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
                activeSheet?.id === sheet.id
                  ? 'bg-teal-700 border-teal-700 text-white'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-teal-500'
              }`}
            >
              {sheet.title}
            </button>
          ))}
        </div>
      </div>

      {/* Active Sheet with Interactive Animated Spotlight Bar */}
      {!activeSheet ? (
        <div className="p-8 text-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-500">
          No cheatsheets match your search term.
        </div>
      ) : (
        <AnimatePresence mode="wait">
          <motion.article
            key={activeSheet.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6"
          >
            <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
              <p className="text-xs font-mono text-teal-700 dark:text-teal-400">
                {activeSheet.category}
              </p>
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50 mt-0.5">
                {activeSheet.title}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                {activeSheet.summary}
              </p>
            </div>

            {/* Interactive Clinical Spotlight Card */}
            {activeFocus && (
              <motion.div
                key={activeFocus.label}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="no-print rounded-xl bg-slate-950 text-slate-100 p-4 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-teal-300 font-semibold">
                    <Activity className="w-3.5 h-3.5" />
                    <span>Bedside Focus · {activeFocus.section}</span>
                  </div>
                  <p className="text-base font-bold text-white">{activeFocus.label}</p>
                  <p className="text-xs text-slate-300 leading-relaxed">{activeFocus.note}</p>
                </div>

                <div className="shrink-0 md:text-right space-y-1.5">
                  <p className="text-lg font-mono font-bold text-emerald-400 tabular-nums">
                    {activeFocus.value}
                  </p>
                  <div className="w-44 h-2 rounded-full bg-slate-800 overflow-hidden md:ml-auto">
                    <motion.div
                      key={`bar-${activeFocus.label}`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                      style={{ transformOrigin: 'left center' }}
                      className="h-full w-full bg-gradient-to-r from-sky-500 via-emerald-400 to-amber-400"
                    />
                  </div>
                  <p className="text-[10px] font-mono text-slate-400">
                    Low Watch · Target Range · High Alert
                  </p>
                </div>
              </motion.div>
            )}

            <div className="space-y-6">
              {activeSheet.sections.map((section) => (
                <div key={section.heading} className="space-y-2.5">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {section.heading}
                  </h3>
                  <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
                    <table className="w-full text-left text-xs sm:text-sm">
                      <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400">
                        <tr>
                          <th className="py-2.5 px-3.5 font-semibold w-1/3">Parameter / Concept</th>
                          <th className="py-2.5 px-3.5 font-semibold w-1/3">Reference / Formula</th>
                          <th className="py-2.5 px-3.5 font-semibold">Clinical Note</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {section.rows.map((row) => {
                          const isSelected = activeFocus?.label === row.label;
                          return (
                            <tr
                              key={row.label}
                              onClick={() =>
                                setFocusedRow({ ...row, section: section.heading })
                              }
                              className={`cursor-pointer transition-colors ${
                                isSelected
                                  ? 'bg-teal-50/80 dark:bg-teal-950/40 text-slate-900 dark:text-slate-50'
                                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                              }`}
                            >
                              <td className="py-2.5 px-3.5 font-medium text-slate-900 dark:text-slate-100">
                                {row.label}
                              </td>
                              <td className="py-2.5 px-3.5 font-mono text-xs sm:text-sm text-teal-800 dark:text-teal-300 tabular-nums">
                                {row.value}
                              </td>
                              <td className="py-2.5 px-3.5 text-xs text-slate-600 dark:text-slate-400">
                                {row.note}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-3.5 rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 flex items-start gap-2.5 text-xs text-amber-950 dark:text-amber-100">
              <ShieldAlert className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
              <p>{activeSheet.safetyNote}</p>
            </div>
          </motion.article>
        </AnimatePresence>
      )}
    </div>
  );
};
