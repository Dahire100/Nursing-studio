import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertTriangle, Pill, Search, ShieldAlert } from 'lucide-react';
import { DRUG_REFERENCES } from '../../data/drugReference';
import { useKnowledgeBase } from '../../context/KnowledgeBaseContext';
import { DrugActionPharmacologySim, DrugMechanismId } from '../animations/DrugActionPharmacologySim';

function mapDrugToMechanism(genericName: string, drugClass: string): DrugMechanismId {
  const txt = `${genericName} ${drugClass}`.toLowerCase();
  if (txt.includes('insulin') || txt.includes('metformin') || txt.includes('diabet') || txt.includes('endocrin') || txt.includes('glucose')) {
    return 'insulin';
  }
  if (txt.includes('salbutamol') || txt.includes('albuterol') || txt.includes('broncho') || txt.includes('asthma') || txt.includes('respir') || txt.includes('inhal')) {
    return 'salbutamol';
  }
  if (txt.includes('furosemide') || txt.includes('diuret') || txt.includes('spironolactone') || txt.includes('mannitol') || txt.includes('renal')) {
    return 'furosemide';
  }
  if (
    txt.includes('ceftriaxone') ||
    txt.includes('amoxicillin') ||
    txt.includes('azithromycin') ||
    txt.includes('vancomycin') ||
    txt.includes('antibio') ||
    txt.includes('cephalosporin') ||
    txt.includes('penicillin') ||
    txt.includes('antimicrob') ||
    txt.includes('metronidazole')
  ) {
    return 'ceftriaxone';
  }
  return 'metoprolol';
}

export const DrugReferenceView: React.FC = () => {
  const { db } = useKnowledgeBase();
  const allDrugs = useMemo(() => [...db.customDrugs, ...DRUG_REFERENCES], [db.customDrugs]);

  const [search, setSearch] = useState('');
  const [selectedClass, setSelectedClass] = useState('ALL');
  const [highAlertOnly, setHighAlertOnly] = useState(false);
  const [selectedDrugId, setSelectedDrugId] = useState<string>(allDrugs[0].id);

  const drugClasses = useMemo(
    () => ['ALL', ...Array.from(new Set(allDrugs.map((d) => d.drugClass)))],
    [allDrugs]
  );

  const filteredDrugs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allDrugs.filter((drug) => {
      if (highAlertOnly && !drug.highAlert) return false;
      if (selectedClass !== 'ALL' && drug.drugClass !== selectedClass) return false;
      if (!q) return true;
      return (
        drug.genericName.toLowerCase().includes(q) ||
        drug.drugClass.toLowerCase().includes(q) ||
        drug.commonIndications.some((i) => i.toLowerCase().includes(q)) ||
        drug.mechanismOfAction.toLowerCase().includes(q)
      );
    });
  }, [allDrugs, search, selectedClass, highAlertOnly]);

  const activeDrug =
    filteredDrugs.find((d) => d.id === selectedDrugId) || filteredDrugs[0] || null;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold text-teal-700 dark:text-teal-400">
          Pharmacology Learning Formulary · {db.customDrugs.length} Notebook DB Drugs Synced
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 mt-1">
          Educational Nursing Drug Reference ({allDrugs.length} Monographs)
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
          Study mechanisms of action, contraindications, adverse effects, nursing assessments, and ISMP high-alert safety checks.
        </p>
      </div>

      {/* Prominent Educational Disclaimer */}
      <div className="p-4 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50/75 dark:bg-amber-950/35 flex items-start gap-3 text-xs text-amber-950 dark:text-amber-100">
        <ShieldAlert className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
        <p>
          <span className="font-semibold">Educational Reference Only — Not for Prescribing or Patient Self-Treatment:</span>{' '}
          Always verify current doses, renal/hepatic adjustments, drug interactions, and local
          hospital formulary guidelines with a licensed prescriber and clinical pharmacist before
          medication administration.
        </p>
      </div>

      {/* Search & Filter Row */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search generic drug, class, or indication..."
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-teal-600"
          />
        </div>

        <select
          value={selectedClass}
          onChange={(e) => setSelectedClass(e.target.value)}
          aria-label="Filter by drug class"
          className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-medium text-slate-800 dark:text-slate-200"
        >
          {drugClasses.map((cls) => (
            <option key={cls} value={cls}>
              {cls === 'ALL' ? 'All Drug Classes' : cls}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => setHighAlertOnly((v) => !v)}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-semibold transition-colors ${
            highAlertOnly
              ? 'border-rose-600 bg-rose-600 text-white'
              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5" />
          High-Alert Only
        </button>
      </div>

      {/* Split Master-Detail Monograph Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Drug List */}
        <aside className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
            Showing {filteredDrugs.length} Medications
          </div>
          <div className="max-h-[540px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
            {filteredDrugs.map((drug) => {
              const selected = activeDrug?.id === drug.id;
              return (
                <button
                  key={drug.id}
                  type="button"
                  onClick={() => setSelectedDrugId(drug.id)}
                  className={`w-full text-left px-4 py-3 transition-colors ${
                    selected
                      ? 'bg-teal-50 dark:bg-teal-950/50'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {drug.genericName}
                    </span>
                    {drug.highAlert && (
                      <span className="text-[11px] font-mono font-semibold text-rose-700 dark:text-rose-400">
                        HIGH-ALERT
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                    {drug.drugClass}
                  </p>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Detailed Monograph */}
        <section className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          {!activeDrug ? (
            <p className="text-sm text-slate-500">No medication matches your current filter.</p>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={activeDrug.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-5"
              >
              <div className="border-b border-slate-100 dark:border-slate-800 pb-4 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-mono text-teal-700 dark:text-teal-400">
                    {activeDrug.drugClass}
                  </p>
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-50 mt-0.5 flex items-center gap-2">
                    <Pill className="w-5 h-5 text-teal-700 dark:text-teal-400 shrink-0" />
                    {activeDrug.genericName}
                  </h2>
                </div>
                {activeDrug.highAlert && (
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700 dark:text-rose-400">
                    <AlertTriangle className="w-4 h-4" /> ISMP High-Alert Medication
                  </div>
                )}
              </div>

              {/* Safety Alerts */}
              {activeDrug.safetyAlerts.length > 0 && (
                <div className="p-4 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50/75 dark:bg-rose-950/35 space-y-1.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-rose-800 dark:text-rose-300">
                    Critical Safety Alerts
                  </p>
                  <ul className="space-y-1 text-xs sm:text-sm text-rose-950 dark:text-rose-100 list-disc pl-4">
                    {activeDrug.safetyAlerts.map((alert, i) => (
                      <li key={i}>{alert}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Interactive Cellular Drug-Receptor Mechanism Animation */}
              <div className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400">
                  Interactive Cellular Mechanism &amp; Drug Action Animation
                </h3>
                <DrugActionPharmacologySim
                  key={`${activeDrug.id}-${mapDrugToMechanism(activeDrug.genericName, activeDrug.drugClass)}`}
                  initialDrug={mapDrugToMechanism(activeDrug.genericName, activeDrug.drugClass)}
                  compact
                />
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Mechanism of Action
                </h3>
                <p className="text-sm text-slate-700 dark:text-slate-300 mt-1 leading-relaxed">
                  {activeDrug.mechanismOfAction}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Common Indications
                  </h3>
                  <ul className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 space-y-1 list-disc pl-4">
                    {activeDrug.commonIndications.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Contraindications
                  </h3>
                  <ul className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 space-y-1 list-disc pl-4">
                    {activeDrug.contraindications.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="space-y-1.5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Adverse Effects to Monitor
                </h3>
                <p className="text-sm text-slate-700 dark:text-slate-300">
                  {activeDrug.adverseEffects.join(' · ')}
                </p>
              </div>

              <div className="space-y-1.5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400">
                  Nursing Considerations & Bedside Monitoring
                </h3>
                <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300 list-disc pl-5">
                  {activeDrug.nursingConsiderations.map((note, i) => (
                    <li key={i} className="leading-relaxed">
                      {note}
                    </li>
                  ))}
                </ul>
              </div>

              <p className="pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                Reference source: {activeDrug.referenceSource}
              </p>
              </motion.div>
            </AnimatePresence>
          )}
        </section>
      </div>
    </div>
  );
};
