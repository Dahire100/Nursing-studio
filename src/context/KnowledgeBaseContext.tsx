import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { DrugReference, Flashcard } from '../types/education';

const KB_STORAGE_KEY = 'ns_notebook_knowledge_db_v1';
export const DEFAULT_NOTEBOOK_URL =
  'https://notebook.google.com/notebook/bb9a2a76-ec57-4a20-b66f-67905b7fa154';

export interface KnowledgeNote {
  id: string;
  title: string;
  category:
    | 'Anatomy & Physiology'
    | 'Pharmacology'
    | 'Medical-Surgical'
    | 'Clinical Procedures'
    | 'Maternal & Pediatric'
    | 'Exam Pearls';
  summary: string;
  keyPoints: string[];
  sourceLabel: string;
  createdAt: string;
}

export interface CustomCheatsheetRow {
  id: string;
  category: string;
  label: string;
  value: string;
  note: string;
  createdAt: string;
}

export interface KnowledgeDatabaseState {
  notebookUrl: string;
  notebookLabel: string;
  lastUpdatedAt: string;
  notes: KnowledgeNote[];
  customFlashcards: Flashcard[];
  customDrugs: DrugReference[];
  customCheatsheetRows: CustomCheatsheetRow[];
}

const SEED_DATABASE: KnowledgeDatabaseState = {
  notebookUrl: DEFAULT_NOTEBOOK_URL,
  notebookLabel: 'Connected Nursing Reference Notebook',
  lastUpdatedAt: new Date().toISOString(),
  notes: [
    {
      id: 'kb-note-1',
      title: 'ABCDE Primary Survey & Rapid Bedside Deterioration Cues',
      category: 'Clinical Procedures',
      summary:
        'Systematic 60-second bedside assessment sequence used whenever a patient looks pale, restless, short of breath, or has sudden vital sign shifts.',
      keyPoints: [
        'Airway: Can the patient speak in full sentences? Listen for stridor, gurgling, or hoarseness.',
        'Breathing: Count respiratory rate for 30–60 sec, check SpO2, work of breathing, and bilateral air entry.',
        'Circulation: Palpate radial pulse rate/rhythm, capillary refill (< 2 sec), blood pressure, and skin warmth.',
        'Disability: Check AVPU / Glasgow Coma Scale, pupils (PERRLA), and capillary blood glucose.',
        'Exposure: Inspect IV sites, surgical dressings, drains, and skin rashes while preventing hypothermia.',
      ],
      sourceLabel: 'Notebook Reference · Starter Clinical Record',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'kb-note-2',
      title: 'High-Alert Electrolyte & Acid-Base Nursing Pearls',
      category: 'Medical-Surgical',
      summary:
        'Key serum potassium, sodium, and arterial pH safety thresholds that immediately trigger ECG monitoring and prescriber escalation.',
      keyPoints: [
        'Serum Potassium (3.5–5.0 mEq/L): Hyperkalemia (> 5.5) causes peaked T-waves and fatal ventricular arrhythmias.',
        'Never give IV Potassium Chloride (KCl) as a rapid IV push; always dilute and infuse via smart pump.',
        'Normal ABG pH is 7.35–7.45; PaCO2 35–45 mmHg (respiratory); HCO3 22–26 mEq/L (metabolic).',
        'Loop diuretics (Furosemide) waste K+ — check latest potassium and renal function before dosing.',
      ],
      sourceLabel: 'Notebook Reference · Starter Clinical Record',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'kb-note-3',
      title: 'Safe Medication Rights & Pre-Administration Checks',
      category: 'Pharmacology',
      summary:
        'Core bedside verification loop before every oral, subcutaneous, intramuscular, or intravenous drug administration.',
      keyPoints: [
        'Verify two patient identifiers (Full Name + DOB/MRN) and scan MAR barcode before unwrapping medication.',
        'Check drug-specific vital cues: apical pulse ≥ 60 bpm for Beta-Blockers/Digoxin; BP ≥ 90–100 systolic for antihypertensives.',
        'Confirm allergies, renal/hepatic labs, and independent RN double-check for Insulin, Heparin, and Opioids.',
      ],
      sourceLabel: 'Notebook Reference · Starter Clinical Record',
      createdAt: new Date().toISOString(),
    },
  ],
  customFlashcards: [
    {
      id: 'kb-fc-1',
      category: 'Nursing Procedures',
      front: 'What is the maximum safe IV infusion rate for peripheral Potassium Chloride (KCl)?',
      back: 'Typically ≤ 10 mEq/hour peripherally (never IV push!). Concentrated KCl requires dilution, infusion pump control, and continuous cardiac monitoring if > 10 mEq/hr via central line.',
      clinicalTip: 'Assess IV site every hour for burning or phlebitis; potassium is a severe vesicant.',
    },
    {
      id: 'kb-fc-2',
      category: 'Disease Conditions',
      front: 'Which three signs form Cushing’s Triad in rising intracranial pressure (ICP)?',
      back: '1) Widening pulse pressure (rising systolic BP), 2) Bradycardia, and 3) Irregular respirations (Cheyne-Stokes).',
      clinicalTip: 'Cushing’s Triad is a late emergency sign of brainstem herniation — elevate head of bed 30° and notify neurology immediately.',
    },
  ],
  customDrugs: [],
  customCheatsheetRows: [
    {
      id: 'kb-cs-1',
      category: 'Notebook Clinical Rules',
      label: 'MAP (Mean Arterial Pressure)',
      value: '(SBP + 2 × DBP) ÷ 3 ≥ 65 mmHg',
      note: 'Minimum perfusion threshold to protect kidneys, brain, and coronary arteries in shock.',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'kb-cs-2',
      category: 'Notebook Clinical Rules',
      label: 'Minimum Adult Urine Output',
      value: '≥ 0.5 mL/kg/hr (≈ 30 mL/hr)',
      note: 'Early sensitive bedside indicator of adequate renal perfusion and fluid volume.',
      createdAt: new Date().toISOString(),
    },
  ],
};

function loadInitialDb(): KnowledgeDatabaseState {
  try {
    const raw = localStorage.getItem(KB_STORAGE_KEY);
    if (!raw) return SEED_DATABASE;
    const parsed = JSON.parse(raw) as Partial<KnowledgeDatabaseState>;
    return {
      notebookUrl: parsed.notebookUrl || DEFAULT_NOTEBOOK_URL,
      notebookLabel: parsed.notebookLabel || SEED_DATABASE.notebookLabel,
      lastUpdatedAt: parsed.lastUpdatedAt || new Date().toISOString(),
      notes: Array.isArray(parsed.notes) ? parsed.notes : SEED_DATABASE.notes,
      customFlashcards: Array.isArray(parsed.customFlashcards)
        ? parsed.customFlashcards
        : SEED_DATABASE.customFlashcards,
      customDrugs: Array.isArray(parsed.customDrugs) ? parsed.customDrugs : [],
      customCheatsheetRows: Array.isArray(parsed.customCheatsheetRows)
        ? parsed.customCheatsheetRows
        : SEED_DATABASE.customCheatsheetRows,
    };
  } catch {
    return SEED_DATABASE;
  }
}

export type SmartImportTarget = 'auto' | 'notes' | 'flashcards' | 'cheatsheet';

interface KnowledgeBaseContextValue {
  db: KnowledgeDatabaseState;
  updateNotebookSource: (url: string, label: string) => void;
  addNote: (note: Omit<KnowledgeNote, 'id' | 'createdAt'>) => void;
  deleteNote: (id: string) => void;
  addFlashcard: (card: Omit<Flashcard, 'id'>) => void;
  deleteFlashcard: (id: string) => void;
  addDrug: (drug: Omit<DrugReference, 'id'>) => void;
  deleteDrug: (id: string) => void;
  addCheatsheetRow: (row: Omit<CustomCheatsheetRow, 'id' | 'createdAt'>) => void;
  deleteCheatsheetRow: (id: string) => void;
  importNotebookText: (
    rawText: string,
    target: SmartImportTarget,
    sourceLabel?: string
  ) => { notesAdded: number; cardsAdded: number; rulesAdded: number };
  importDatabaseJson: (rawJson: string) => { ok: boolean; message: string };
  exportDatabaseJson: () => string;
  resetDatabase: () => void;
}

const KnowledgeBaseContext = createContext<KnowledgeBaseContextValue | undefined>(undefined);

export const KnowledgeBaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [db, setDb] = useState<KnowledgeDatabaseState>(loadInitialDb);

  useEffect(() => {
    try {
      localStorage.setItem(KB_STORAGE_KEY, JSON.stringify(db));
    } catch {
      // Ignore storage quota issues safely
    }
  }, [db]);

  const updateNotebookSource = (url: string, label: string) => {
    setDb((prev) => ({
      ...prev,
      notebookUrl: url.trim() || DEFAULT_NOTEBOOK_URL,
      notebookLabel: label.trim() || 'Connected Nursing Reference Notebook',
      lastUpdatedAt: new Date().toISOString(),
    }));
  };

  const addNote = (note: Omit<KnowledgeNote, 'id' | 'createdAt'>) => {
    const newItem: KnowledgeNote = {
      ...note,
      id: `kb-note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
    };
    setDb((prev) => ({
      ...prev,
      lastUpdatedAt: new Date().toISOString(),
      notes: [newItem, ...prev.notes],
    }));
  };

  const deleteNote = (id: string) => {
    setDb((prev) => ({
      ...prev,
      lastUpdatedAt: new Date().toISOString(),
      notes: prev.notes.filter((n) => n.id !== id),
    }));
  };

  const addFlashcard = (card: Omit<Flashcard, 'id'>) => {
    const newCard: Flashcard = {
      ...card,
      id: `kb-fc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    setDb((prev) => ({
      ...prev,
      lastUpdatedAt: new Date().toISOString(),
      customFlashcards: [newCard, ...prev.customFlashcards],
    }));
  };

  const deleteFlashcard = (id: string) => {
    setDb((prev) => ({
      ...prev,
      lastUpdatedAt: new Date().toISOString(),
      customFlashcards: prev.customFlashcards.filter((c) => c.id !== id),
    }));
  };

  const addDrug = (drug: Omit<DrugReference, 'id'>) => {
    const newDrug: DrugReference = {
      ...drug,
      id: `kb-drug-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    setDb((prev) => ({
      ...prev,
      lastUpdatedAt: new Date().toISOString(),
      customDrugs: [newDrug, ...prev.customDrugs],
    }));
  };

  const deleteDrug = (id: string) => {
    setDb((prev) => ({
      ...prev,
      lastUpdatedAt: new Date().toISOString(),
      customDrugs: prev.customDrugs.filter((d) => d.id !== id),
    }));
  };

  const addCheatsheetRow = (row: Omit<CustomCheatsheetRow, 'id' | 'createdAt'>) => {
    const newRow: CustomCheatsheetRow = {
      ...row,
      id: `kb-cs-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
    };
    setDb((prev) => ({
      ...prev,
      lastUpdatedAt: new Date().toISOString(),
      customCheatsheetRows: [newRow, ...prev.customCheatsheetRows],
    }));
  };

  const deleteCheatsheetRow = (id: string) => {
    setDb((prev) => ({
      ...prev,
      lastUpdatedAt: new Date().toISOString(),
      customCheatsheetRows: prev.customCheatsheetRows.filter((r) => r.id !== id),
    }));
  };

  const importNotebookText = (
    rawText: string,
    target: SmartImportTarget,
    sourceLabel = 'Imported from NotebookLM'
  ) => {
    const clean = rawText.trim();
    if (!clean) return { notesAdded: 0, cardsAdded: 0, rulesAdded: 0 };

    const lines = clean
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    const newNotes: KnowledgeNote[] = [];
    const newCards: Flashcard[] = [];
    const newRules: CustomCheatsheetRow[] = [];
    const now = new Date().toISOString();

    const looksLikeQA = lines.some((l) => /^q[:.)\s]/i.test(l) || l.includes('?') && lines.length >= 2);
    const effectiveTarget: Exclude<SmartImportTarget, 'auto'> =
      target !== 'auto'
        ? target
        : looksLikeQA
        ? 'flashcards'
        : lines.every((l) => l.includes(':') && l.length < 160) && lines.length >= 2
        ? 'cheatsheet'
        : 'notes';

    if (effectiveTarget === 'flashcards') {
      // Parse Q:/A:, Term - Definition, or alternating lines
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].replace(/^[-*•\d.)]+\s*/, '');
        if (/^q[:\s]/i.test(line) && i + 1 < lines.length) {
          const front = line.replace(/^q[:\s]+/i, '').trim();
          const back = lines[i + 1].replace(/^[-*•\d.)]+\s*/, '').replace(/^a[:\s]+/i, '').trim();
          if (front && back) {
            newCards.push({
              id: `kb-fc-${Date.now()}-${i}`,
              category: 'Medical Terminology',
              front,
              back,
              clinicalTip: sourceLabel,
            });
            i++;
          }
        } else if (line.includes(' - ') || line.includes(' : ') || line.includes(': ')) {
          const sep = line.includes(' - ') ? ' - ' : line.includes(' : ') ? ' : ' : ': ';
          const idx = line.indexOf(sep);
          const front = line.slice(0, idx).trim();
          const back = line.slice(idx + sep.length).trim();
          if (front && back) {
            newCards.push({
              id: `kb-fc-${Date.now()}-${i}`,
              category: 'Nursing Procedures',
              front,
              back,
              clinicalTip: sourceLabel,
            });
          }
        }
      }
      if (newCards.length === 0 && lines.length >= 1) {
        newCards.push({
          id: `kb-fc-${Date.now()}-0`,
          category: 'Nursing Procedures',
          front: lines[0].slice(0, 140),
          back: lines.slice(1).join(' ') || lines[0],
          clinicalTip: sourceLabel,
        });
      }
    } else if (effectiveTarget === 'cheatsheet') {
      lines.forEach((rawLine, idx) => {
        const line = rawLine.replace(/^[-*•\d.)]+\s*/, '');
        const parts = line.split(/[:|—–-]/).map((p) => p.trim()).filter(Boolean);
        if (parts.length >= 2) {
          newRules.push({
            id: `kb-cs-${Date.now()}-${idx}`,
            category: 'Notebook Clinical Rules',
            label: parts[0],
            value: parts[1],
            note: parts.slice(2).join(' · ') || sourceLabel,
            createdAt: now,
          });
        } else {
          newRules.push({
            id: `kb-cs-${Date.now()}-${idx}`,
            category: 'Notebook Clinical Rules',
            label: `Clinical Pearl ${idx + 1}`,
            value: line.slice(0, 80),
            note: line.length > 80 ? line : sourceLabel,
            createdAt: now,
          });
        }
      });
    } else {
      // Parse Markdown headings / blank-line blocks into structured clinical notes
      const blocks = clean.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
      blocks.forEach((block, bIdx) => {
        const blockLines = block.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
        const firstLine = blockLines[0].replace(/^#+\s*/, '').replace(/^\*\*|\*\*$/g, '');
        const rest = blockLines.slice(1).map((l) => l.replace(/^[-*•]\s*/, '').trim());
        const summary =
          rest.length > 0
            ? rest[0]
            : firstLine.length > 90
            ? firstLine
            : `Imported clinical reference entry from ${sourceLabel}.`;
        const keyPoints =
          rest.length > 1
            ? rest.slice(1)
            : rest.length === 1
            ? [rest[0]]
            : [firstLine];

        newNotes.push({
          id: `kb-note-${Date.now()}-${bIdx}`,
          title: firstLine.length > 95 ? `${firstLine.slice(0, 92)}...` : firstLine,
          category: 'Exam Pearls',
          summary,
          keyPoints,
          sourceLabel,
          createdAt: now,
        });
      });
    }

    setDb((prev) => ({
      ...prev,
      lastUpdatedAt: now,
      notes: [...newNotes, ...prev.notes],
      customFlashcards: [...newCards, ...prev.customFlashcards],
      customCheatsheetRows: [...newRules, ...prev.customCheatsheetRows],
    }));

    return {
      notesAdded: newNotes.length,
      cardsAdded: newCards.length,
      rulesAdded: newRules.length,
    };
  };

  const exportDatabaseJson = () => JSON.stringify(db, null, 2);

  const importDatabaseJson = (rawJson: string): { ok: boolean; message: string } => {
    try {
      const parsed = JSON.parse(rawJson) as Partial<KnowledgeDatabaseState>;
      if (!parsed || typeof parsed !== 'object') {
        return { ok: false, message: 'JSON file is not a valid knowledge database object.' };
      }
      const addedNotes = Array.isArray(parsed.notes) ? parsed.notes : [];
      const addedCards = Array.isArray(parsed.customFlashcards) ? parsed.customFlashcards : [];
      const addedDrugs = Array.isArray(parsed.customDrugs) ? parsed.customDrugs : [];
      const addedRules = Array.isArray(parsed.customCheatsheetRows)
        ? parsed.customCheatsheetRows
        : [];

      setDb((prev) => ({
        notebookUrl: parsed.notebookUrl || prev.notebookUrl,
        notebookLabel: parsed.notebookLabel || prev.notebookLabel,
        lastUpdatedAt: new Date().toISOString(),
        notes: [...addedNotes, ...prev.notes.filter((n) => !addedNotes.some((a) => a.id === n.id))],
        customFlashcards: [
          ...addedCards,
          ...prev.customFlashcards.filter((c) => !addedCards.some((a) => a.id === c.id)),
        ],
        customDrugs: [
          ...addedDrugs,
          ...prev.customDrugs.filter((d) => !addedDrugs.some((a) => a.id === d.id)),
        ],
        customCheatsheetRows: [
          ...addedRules,
          ...prev.customCheatsheetRows.filter((r) => !addedRules.some((a) => a.id === r.id)),
        ],
      }));
      return {
        ok: true,
        message: `Imported ${addedNotes.length} notes, ${addedCards.length} flashcards, ${addedDrugs.length} drugs, and ${addedRules.length} cheatsheet rules.`,
      };
    } catch {
      return { ok: false, message: 'Could not parse JSON. Check the file format and try again.' };
    }
  };

  const resetDatabase = () => {
    setDb({
      ...SEED_DATABASE,
      lastUpdatedAt: new Date().toISOString(),
    });
  };

  const value = useMemo<KnowledgeBaseContextValue>(
    () => ({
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
    }),
    [db]
  );

  return (
    <KnowledgeBaseContext.Provider value={value}>{children}</KnowledgeBaseContext.Provider>
  );
};

export function useKnowledgeBase(): KnowledgeBaseContextValue {
  const ctx = useContext(KnowledgeBaseContext);
  if (!ctx) {
    throw new Error('useKnowledgeBase must be used inside KnowledgeBaseProvider');
  }
  return ctx;
}
