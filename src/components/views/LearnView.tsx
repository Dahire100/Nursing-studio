import React, { useState } from 'react';
import { NursingTabId } from '../../types/education';
import { RealisticBodyPhysiologySim } from '../animations/RealisticBodyPhysiologySim';
import { DrugActionPharmacologySim } from '../animations/DrugActionPharmacologySim';
import { InteractiveAnatomyBiomechanics } from '../animations/InteractiveAnatomyBiomechanics';
import { IvDripRateVisualizer } from '../procedures';

interface LearnViewProps {
  onOpenLesson: (lessonId: string) => void;
  onSelectTab: (tab: NursingTabId) => void;
}

type HeroSimId =
  | 'tissue-dissection'
  | 'heart-coronary'
  | 'lungs-bronchodilation'
  | 'drug-receptor'
  | 'iv-drip';

const HERO_DEMOS: { id: HeroSimId; label: string }[] = [
  { id: 'tissue-dissection', label: 'Joint & Tissue Dissection' },
  { id: 'heart-coronary', label: 'Heart & Coronary' },
  { id: 'lungs-bronchodilation', label: 'Lungs & Airway' },
  { id: 'drug-receptor', label: 'Drug Receptor Action' },
  { id: 'iv-drip', label: 'IV Drip Rate' },
];

export const LearnView: React.FC<LearnViewProps> = () => {
  const [heroDemoKind, setHeroDemoKind] = useState<HeroSimId>('tissue-dissection');

  return (
    <div className="space-y-4">
      {/* Clean Dashboard: Animations, Steps, Right-Side Info, How It Works & Next Step */}
      <section className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              Interactive Anatomy &amp; Clinical Animations
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Select a body animation below. Follow the steps at the bottom and read how it works on the right.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {HERO_DEMOS.map((demo) => (
              <button
                key={demo.id}
                type="button"
                onClick={() => setHeroDemoKind(demo.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  heroDemoKind === demo.id
                    ? 'bg-teal-700 border-teal-700 text-white'
                    : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-teal-500'
                }`}
              >
                {demo.label}
              </button>
            ))}
          </div>
        </div>

        {heroDemoKind === 'tissue-dissection' && (
          <InteractiveAnatomyBiomechanics initialSpecimen="elbow-biceps" />
        )}
        {heroDemoKind === 'heart-coronary' && (
          <RealisticBodyPhysiologySim
            key="hero-cardiac"
            initialFocus="cardiac"
            title="Beating Heart & LAD Coronary Perfusion"
          />
        )}
        {heroDemoKind === 'lungs-bronchodilation' && (
          <RealisticBodyPhysiologySim
            key="hero-respiratory"
            initialFocus="respiratory"
            title="Bronchial Tree & Alveolar Gas Exchange"
          />
        )}
        {heroDemoKind === 'drug-receptor' && (
          <DrugActionPharmacologySim initialDrug="insulin" />
        )}
        {heroDemoKind === 'iv-drip' && <IvDripRateVisualizer />}
      </section>
    </div>
  );
};
