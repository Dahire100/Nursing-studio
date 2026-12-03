import { LessonSeed } from '../../types/education';

export type CompactLesson = [
  title: string,
  focus: string,
  mechanism: string,
  analogy: string,
  safety: string,
  question: string,
  options: [string, string, string, string],
  answer: number,
  rationale: string
];

export function expandModuleLessons(
  prefix: string,
  items: [CompactLesson, CompactLesson, CompactLesson, CompactLesson, CompactLesson]
): [LessonSeed, LessonSeed, LessonSeed, LessonSeed, LessonSeed] {
  return items.map(
    ([title, focus, mechanism, analogy, safety, checkQuestion, checkOptions, checkAnswer, checkRationale], idx) => ({
      id: `${prefix}-l${idx + 1}`,
      title,
      focus,
      clinicalConcept: `${title} focuses on ${focus}. In modern evidence-based nursing practice, mastering this concept enables clinicians to interpret clinical cues accurately, collaborate across the care team, and intervene before reversible changes escalate.`,
      mechanism,
      analogy,
      application: `At the bedside and in outpatient care, nurses apply ${title.toLowerCase()} by pairing objective assessments with institutional clinical protocols, patient teaching, and timely interprofessional escalation.`,
      responsibilities: [
        `Perform baseline and focused reassessment relevant to ${title.toLowerCase()} using validated clinical criteria.`,
        `Communicate abnormal trends promptly using structured SBAR handover communication.`,
        `Educate the patient and family in plain language on warning signs, safe self-care, and follow-up plans.`,
        `Document objective findings, interventions, and patient response chronologically in the clinical record.`,
      ],
      safetyRule: safety,
      caseVignette: `Supervised Clinical Vignette: A patient presents with findings directly linked to ${title.toLowerCase()} (${focus.toLowerCase()}). The nursing learner verifies two patient identifiers, reviews relevant vital signs and orders, enforces the key safeguard—"${safety}"—and collaborates with the supervising clinician before executing care.`,
      checkQuestion,
      checkOptions,
      checkAnswer,
      checkRationale,
    })
  ) as [LessonSeed, LessonSeed, LessonSeed, LessonSeed, LessonSeed];
}
