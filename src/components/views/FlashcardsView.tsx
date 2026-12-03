import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Search,
  Shuffle,
} from 'lucide-react';
import { FLASHCARDS } from '../../data/revisionTools';
import { Flashcard } from '../../types/education';
import { useProgress } from '../../context/ProgressContext';
import { useKnowledgeBase } from '../../context/KnowledgeBaseContext';

const CATEGORIES: Array<'ALL' | Flashcard['category']> = [
  'ALL',
  'Medical Terminology',
  'Anatomy',
  'Pharmacology',
  'Nursing Procedures',
  'Disease Conditions',
  'Clinical Abbreviations',
];

export const FlashcardsView: React.FC = () => {
  const { progress, setFlashcardStatus } = useProgress();
  const { db } = useKnowledgeBase();

  const allCards = useMemo(
    () => [...db.customFlashcards, ...FLASHCARDS],
    [db.customFlashcards]
  );

  const [category, setCategory] = useState<'ALL' | Flashcard['category']>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'review' | 'mastered'>('ALL');
  const [search, setSearch] = useState('');
  const [orderSeed, setOrderSeed] = useState(0);
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [flipped, setFlipped] = useState(false);

  const deck = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = allCards.filter((card) => {
      if (category !== 'ALL' && card.category !== category) return false;
      const st = progress.flashcardStatus[card.id];
      if (statusFilter === 'mastered' && st !== 'mastered') return false;
      if (statusFilter === 'review' && st === 'mastered') return false;
      if (!q) return true;
      return (
        card.front.toLowerCase().includes(q) ||
        card.back.toLowerCase().includes(q) ||
        card.clinicalTip.toLowerCase().includes(q)
      );
    });
    if (orderSeed === 0) return list;
    return [...list].sort(() => Math.random() - 0.5);
  }, [allCards, category, statusFilter, search, orderSeed, progress.flashcardStatus]);

  useEffect(() => {
    setIndex(0);
    setFlipped(false);
  }, [category, statusFilter, search, orderSeed]);

  const safeIndex = deck.length > 0 ? Math.min(index, deck.length - 1) : 0;
  const currentCard = deck[safeIndex] || null;

  const goNext = () => {
    if (deck.length === 0) return;
    setDirection(1);
    setFlipped(false);
    setIndex((i) => (i + 1) % deck.length);
  };

  const goPrev = () => {
    if (deck.length === 0) return;
    setDirection(-1);
    setFlipped(false);
    setIndex((i) => (i - 1 + deck.length) % deck.length);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA'
      ) {
        return;
      }
      if (e.code === 'Space' && deck.length > 0) {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key === 'ArrowRight' && deck.length > 0) {
        setDirection(1);
        setFlipped(false);
        setIndex((i) => (i + 1) % deck.length);
      } else if (e.key === 'ArrowLeft' && deck.length > 0) {
        setDirection(-1);
        setFlipped(false);
        setIndex((i) => (i - 1 + deck.length) % deck.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [deck.length]);

  const masteredCount = useMemo(
    () =>
      allCards.filter((c) => progress.flashcardStatus[c.id] === 'mastered').length,
    [allCards, progress.flashcardStatus]
  );

  const masteryPct = allCards.length > 0 ? Math.round((masteredCount / allCards.length) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-teal-700 dark:text-teal-400">
            Active Recall Revision · {db.customFlashcards.length} Notebook DB Cards Synced
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 mt-1">
            Nursing Flashcards ({allCards.length} Cards)
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Click the card or press Space for a 3D flip. Use Left/Right arrow keys to move through the deck.
          </p>
        </div>
        <div className="w-full sm:w-52 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-mono text-slate-600 dark:text-slate-300 tabular-nums">
            <span>Mastered</span>
            <span>
              {masteredCount} / {allCards.length} ({masteryPct}%)
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <motion.div
              className="h-full bg-emerald-600 dark:bg-emerald-500"
              initial={{ width: 0 }}
              animate={{ width: `${masteryPct}%` }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
                category === cat
                  ? 'bg-teal-700 border-teal-700 text-white'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-teal-500'
              }`}
            >
              {cat === 'ALL' ? 'All Categories' : cat}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search flashcards..."
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-teal-600"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'ALL' | 'review' | 'mastered')}
            aria-label="Filter by mastery status"
            className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200"
          >
            <option value="ALL">All Statuses</option>
            <option value="review">Needs Review</option>
            <option value="mastered">Mastered Only</option>
          </select>

          <button
            type="button"
            onClick={() => setOrderSeed((s) => s + 1)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <Shuffle className="w-3.5 h-3.5" /> Shuffle Deck
          </button>
        </div>
      </div>

      {/* Interactive 3D Flip Card Stage */}
      {!currentCard ? (
        <div className="p-10 text-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-500">
          No flashcards match your current filter.
        </div>
      ) : (
        <div className="max-w-3xl mx-auto space-y-4">
          <div className="flex items-center justify-between text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
            <span>
              Card {safeIndex + 1} / {deck.length} · {currentCard.category}
              {currentCard.id.startsWith('kb-fc-') ? ' · Notebook DB' : ''}
            </span>
            <span>
              Status:{' '}
              {progress.flashcardStatus[currentCard.id] === 'mastered'
                ? 'Mastered'
                : progress.flashcardStatus[currentCard.id] === 'review'
                ? 'Marked for Review'
                : 'Unreviewed'}
            </span>
          </div>

          <div className="relative" style={{ perspective: '1200px' }}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={currentCard.id}
                initial={{ opacity: 0, x: direction * 32, scale: 0.98 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: direction * -32, scale: 0.98 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              >
                <motion.button
                  type="button"
                  onClick={() => setFlipped((f) => !f)}
                  animate={{ rotateY: flipped ? 180 : 0 }}
                  transition={{ type: 'spring', stiffness: 240, damping: 24 }}
                  style={{ transformStyle: 'preserve-3d' }}
                  className="relative w-full min-h-[280px] text-left rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 cursor-pointer"
                >
                  {/* Front Face */}
                  <div
                    style={{ backfaceVisibility: 'hidden' }}
                    className="absolute inset-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-7 sm:p-8 flex flex-col justify-between hover:border-teal-500 transition-colors"
                  >
                    <div className="flex items-center justify-between text-xs font-semibold text-teal-700 dark:text-teal-400">
                      <span>Prompt / Clinical Question</span>
                      <span className="text-slate-400 font-normal">Click or press Space to flip</span>
                    </div>

                    <p className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-50 leading-snug py-4">
                      {currentCard.front}
                    </p>

                    <div className="flex items-center justify-between text-xs text-slate-400 dark:text-slate-500">
                      <span>{currentCard.category}</span>
                      <span>Front</span>
                    </div>
                  </div>

                  {/* Back Face */}
                  <div
                    style={{
                      backfaceVisibility: 'hidden',
                      transform: 'rotateY(180deg)',
                    }}
                    className="absolute inset-0 rounded-2xl border border-teal-500/70 dark:border-teal-600 bg-slate-50 dark:bg-slate-900 p-7 sm:p-8 flex flex-col justify-between overflow-y-auto"
                  >
                    <div className="flex items-center justify-between text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      <span>Clinical Answer &amp; Bedside Pearl</span>
                      <span className="text-slate-400 font-normal">Click to flip back</span>
                    </div>

                    <div className="space-y-4 py-3">
                      <p className="text-base sm:text-lg font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
                        {currentCard.back}
                      </p>
                      <p className="text-xs text-teal-900 dark:text-teal-200 bg-teal-50 dark:bg-teal-950/60 p-3 rounded-lg border border-teal-200 dark:border-teal-800">
                        <span className="font-semibold">Bedside Tip: </span>
                        {currentCard.clinicalTip}
                      </p>
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-400 dark:text-slate-500">
                      <span>{currentCard.category}</span>
                      <span>Answer</span>
                    </div>
                  </div>
                </motion.button>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <motion.button
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={goPrev}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-teal-500"
              >
                <ChevronLeft className="w-4 h-4" /> Prev
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={goNext}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-teal-500"
              >
                Next <ChevronRight className="w-4 h-4" />
              </motion.button>
            </div>

            <div className="flex items-center gap-2">
              <motion.button
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={() => {
                  setFlashcardStatus(currentCard.id, 'review');
                  goNext();
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-xs font-semibold text-amber-900 dark:text-amber-200"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Needs Review
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={() => {
                  setFlashcardStatus(currentCard.id, 'mastered');
                  goNext();
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-xs font-semibold text-white"
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Mark Mastered
              </motion.button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
