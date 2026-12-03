export type DepartmentId = 'nursing' | 'system-design';

export type NursingTabId =
  | 'learn'
  | 'courses'
  | 'bsc-syllabus'
  | 'practice'
  | 'clinical-labs'
  | 'case-studies'
  | 'exams'
  | 'flashcards'
  | 'cheatsheets'
  | 'drug-reference'
  | 'anatomy-explorer'
  | 'knowledge-base'
  | 'progress'
  | 'certificates'
  | 'profile';

export type QualificationId = 'ALL' | 'ANM' | 'GNM' | 'BSC' | 'PB_BSC' | 'MSC';

export interface QualificationPathway {
  id: Exclude<QualificationId, 'ALL'>;
  name: string;
  fullName: string;
  duration: string;
  entryLevel: string;
  clinicalFocus: string;
  scopeDistinction: string;
  coreCourseIds: string[];
  advancedCourseIds: string[];
}

export type DiagramKind =
  | 'nursing-process'
  | 'cardiovascular'
  | 'respiratory'
  | 'medication-safety'
  | 'infection-chain'
  | 'fluid-electrolyte'
  | 'maternal-labour'
  | 'pediatric-growth'
  | 'mental-health'
  | 'research-design'
  | 'critical-care-ecg'
  | 'administration-cycle'
  | 'system-architecture';

export interface LessonKnowledgeCheck {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LessonStep {
  stepNumber: number;
  type:
    | 'introduction'
    | 'objectives'
    | 'what-is-it'
    | 'why-important'
    | 'clinical-analogy'
    | 'detailed-explanation'
    | 'diagram'
    | 'clinical-application'
    | 'nursing-responsibilities'
    | 'patient-safety'
    | 'case-example'
    | 'recap-check';
  title: string;
  content: string;
  bulletPoints?: string[];
  diagramKind?: DiagramKind;
  diagramCaption?: string;
  safetyAlert?: string;
  knowledgeCheck?: LessonKnowledgeCheck;
}

export interface LessonSeed {
  id: string;
  title: string;
  focus: string;
  clinicalConcept: string;
  mechanism: string;
  analogy: string;
  application: string;
  responsibilities: string[];
  safetyRule: string;
  caseVignette: string;
  checkQuestion: string;
  checkOptions: [string, string, string, string];
  checkAnswer: number;
  checkRationale: string;
}

export interface Lesson {
  id: string;
  courseId: string;
  moduleId: string;
  moduleNumber: number;
  lessonNumber: number;
  title: string;
  durationMinutes: number;
  summary: string;
  diagramKind: DiagramKind;
  steps: LessonStep[];
}

export interface ModuleSeed {
  id: string;
  title: string;
  overview: string;
  lessons: [LessonSeed, LessonSeed, LessonSeed, LessonSeed, LessonSeed];
}

export interface Module {
  id: string;
  courseId: string;
  moduleNumber: number;
  title: string;
  overview: string;
  lessons: Lesson[];
}

export interface Course {
  id: string;
  department: DepartmentId;
  code: string;
  title: string;
  shortTitle: string;
  category: string;
  level: 'Foundation' | 'Core Clinical' | 'Specialty Clinical' | 'Advanced & Leadership';
  qualifications: Exclude<QualificationId, 'ALL'>[];
  qualificationNote: string;
  description: string;
  estimatedHours: number;
  diagramKind: DiagramKind;
  referenceSources: string[];
  modules: Module[];
}

export type LabType =
  | 'vital-signs'
  | 'nursing-procedures'
  | 'medication-admin'
  | 'injection-iv'
  | 'anatomy-lab'
  | 'first-aid-emergency'
  | 'maternal-nursing'
  | 'pediatric-nursing'
  | 'infection-control'
  | 'patient-assessment'
  | 'critical-care'
  | 'nursing-documentation';

export interface LabTaskItem {
  id: string;
  prompt: string;
  clinicalCue: string;
  interactionType: 'choice' | 'sequence' | 'numeric' | 'checklist';
  options?: string[];
  correctOptionIndex?: number;
  correctSequence?: string[];
  correctIndices?: number[];
  numericTarget?: number;
  numericTolerance?: number;
  numericUnit?: string;
  formulaHint?: string;
  expectedOutcome: string;
  feedbackCorrect: string;
  feedbackIncorrect: string;
}

export interface PracticeLab {
  id: string;
  labType: LabType;
  number: number;
  title: string;
  category: string;
  estimatedMinutes: number;
  qualificationTags: Exclude<QualificationId, 'ALL'>[];
  skillsCovered: string[];
  clinicalScenario: {
    patientLabel: string;
    setting: string;
    brief: string;
    vitalsSnapshot?: {
      tempC: number;
      hr: number;
      rr: number;
      bp: string;
      spo2: number;
    };
  };
  instructions: string[];
  safetyWarning: string;
  authoritativeReference: string;
  tasks: LabTaskItem[];
}

export interface CaseStudyStage {
  stageTitle: string;
  stageType: 'assessment' | 'priority' | 'diagnosis' | 'care-plan' | 'evaluation';
  prompt: string;
  clinicalContext: string;
  options: string[];
  correctIndex: number;
  rationale: string;
}

export interface CaseStudy {
  id: string;
  number: number;
  title: string;
  condition: string;
  specialty: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  patientIntro: string;
  presentingSymptoms: string[];
  patientHistory: string;
  vitals: {
    temperature: string;
    pulse: string;
    respiration: string;
    bloodPressure: string;
    spo2: string;
    painScore?: string;
  };
  possibleNursingDiagnoses: string[];
  stages: CaseStudyStage[];
  clinicalTakeaway: string;
}

export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export interface MCQQuestion {
  id: string;
  courseId: string;
  moduleNumber: number;
  difficulty: DifficultyLevel;
  questionType: 'Subject' | 'Clinical Scenario';
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface Flashcard {
  id: string;
  category:
    | 'Medical Terminology'
    | 'Anatomy'
    | 'Pharmacology'
    | 'Nursing Procedures'
    | 'Disease Conditions'
    | 'Clinical Abbreviations';
  front: string;
  back: string;
  clinicalTip: string;
}

export interface CheatsheetSection {
  heading: string;
  rows: { label: string; value: string; note: string }[];
}

export interface Cheatsheet {
  id: string;
  title: string;
  category: string;
  summary: string;
  safetyNote: string;
  sections: CheatsheetSection[];
}

export interface DrugReference {
  id: string;
  genericName: string;
  drugClass: string;
  highAlert: boolean;
  mechanismOfAction: string;
  commonIndications: string[];
  contraindications: string[];
  adverseEffects: string[];
  nursingConsiderations: string[];
  safetyAlerts: string[];
  referenceSource: string;
}

export interface AnatomyOrgan {
  id: string;
  name: string;
  x: number;
  y: number;
  region: string;
  functionSummary: string;
  physiologicalKeyPoints: string[];
  nursingAssessment: string[];
  commonPathologies: string[];
}

export interface AnatomySystem {
  id: string;
  name: string;
  subtitle: string;
  overview: string;
  clinicalFocus: string;
  primaryColor: string;
  organs: AnatomyOrgan[];
}

export interface ExamAttempt {
  id: string;
  date: string;
  mode: 'Subject MCQ' | 'Module Quiz' | 'Clinical Scenario' | 'Timed Mock Test';
  courseId: string | 'ALL';
  difficulty: DifficultyLevel | 'Mixed';
  totalQuestions: number;
  correctCount: number;
  scorePercent: number;
  durationSeconds: number;
  incorrectQuestionIds: string[];
}

export interface LearningHistoryEntry {
  id: string;
  timestamp: string;
  type: 'lesson' | 'lab' | 'case-study' | 'exam';
  title: string;
  detail: string;
}

export interface StudentProfile {
  fullName: string;
  learnerId: string;
  qualification: Exclude<QualificationId, 'ALL'>;
  dailyGoalMinutes: number;
  institution: string;
  theme: 'light' | 'dark';
}

export interface StudentProgress {
  profile: StudentProfile;
  completedSteps: Record<string, number[]>;
  completedLessons: string[];
  labResults: Record<
    string,
    { score: number; total: number; completed: boolean; attempts: number; lastDate: string }
  >;
  caseStudyResults: Record<
    string,
    { score: number; total: number; completed: boolean; lastDate: string }
  >;
  examAttempts: ExamAttempt[];
  flashcardStatus: Record<string, 'mastered' | 'review'>;
  studyDates: string[];
  history: LearningHistoryEntry[];
  lastVisitedLessonId?: string;
}
