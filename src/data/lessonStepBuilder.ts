import {
  Course,
  DiagramKind,
  Lesson,
  LessonSeed,
  LessonStep,
  Module,
  ModuleSeed,
  QualificationId,
} from '../types/education';

export interface CourseSeed {
  id: string;
  code: string;
  title: string;
  shortTitle: string;
  category: string;
  level: Course['level'];
  qualifications: Exclude<QualificationId, 'ALL'>[];
  qualificationNote: string;
  description: string;
  estimatedHours: number;
  diagramKind: DiagramKind;
  referenceSources: string[];
  modules: [ModuleSeed, ModuleSeed, ModuleSeed, ModuleSeed, ModuleSeed];
}

export function buildLessonSteps(
  courseTitle: string,
  moduleTitle: string,
  seed: LessonSeed,
  diagramKind: DiagramKind
): LessonStep[] {
  return [
    {
      stepNumber: 1,
      type: 'introduction',
      title: 'Introduction',
      content: `Welcome to "${seed.title}" in the ${moduleTitle} module of ${courseTitle}. In this guided clinical lesson, you will examine ${seed.focus.toLowerCase()} and see how nurses translate foundational theory into safe bedside decisions.`,
      bulletPoints: [
        `Course Context: ${courseTitle}`,
        `Module Focus: ${moduleTitle}`,
        `Core Clinical Theme: ${seed.focus}`,
      ],
    },
    {
      stepNumber: 2,
      type: 'objectives',
      title: 'Learning Objectives',
      content:
        'By the end of this 12-step guided lesson, you should be able to demonstrate clear conceptual and clinical mastery of the following outcomes:',
      bulletPoints: [
        `Define the clinical scope and scientific principles of ${seed.title.toLowerCase()}.`,
        `Explain the underlying physiological, procedural, or healthcare mechanism behind ${seed.focus.toLowerCase()}.`,
        `Apply structured nursing responsibilities and evidence-based safety checks during patient care.`,
        `Analyze a clinical patient vignette and prioritize the safest first nursing action.`,
      ],
    },
    {
      stepNumber: 3,
      type: 'what-is-it',
      title: 'What Is It?',
      content: seed.clinicalConcept,
    },
    {
      stepNumber: 4,
      type: 'why-important',
      title: 'Why Is It Important in Nursing?',
      content: `Nurses spend the greatest continuous time at the patient's bedside and in community clinics. Mastering ${seed.title.toLowerCase()} enables early detection of clinical deterioration, reduces preventable adverse events, supports interdisciplinary communication, and strengthens patient and family education across care settings.`,
      bulletPoints: [
        'Prevents avoidable morbidity and healthcare-associated harm through early cue recognition.',
        'Builds structured clinical judgment aligned with the nursing process (ADPIE).',
        'Supports clear, objective handovers and accurate clinical documentation.',
      ],
    },
    {
      stepNumber: 5,
      type: 'clinical-analogy',
      title: 'Real-Life Clinical Analogy',
      content: seed.analogy,
    },
    {
      stepNumber: 6,
      type: 'detailed-explanation',
      title: 'Detailed Clinical Explanation',
      content: seed.mechanism,
    },
    {
      stepNumber: 7,
      type: 'diagram',
      title: 'Clinical Visual & Conceptual Framework',
      content: `Study the structured clinical diagram below to link anatomical pathways, procedural sequences, or assessment checkpoints for ${seed.title}. Visual mental models help nurses recall critical steps accurately under time pressure.`,
      diagramKind,
      diagramCaption: `Clinical concept map supporting ${seed.title} (${moduleTitle}).`,
    },
    {
      stepNumber: 8,
      type: 'clinical-application',
      title: 'Clinical Application at the Bedside',
      content: seed.application,
    },
    {
      stepNumber: 9,
      type: 'nursing-responsibilities',
      title: 'Core Nursing Responsibilities',
      content:
        'When applying this topic in supervised clinical training or hospital practice, the nurse follows disciplined, reproducible bedside standards:',
      bulletPoints: seed.responsibilities,
    },
    {
      stepNumber: 10,
      type: 'patient-safety',
      title: 'Patient Safety Considerations',
      content:
        'Patient safety is non-negotiable. Review this high-priority clinical safeguard and verify institutional protocols before performing any intervention under qualified supervision.',
      safetyAlert: seed.safetyRule,
      bulletPoints: [
        'Verify two patient identifiers before every clinical intervention or medication event.',
        'Educational simulations build clinical reasoning and never replace supervised hands-on practice with a licensed preceptor.',
        'Escalate abnormal findings promptly using structured SBAR communication.',
      ],
    },
    {
      stepNumber: 11,
      type: 'case-example',
      title: 'Case Study & Practical Example',
      content: seed.caseVignette,
    },
    {
      stepNumber: 12,
      type: 'recap-check',
      title: 'Lesson Recap & Knowledge Check',
      content: `Key takeaway: ${seed.title} centers on ${seed.focus.toLowerCase()} with strict adherence to patient safety (${seed.safetyRule}). Complete the knowledge check below to mark this lesson complete and record your mastery.`,
      knowledgeCheck: {
        question: seed.checkQuestion,
        options: seed.checkOptions,
        correctIndex: seed.checkAnswer,
        explanation: seed.checkRationale,
      },
    },
  ];
}

export function compileCourse(seed: CourseSeed): Course {
  const modules: Module[] = seed.modules.map((modSeed, mIdx) => {
    const moduleNumber = mIdx + 1;
    const lessons: Lesson[] = modSeed.lessons.map((lesSeed, lIdx) => {
      const lessonNumber = lIdx + 1;
      return {
        id: lesSeed.id,
        courseId: seed.id,
        moduleId: modSeed.id,
        moduleNumber,
        lessonNumber,
        title: lesSeed.title,
        durationMinutes: 14 + ((mIdx + lIdx) % 5) * 3,
        summary: lesSeed.focus,
        diagramKind: seed.diagramKind,
        steps: buildLessonSteps(seed.title, modSeed.title, lesSeed, seed.diagramKind),
      };
    });

    return {
      id: modSeed.id,
      courseId: seed.id,
      moduleNumber,
      title: modSeed.title,
      overview: modSeed.overview,
      lessons,
    };
  });

  return {
    id: seed.id,
    department: 'nursing',
    code: seed.code,
    title: seed.title,
    shortTitle: seed.shortTitle,
    category: seed.category,
    level: seed.level,
    qualifications: seed.qualifications,
    qualificationNote: seed.qualificationNote,
    description: seed.description,
    estimatedHours: seed.estimatedHours,
    diagramKind: seed.diagramKind,
    referenceSources: seed.referenceSources,
    modules,
  };
}
