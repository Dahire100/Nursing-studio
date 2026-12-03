import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookMarked,
  CheckCircle2,
  Database,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Layers,
  Pill,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  KnowledgeNote,
  SmartImportTarget,
  useKnowledgeBase,
} from '../../context/KnowledgeBaseContext';
import { Flashcard } from '../../types/education';

type DbSectionTab = 'notes' | 'flashcards' | 'drugs' | 'cheatsheet';

export const KnowledgeBaseView: React.FC = () => {
  const {
    db,
    updateNotebookSource,
    addNote,
    deleteNote,
    addFlashcard,
    deleteFlashcard,
    addDrug,
    deleteDrug,
    addCheatsheetRow,
    deleteCheatsheetRow,
    importNotebookText,
    importDatabaseJson,
    exportDatabaseJson,
    resetDatabase,
  } = useKnowledgeBase();

  const [activeSection, setActiveSection] = useState<DbSectionTab>('notes');
  const [search, setSearch] = useState('');

  // Quick Paste from NotebookLM state
  const [pasteText, setPasteText] = useState('');
  const [importTarget, setImportTarget] = useState<SmartImportTarget>('auto');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Notebook URL editor
  const [editingLink, setEditingLink] = useState(false);
  const [urlDraft, setUrlDraft] = useState(db.notebookUrl);
  const [labelDraft, setLabelDraft] = useState(db.notebookLabel);

  // Manual Entry Modal / Inline form toggle
  const [showAddForm, setShowAddForm] = useState(false);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteCategory, setNoteCategory] = useState<KnowledgeNote['category']>('Clinical Procedures');
  const [noteSummary, setNoteSummary] = useState('');
  const [noteBullets, setNoteBullets] = useState('');

  const [fcFront, setFcFront] = useState('');
  const [fcBack, setFcBack] = useState('');
  const [fcCategory, setFcCategory] = useState<Flashcard['category']>('Nursing Procedures');
  const [fcTip, setFcTip] = useState('');

  const [drugName, setDrugName] = useState('');
  const [drugClass, setDrugClass] = useState('');
  const [drugMoa, setDrugMoa] = useState('');
  const [drugIndications, setDrugIndications] = useState('');
  const [drugNursing, setDrugNursing] = useState('');
  const [drugHighAlert, setDrugHighAlert] = useState(false);

  const [ruleLabel, setRuleLabel] = useState('');
  const [ruleValue, setRuleValue] = useState('');
  const [ruleNote, setRuleNote] = useState('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const filteredNotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return db.notes;
    return db.notes.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        n.summary.toLowerCase().includes(q) ||
        n.category.toLowerCase().includes(q) ||
        n.keyPoints.some((p) => p.toLowerCase().includes(q))
    );
  }, [db.notes, search]);

  const filteredCards = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return db.customFlashcards;
    return db.customFlashcards.filter(
      (c) =>
        c.front.toLowerCase().includes(q) ||
        c.back.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q)
    );
  }, [db.customFlashcards, search]);

  const filteredDrugs = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return db.customDrugs;
    return db.customDrugs.filter(
      (d) =>
        d.genericName.toLowerCase().includes(q) ||
        d.drugClass.toLowerCase().includes(q) ||
        d.mechanismOfAction.toLowerCase().includes(q)
    );
  }, [db.customDrugs, search]);

  const filteredRules = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return db.customCheatsheetRows;
    return db.customCheatsheetRows.filter(
      (r) =>
        r.label.toLowerCase().includes(q) ||
        r.value.toLowerCase().includes(q) ||
        r.note.toLowerCase().includes(q)
    );
  }, [db.customCheatsheetRows, search]);

  const handleSmartImport = () => {
    if (!pasteText.trim()) return;
    const res = importNotebookText(pasteText, importTarget, `NotebookLM (${db.notebookLabel})`);
    const parts: string[] = [];
    if (res.notesAdded) parts.push(`${res.notesAdded} study note${res.notesAdded > 1 ? 's' : ''}`);
    if (res.cardsAdded) parts.push(`${res.cardsAdded} flashcard${res.cardsAdded > 1 ? 's' : ''}`);
    if (res.rulesAdded) parts.push(`${res.rulesAdded} cheatsheet rule${res.rulesAdded > 1 ? 's' : ''}`);
    setStatusMessage(
      parts.length > 0
        ? `Saved ${parts.join(', ')} into your local clinical database and synced across views.`
        : 'Could not extract entries from the pasted text.'
    );
    setPasteText('');
    if (res.cardsAdded > 0) setActiveSection('flashcards');
    else if (res.rulesAdded > 0) setActiveSection('cheatsheet');
    else if (res.notesAdded > 0) setActiveSection('notes');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      if (file.name.toLowerCase().endsWith('.json')) {
        const res = importDatabaseJson(content);
        setStatusMessage(res.message);
      } else {
        const res = importNotebookText(content, 'auto', `Uploaded file: ${file.name}`);
        setStatusMessage(
          `Imported from ${file.name}: ${res.notesAdded} notes, ${res.cardsAdded} flashcards, ${res.rulesAdded} reference rules.`
        );
      }
      e.target.value = '';
    };
    reader.readAsText(file);
  };

  const handleExportJson = () => {
    const dataStr = exportDatabaseJson();
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nursing-studio-notebook-db-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMessage('Exported your complete Notebook Clinical Database as a JSON backup file.');
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeSection === 'notes' && noteTitle.trim()) {
      addNote({
        title: noteTitle.trim(),
        category: noteCategory,
        summary: noteSummary.trim() || noteTitle.trim(),
        keyPoints: noteBullets
          .split(/\r?\n/)
          .map((l) => l.replace(/^[-*•]\s*/, '').trim())
          .filter(Boolean),
        sourceLabel: `NotebookLM · ${db.notebookLabel}`,
      });
      setNoteTitle('');
      setNoteSummary('');
      setNoteBullets('');
      setShowAddForm(false);
      setStatusMessage('Added new study note to your Notebook Database.');
    } else if (activeSection === 'flashcards' && fcFront.trim() && fcBack.trim()) {
      addFlashcard({
        category: fcCategory,
        front: fcFront.trim(),
        back: fcBack.trim(),
        clinicalTip: fcTip.trim() || 'Added via Notebook DB',
      });
      setFcFront('');
      setFcBack('');
      setFcTip('');
      setShowAddForm(false);
      setStatusMessage('Added flashcard — it is now live inside the Flashcards deck.');
    } else if (activeSection === 'drugs' && drugName.trim() && drugMoa.trim()) {
      addDrug({
        genericName: drugName.trim(),
        drugClass: drugClass.trim() || 'Custom Notebook Reference',
        highAlert: drugHighAlert,
        mechanismOfAction: drugMoa.trim(),
        commonIndications: drugIndications
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        contraindications: ['Verify patient allergies and renal/hepatic function per local formulary.'],
        adverseEffects: ['Monitor vital signs and patient response after administration.'],
        nursingConsiderations: drugNursing
          .split(/\r?\n/)
          .map((s) => s.trim())
          .filter(Boolean),
        safetyAlerts: drugHighAlert
          ? ['Marked High-Alert in Notebook DB — perform independent RN double-check.']
          : [],
        referenceSource: `NotebookLM Source (${db.notebookLabel})`,
      });
      setDrugName('');
      setDrugClass('');
      setDrugMoa('');
      setDrugIndications('');
      setDrugNursing('');
      setDrugHighAlert(false);
      setShowAddForm(false);
      setStatusMessage('Added custom drug monograph — it is now live in Drug Reference with receptor animation.');
    } else if (activeSection === 'cheatsheet' && ruleLabel.trim() && ruleValue.trim()) {
      addCheatsheetRow({
        category: 'Notebook Clinical Rules',
        label: ruleLabel.trim(),
        value: ruleValue.trim(),
        note: ruleNote.trim() || 'From connected NotebookLM reference',
      });
      setRuleLabel('');
      setRuleValue('');
      setRuleNote('');
      setShowAddForm(false);
      setStatusMessage('Added quick rule — it now appears in Cheatsheets as well.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-teal-700 dark:text-teal-400">
            Clinical Data Hub · Synced With Flashcards, Drugs &amp; Cheatsheets
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 mt-1">
            Notebook Knowledge Database
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-2xl">
            Store your study notes, clinical rules, custom flashcards, and medication monographs in
            one searchable database that automatically feeds the rest of Nursing Studio.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,.md,.json,.csv"
            onChange={handleFileUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5" /> Import File
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" /> Export DB JSON
          </button>
        </div>
      </div>

      {/* Connected NotebookLM Reference Card */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {db.notebookLabel}
              </h2>
            </div>
            <p className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate">
              {db.notebookUrl}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
              Google NotebookLM links are private to your Google account and cannot be read
              automatically by external apps. Open your notebook below, copy any study guide, Q&amp;A,
              or summary, and paste it into the Quick Import box to store it right here.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href={db.notebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-teal-700 hover:bg-teal-800 text-white whitespace-nowrap"
            >
              Open NotebookLM <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={() => {
                setUrlDraft(db.notebookUrl);
                setLabelDraft(db.notebookLabel);
                setEditingLink((v) => !v);
              }}
              className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              {editingLink ? 'Cancel' : 'Edit Link'}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {editingLink && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 md:grid-cols-12 gap-3"
            >
              <input
                type="text"
                value={labelDraft}
                onChange={(e) => setLabelDraft(e.target.value)}
                placeholder="Notebook label"
                className="md:col-span-4 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
              />
              <input
                type="url"
                value={urlDraft}
                onChange={(e) => setUrlDraft(e.target.value)}
                placeholder="https://notebook.google.com/notebook/..."
                className="md:col-span-6 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-mono text-slate-900 dark:text-slate-100"
              />
              <button
                type="button"
                onClick={() => {
                  updateNotebookSource(urlDraft, labelDraft);
                  setEditingLink(false);
                  setStatusMessage('Updated your connected NotebookLM reference link.');
                }}
                className="md:col-span-2 px-3 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold"
              >
                Save Link
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Quick Paste Importer */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="notebook-quick-paste"
              className="text-xs font-bold text-slate-800 dark:text-slate-200"
            >
              Paste Notes, Q&amp;A, or Bullet Lists from NotebookLM
            </label>
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              {(
                [
                  ['auto', 'Auto-Detect'],
                  ['notes', 'Save as Notes'],
                  ['flashcards', 'Make Flashcards'],
                  ['cheatsheet', 'Add to Cheatsheet'],
                ] as [SmartImportTarget, string][]
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setImportTarget(id)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                    importTarget === id
                      ? 'bg-teal-700 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <textarea
            id="notebook-quick-paste"
            rows={4}
            value={pasteText}
            onChange={(e) => setPasteText(e.target.value)}
            placeholder={`Paste copied text from your NotebookLM here...\nExample Q&A for Flashcards:\nQ: What is the normal adult potassium range?\nA: 3.5 to 5.0 mEq/L.\n\nOr paste bullet points / study summaries to build searchable notes.`}
            className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-teal-600"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              Stored locally in browser DB · Last updated {new Date(db.lastUpdatedAt).toLocaleTimeString()}
            </span>
            <button
              type="button"
              disabled={!pasteText.trim()}
              onClick={handleSmartImport}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 disabled:opacity-40 text-white text-xs font-semibold whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" /> Save Into Clinical Database
            </button>
          </div>
        </div>

        <AnimatePresence>
          {statusMessage && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="p-3 rounded-lg border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 flex items-center justify-between gap-2 text-xs text-emerald-900 dark:text-emerald-200"
            >
              <span className="flex items-center gap-2 font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                {statusMessage}
              </span>
              <button
                type="button"
                onClick={() => setStatusMessage(null)}
                className="text-emerald-700 dark:text-emerald-300 underline text-xs"
              >
                Dismiss
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Database Collections Switcher + Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          {(
            [
              ['notes', 'Study Notes', db.notes.length, BookMarked],
              ['flashcards', 'Custom Flashcards', db.customFlashcards.length, Layers],
              ['drugs', 'Custom Drugs', db.customDrugs.length, Pill],
              ['cheatsheet', 'Quick Rules', db.customCheatsheetRows.length, FileSpreadsheet],
            ] as [DbSectionTab, string, number, React.ComponentType<{ className?: string }>][]
          ).map(([id, label, count, Icon]) => {
            const active = activeSection === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setActiveSection(id);
                  setShowAddForm(false);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-white dark:bg-slate-800 text-teal-800 dark:text-teal-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
                <span className="font-mono text-[11px] opacity-75 tabular-nums">({count})</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search your database..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-teal-600"
            />
          </div>

          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Entry
          </button>

          <button
            type="button"
            onClick={() => {
              resetDatabase();
              setStatusMessage('Restored starter clinical records in the Notebook Database.');
            }}
            title="Restore starter database records"
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Add Single Entry Form */}
      <AnimatePresence>
        {showAddForm && (
          <motion.form
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            onSubmit={handleManualSubmit}
            className="rounded-xl border border-teal-300 dark:border-teal-800 bg-white dark:bg-slate-900 p-5 space-y-3"
          >
            <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {activeSection === 'notes'
                ? 'Add Clinical Study Note'
                : activeSection === 'flashcards'
                ? 'Add Custom Flashcard (Syncs to Flashcards Tab)'
                : activeSection === 'drugs'
                ? 'Add Custom Drug Monograph (Syncs to Drug Reference)'
                : 'Add Quick Reference Rule (Syncs to Cheatsheets Tab)'}
            </p>

            {activeSection === 'notes' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input
                  required
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder="Note title (e.g. Sepsis-3 Hour-1 Bundle)"
                  className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
                />
                <select
                  value={noteCategory}
                  onChange={(e) => setNoteCategory(e.target.value as KnowledgeNote['category'])}
                  className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
                >
                  <option value="Anatomy & Physiology">Anatomy &amp; Physiology</option>
                  <option value="Pharmacology">Pharmacology</option>
                  <option value="Medical-Surgical">Medical-Surgical</option>
                  <option value="Clinical Procedures">Clinical Procedures</option>
                  <option value="Maternal & Pediatric">Maternal &amp; Pediatric</option>
                  <option value="Exam Pearls">Exam Pearls</option>
                </select>
                <input
                  value={noteSummary}
                  onChange={(e) => setNoteSummary(e.target.value)}
                  placeholder="Short plain-language summary"
                  className="md:col-span-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
                />
                <textarea
                  rows={3}
                  value={noteBullets}
                  onChange={(e) => setNoteBullets(e.target.value)}
                  placeholder="Key clinical points (one per line)"
                  className="md:col-span-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
                />
              </div>
            )}

            {activeSection === 'flashcards' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input
                  required
                  value={fcFront}
                  onChange={(e) => setFcFront(e.target.value)}
                  placeholder="Question / Term (Front)"
                  className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
                />
                <select
                  value={fcCategory}
                  onChange={(e) => setFcCategory(e.target.value as Flashcard['category'])}
                  className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
                >
                  <option value="Medical Terminology">Medical Terminology</option>
                  <option value="Anatomy">Anatomy</option>
                  <option value="Pharmacology">Pharmacology</option>
                  <option value="Nursing Procedures">Nursing Procedures</option>
                  <option value="Disease Conditions">Disease Conditions</option>
                  <option value="Clinical Abbreviations">Clinical Abbreviations</option>
                </select>
                <textarea
                  required
                  rows={2}
                  value={fcBack}
                  onChange={(e) => setFcBack(e.target.value)}
                  placeholder="Answer / Explanation (Back)"
                  className="md:col-span-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
                />
                <input
                  value={fcTip}
                  onChange={(e) => setFcTip(e.target.value)}
                  placeholder="Bedside clinical tip (optional)"
                  className="md:col-span-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
                />
              </div>
            )}

            {activeSection === 'drugs' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input
                  required
                  value={drugName}
                  onChange={(e) => setDrugName(e.target.value)}
                  placeholder="Generic drug name (e.g. Digoxin)"
                  className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
                />
                <input
                  value={drugClass}
                  onChange={(e) => setDrugClass(e.target.value)}
                  placeholder="Drug class (e.g. Cardiac Glycoside)"
                  className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
                />
                <textarea
                  required
                  rows={2}
                  value={drugMoa}
                  onChange={(e) => setDrugMoa(e.target.value)}
                  placeholder="How it works (Mechanism of Action)"
                  className="md:col-span-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
                />
                <input
                  value={drugIndications}
                  onChange={(e) => setDrugIndications(e.target.value)}
                  placeholder="Indications (comma separated)"
                  className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
                />
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-rose-700 dark:text-rose-400 px-2">
                  <input
                    type="checkbox"
                    checked={drugHighAlert}
                    onChange={(e) => setDrugHighAlert(e.target.checked)}
                    className="rounded border-slate-300"
                  />
                  ISMP High-Alert Medication
                </label>
                <textarea
                  rows={2}
                  value={drugNursing}
                  onChange={(e) => setDrugNursing(e.target.value)}
                  placeholder="Nursing checks (one per line, e.g. Check apical pulse for 60 sec)"
                  className="md:col-span-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
                />
              </div>
            )}

            {activeSection === 'cheatsheet' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input
                  required
                  value={ruleLabel}
                  onChange={(e) => setRuleLabel(e.target.value)}
                  placeholder="Parameter (e.g. Serum Lactate)"
                  className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
                />
                <input
                  required
                  value={ruleValue}
                  onChange={(e) => setRuleValue(e.target.value)}
                  placeholder="Normal / Formula (e.g. < 2.0 mmol/L)"
                  className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm font-mono"
                />
                <input
                  value={ruleNote}
                  onChange={(e) => setRuleNote(e.target.value)}
                  placeholder="Bedside clinical meaning"
                  className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
                />
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold"
              >
                Save Record
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Active Database Collection Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeSection}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.18 }}
          className="space-y-4"
        >
          {activeSection === 'notes' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredNotes.length === 0 ? (
                <div className="md:col-span-2 p-8 text-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-500">
                  No notes found. Paste text from NotebookLM above or click Add Entry.
                </div>
              ) : (
                filteredNotes.map((note) => (
                  <article
                    key={note.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-mono text-teal-700 dark:text-teal-400">
                          {note.category} · {note.sourceLabel}
                        </p>
                        <button
                          type="button"
                          onClick={() => deleteNote(note.id)}
                          aria-label={`Delete ${note.title}`}
                          className="text-slate-400 hover:text-rose-600 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
                        {note.title}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {note.summary}
                      </p>
                      {note.keyPoints.length > 0 && (
                        <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300 list-disc pl-4 pt-1">
                          {note.keyPoints.map((pt, i) => (
                            <li key={i} className="leading-relaxed">
                              {pt}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </article>
                ))
              )}
            </div>
          )}

          {activeSection === 'flashcards' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredCards.length === 0 ? (
                <div className="md:col-span-2 p-8 text-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-500">
                  No custom flashcards yet. Paste Q&amp;A lines above or add a card — they automatically appear in the Flashcards study deck.
                </div>
              ) : (
                filteredCards.map((card) => (
                  <article
                    key={card.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono text-teal-700 dark:text-teal-400">
                        {card.category} · Synced to Flashcards
                      </span>
                      <button
                        type="button"
                        onClick={() => deleteFlashcard(card.id)}
                        aria-label="Delete flashcard"
                        className="text-slate-400 hover:text-rose-600 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-sm font-bold text-slate-900 dark:text-slate-50">
                      {card.front}
                    </p>
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      {card.back}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Tip: {card.clinicalTip}
                    </p>
                  </article>
                ))
              )}
            </div>
          )}

          {activeSection === 'drugs' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredDrugs.length === 0 ? (
                <div className="md:col-span-2 p-8 text-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-500">
                  No custom drug monographs yet. Click Add Entry to save medicines from your NotebookLM — they automatically appear in Drug Reference with receptor animations.
                </div>
              ) : (
                filteredDrugs.map((drug) => (
                  <article
                    key={drug.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono text-teal-700 dark:text-teal-400">
                        {drug.drugClass} {drug.highAlert ? '· HIGH-ALERT' : ''}
                      </span>
                      <button
                        type="button"
                        onClick={() => deleteDrug(drug.id)}
                        aria-label={`Delete ${drug.genericName}`}
                        className="text-slate-400 hover:text-rose-600 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
                      {drug.genericName}
                    </h3>
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      {drug.mechanismOfAction}
                    </p>
                  </article>
                ))
              )}
            </div>
          )}

          {activeSection === 'cheatsheet' && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
              {filteredRules.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-500">
                  No custom cheatsheet rules yet. Add clinical formulas or lab ranges to sync them into Cheatsheets.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400">
                      <tr>
                        <th className="py-2.5 px-4 font-semibold">Parameter</th>
                        <th className="py-2.5 px-4 font-semibold">Value / Formula</th>
                        <th className="py-2.5 px-4 font-semibold">Clinical Note</th>
                        <th className="py-2.5 px-4 text-right font-semibold">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {filteredRules.map((row) => (
                        <tr key={row.id} className="text-slate-700 dark:text-slate-300">
                          <td className="py-2.5 px-4 font-semibold text-slate-900 dark:text-slate-100">
                            {row.label}
                          </td>
                          <td className="py-2.5 px-4 font-mono text-teal-700 dark:text-teal-300 tabular-nums">
                            {row.value}
                          </td>
                          <td className="py-2.5 px-4 text-xs text-slate-600 dark:text-slate-400">
                            {row.note}
                          </td>
                          <td className="py-2.5 px-4 text-right">
                            <button
                              type="button"
                              onClick={() => deleteCheatsheetRow(row.id)}
                              aria-label={`Delete ${row.label}`}
                              className="text-slate-400 hover:text-rose-600 p-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
