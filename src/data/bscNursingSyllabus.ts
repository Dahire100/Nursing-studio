import { DiagramKind, NursingTabId } from '../types/education';

export interface SyllabusSubject {
  id: string;
  name: string;
  topics: string[];
  overview: string;
  clinicalFocus: string;
  examVivaFocus: string[];
  diagramKind: DiagramKind;
  linkedCourseId: string;
  starterLessonId: string;
  recommendedTab?: NursingTabId;
  recommendedTabLabel?: string;
}

export interface SyllabusSemester {
  semesterNumber: number;
  title: string;
  subjects: SyllabusSubject[];
}

export interface SyllabusYear {
  yearNumber: 1 | 2 | 3 | 4;
  title: string;
  levelLabel: string;
  subtitle: string;
  semesters: [SyllabusSemester, SyllabusSemester];
}

export const BSC_NURSING_SYLLABUS: SyllabusYear[] = [
  {
    yearNumber: 1,
    title: 'Year 1',
    levelLabel: 'Foundation Level',
    subtitle:
      'Semester 1 & 2 · Applied human sciences, nursing foundations, biochemistry, nutrition & community health basics',
    semesters: [
      {
        semesterNumber: 1,
        title: 'Semester 1',
        subjects: [
          {
            id: 'bsc-s1-anatomy',
            name: 'Applied Anatomy',
            topics: [
              'Cell structure',
              'Tissues',
              'Skeletal system',
              'Muscular system (Biceps & Triceps levers)',
              'Ankle & Achilles calf-pump',
              'Cardiovascular system',
              'Respiratory system',
              'Digestive system',
              'Nervous system',
              'Urinary system',
            ],
            overview:
              'Builds structural fluency across human cells, tissues, and major organ systems so nurses can locate landmarks for auscultation, injections, and catheterization.',
            clinicalFocus:
              'Surface anatomical landmarks for IM injections (deltoid/ventrogluteal), apical pulse (5th ICS MCL), and peripheral IV access.',
            examVivaFocus: [
              'Draw and label 4-chamber heart valves and coronary circulation.',
              'Identify anatomical landmarks of brachial, radial, femoral, and dorsalis pedis pulses.',
              'Differentiate epithelial, connective, muscular, and nervous tissues.',
            ],
            diagramKind: 'cardiovascular',
            linkedCourseId: 'nur-02',
            starterLessonId: 'nur-02-m1-l1',
            recommendedTab: 'anatomy-explorer',
            recommendedTabLabel: 'Anatomy Explorer',
          },
          {
            id: 'bsc-s1-physiology',
            name: 'Applied Physiology',
            topics: [
              'Blood',
              'Heart function',
              'Circulation',
              'Respiration',
              'Digestion',
              'Excretion',
              'Endocrine system',
              'Reproductive physiology',
            ],
            overview:
              'Explains how healthy organs maintain homeostasis—covering cardiac output, alveolar gas exchange, nephron filtration, and endocrine hormone feedback loops.',
            clinicalFocus:
              'Connecting normal physiological baselines (BP, HR, SpO2, GFR, blood glucose) to early signs of patient deterioration.',
            examVivaFocus: [
              'Explain cardiac cycle (systole vs diastole) and factors regulating blood pressure.',
              'Trace oxygen transport on hemoglobin and alveolar-capillary gas diffusion.',
              'Describe glomerular filtration rate (GFR) and ADH fluid regulation.',
            ],
            diagramKind: 'respiratory',
            linkedCourseId: 'nur-02',
            starterLessonId: 'nur-02-m2-l1',
            recommendedTab: 'anatomy-explorer',
            recommendedTabLabel: 'Organ Physiology',
          },
          {
            id: 'bsc-s1-sociology',
            name: 'Applied Sociology',
            topics: [
              'Society',
              'Culture',
              'Family',
              'Social groups',
              'Socialization',
              'Social problems',
              'Health and illness',
            ],
            overview:
              'Examines how family structure, cultural beliefs, socioeconomic factors, and community norms shape health-seeking behaviour and recovery.',
            clinicalFocus:
              'Delivering culturally respectful, family-centered care and addressing social barriers to medication adherence.',
            examVivaFocus: [
              'Differentiate nuclear, joint, and extended families and their role in patient caregiving.',
              'Discuss cultural beliefs affecting nutrition, maternal care, and immunization uptake.',
              'Explain social determinants of health and stigma in chronic illness.',
            ],
            diagramKind: 'nursing-process',
            linkedCourseId: 'nur-04',
            starterLessonId: 'nur-04-m1-l1',
          },
          {
            id: 'bsc-s1-psychology',
            name: 'Applied Psychology',
            topics: [
              'Human behaviour',
              'Learning',
              'Memory',
              'Intelligence',
              'Personality',
              'Emotions',
              'Motivation',
              'Stress',
            ],
            overview:
              'Introduces cognitive processes, emotional coping, motivation, and stress physiology to help nurses communicate empathetically with anxious patients.',
            clinicalFocus:
              'Recognizing acute hospital stress responses, defense mechanisms, and applying motivational interviewing during patient education.',
            examVivaFocus: [
              'Explain Maslow’s hierarchy of needs in prioritizing bedside nursing care.',
              'Describe General Adaptation Syndrome (alarm, resistance, exhaustion) under stress.',
              'Compare classical and operant conditioning in health behaviour change.',
            ],
            diagramKind: 'mental-health',
            linkedCourseId: 'nur-06',
            starterLessonId: 'nur-06-m1-l1',
          },
          {
            id: 'bsc-s1-foundations-1',
            name: 'Nursing Foundations I',
            topics: [
              'History of nursing',
              'Nursing principles',
              'Nursing process',
              'Patient admission',
              'Discharge',
              'Vital signs',
              'Infection control',
            ],
            overview:
              'Establishes core nursing identity, the 5-step ADPIE nursing process, safe patient admission/discharge workflows, vital signs mastery, and hand hygiene.',
            clinicalFocus:
              'Accurate TPR & BP recording, WHO 5 Moments for Hand Hygiene, and structured patient admission assessments.',
            examVivaFocus: [
              'Walk through ADPIE (Assessment, Diagnosis, Planning, Implementation, Evaluation).',
              'Demonstrate correct BP cuff sizing, deflation rate (2–3 mmHg/s), and pulse sites.',
              'List WHO 5 Moments for Hand Hygiene and Chain of Infection links.',
            ],
            diagramKind: 'nursing-process',
            linkedCourseId: 'nur-01',
            starterLessonId: 'nur-01-m1-l1',
            recommendedTab: 'clinical-labs',
            recommendedTabLabel: 'Vital Signs Lab',
          },
          {
            id: 'bsc-s1-english',
            name: 'Communicative English',
            topics: [
              'Grammar',
              'Vocabulary',
              'Communication skills',
              'Reading',
              'Writing',
              'Medical terminology',
            ],
            overview:
              'Sharpens clear clinical communication, structured nursing documentation, active listening, and medical root/prefix/suffix fluency.',
            clinicalFocus:
              'Writing crisp SBAR handoffs, patient education pamphlets, and avoiding error-prone abbreviations.',
            examVivaFocus: [
              'Decode common medical prefixes/suffixes (brady-, tachy-, -itis, -ectomy, -scopy).',
              'Structure an SBAR (Situation, Background, Assessment, Recommendation) shift report.',
              'Demonstrate therapeutic open-ended questions during patient interviews.',
            ],
            diagramKind: 'nursing-process',
            linkedCourseId: 'nur-01',
            starterLessonId: 'nur-01-m1-l3',
            recommendedTab: 'flashcards',
            recommendedTabLabel: 'Terminology Flashcards',
          },
          {
            id: 'bsc-s1-computers',
            name: 'Introduction to Computers',
            topics: [
              'Computer fundamentals',
              'Operating systems',
              'MS Office',
              'Internet',
              'Healthcare applications',
            ],
            overview:
              'Prepares first-year nursing learners to navigate clinical computers, spreadsheets, literature databases, and hospital information portals safely.',
            clinicalFocus:
              'Accurate digital charting, calculating patient intake/output charts, and verifying evidence-based clinical literature online.',
            examVivaFocus: [
              'Explain basic hardware/software components and clinical uses of spreadsheets.',
              'Describe safe password hygiene and patient data confidentiality on ward terminals.',
              'Identify hospital applications: EHR, barcode medication scanning, and lab portals.',
            ],
            diagramKind: 'administration-cycle',
            linkedCourseId: 'nur-15',
            starterLessonId: 'nur-15-m3-l1',
          },
          {
            id: 'bsc-s1-general-science',
            name: 'General Science',
            topics: [
              'Basic physics',
              'Chemistry',
              'Biology',
              'Scientific principles in healthcare',
            ],
            overview:
              'Connects everyday physics, acid-base chemistry, and cell biology directly to hospital devices like gravity IV drips, suction pressure, and autoclaves.',
            clinicalFocus:
              'Applying gravity hydrostatic pressure to IV pole height, osmosis to IV fluid tonicity, and gas laws to oxygen cylinders.',
            examVivaFocus: [
              'Explain how hydrostatic pressure and gravity affect IV infusion flow rates.',
              'Relate osmosis and diffusion to isotonic, hypotonic, and hypertonic IV fluids.',
              'Describe thermal sterilization principles and pH balance in human plasma (7.35–7.45).',
            ],
            diagramKind: 'fluid-electrolyte',
            linkedCourseId: 'nur-02',
            starterLessonId: 'nur-02-m1-l2',
          },
        ],
      },
      {
        semesterNumber: 2,
        title: 'Semester 2',
        subjects: [
          {
            id: 'bsc-s2-biochem',
            name: 'Applied Biochemistry',
            topics: [
              'Carbohydrates',
              'Proteins',
              'Lipids',
              'Enzymes',
              'Vitamins',
              'Minerals',
              'Metabolism',
              'Fluid and electrolyte balance',
            ],
            overview:
              'Links cellular macronutrient metabolism, clinical enzymes, and electrolyte homeostasis to lab panels like blood glucose, troponin, serum K+, and ABGs.',
            clinicalFocus:
              'Interpreting electrolyte derangements (Na+, K+, Ca2+), ketone acidosis in DKA, and osmotic shifts during IV therapy.',
            examVivaFocus: [
              'List normal serum Sodium (135–145 mEq/L) and Potassium (3.5–5.0 mEq/L) with ECG risks.',
              'Explain glycolysis, ketogenesis in diabetic ketoacidosis, and liver function enzymes.',
              'Contrast fat-soluble (A, D, E, K) vs water-soluble (B-complex, C) vitamin deficiencies.',
            ],
            diagramKind: 'fluid-electrolyte',
            linkedCourseId: 'nur-05',
            starterLessonId: 'nur-05-m1-l1',
            recommendedTab: 'cheatsheets',
            recommendedTabLabel: 'Lab Value Cheatsheets',
          },
          {
            id: 'bsc-s2-nutrition',
            name: 'Applied Nutrition & Dietetics',
            topics: [
              'Balanced diet',
              'Nutrients',
              'Nutritional requirements',
              'Therapeutic diets',
              'Hospital diets',
              'Nutritional assessment',
            ],
            overview:
              'Teaches evidence-based dietary planning for healthy growth and hospital therapeutic diets across diabetes, renal failure, hypertension, and wound healing.',
            clinicalFocus:
              'Conducting BMI/anthropometric assessments, enteral NG feeding safety, and patient dietary counselling.',
            examVivaFocus: [
              'Differentiate clear liquid, full liquid, soft, diabetic, renal, and DASH diets.',
              'Calculate BMI and recognize signs of protein-energy malnutrition (Marasmus vs Kwashiorkor).',
              'Explain high-protein, vitamin C, and zinc needs for surgical wound healing.',
            ],
            diagramKind: 'fluid-electrolyte',
            linkedCourseId: 'nur-05',
            starterLessonId: 'nur-05-m2-l1',
          },
          {
            id: 'bsc-s2-foundations-2',
            name: 'Nursing Foundations II',
            topics: [
              'Nursing procedures',
              'Medication administration',
              'Wound care',
              'Oxygen therapy',
              'Catheterization',
              'Documentation',
              'Patient safety',
            ],
            overview:
              'Transitions learners into core hands-on bedside procedures: safe medication rights, sterile dressing changes, oxygen delivery devices, and Foley catheterization.',
            clinicalFocus:
              'Maintaining surgical asepsis, preventing CAUTI and pressure injuries, and executing safe bedside positioning.',
            examVivaFocus: [
              'Recite the Rights of Medication Administration and 3-check MAR verification.',
              'Compare nasal cannula, simple mask, Venturi mask, and non-rebreather O2 FiO2 ranges.',
              'Describe sterile urinary catheterization technique and wound cleansing direction.',
            ],
            diagramKind: 'medication-safety',
            linkedCourseId: 'nur-01',
            starterLessonId: 'nur-01-m3-l1',
            recommendedTab: 'clinical-labs',
            recommendedTabLabel: 'Procedure Labs',
          },
          {
            id: 'bsc-s2-intro-community',
            name: 'Introduction to Community Health Nursing',
            topics: [
              'Community health concepts',
              'Primary healthcare',
              'Health promotion',
              'Disease prevention',
              'Family health',
              'Health education',
            ],
            overview:
              'Introduces primary healthcare principles, levels of prevention (primordial, primary, secondary, tertiary), and family-centered health promotion.',
            clinicalFocus:
              'Planning community home visits, hygiene education, and preventive screening camps.',
            examVivaFocus: [
              'Define Primary Health Care (Alma-Ata principles) and levels of disease prevention.',
              'Outline steps of a structured family health assessment during a home visit.',
              'Design an effective community health education talk using audio-visual aids.',
            ],
            diagramKind: 'infection-chain',
            linkedCourseId: 'nur-04',
            starterLessonId: 'nur-04-m1-l1',
          },
        ],
      },
    ],
  },
  {
    yearNumber: 2,
    title: 'Year 2',
    levelLabel: 'Medical & Surgical Nursing',
    subtitle:
      'Semester 3 & 4 · Pharmacology, pathology, microbiology, adult medical-surgical nursing, bioethics & nursing education',
    semesters: [
      {
        semesterNumber: 3,
        title: 'Semester 3',
        subjects: [
          {
            id: 'bsc-s3-pharm-1',
            name: 'Pharmacology I',
            topics: [
              'Introduction to pharmacology',
              'Drug classification',
              'Pharmacokinetics',
              'Pharmacodynamics',
              'Routes of administration',
              'Dosage calculations',
            ],
            overview:
              'Establishes how medicines move through the body (ADME: Absorption, Distribution, Metabolism, Excretion), bind cellular receptors, and how nurses calculate exact doses.',
            clinicalFocus:
              'Zero-error oral, weight-based (mg/kg), and IV drip-rate (gtt/min) calculations plus bioavailability differences by route.',
            examVivaFocus: [
              'Explain first-pass hepatic metabolism and why IV onset is immediate.',
              'Differentiate agonist vs antagonist receptor binding with clinical examples.',
              'Solve IV drip rate: (Volume mL × Drop Factor) ÷ Time in minutes.',
            ],
            diagramKind: 'medication-safety',
            linkedCourseId: 'nur-08',
            starterLessonId: 'nur-08-m1-l1',
            recommendedTab: 'drug-reference',
            recommendedTabLabel: 'Drug Reference',
          },
          {
            id: 'bsc-s3-path-1',
            name: 'Pathology I',
            topics: [
              'Cell injury',
              'Inflammation',
              'Tissue repair',
              'Degeneration',
              'Necrosis',
              'Neoplasia',
            ],
            overview:
              'Reveals microscopic tissue responses to hypoxia, infection, and trauma—explaining cardinal signs of inflammation, primary/secondary wound healing, and benign vs malignant tumors.',
            clinicalFocus:
              'Recognizing purulent infection vs normal granulation tissue, ischemia, and TNM cancer staging.',
            examVivaFocus: [
              'Name the 5 cardinal signs of acute inflammation (rubor, calor, tumor, dolor, functio laesa).',
              'Compare reversible cell injury vs coagulative/liquefactive/caseous necrosis.',
              'Contrast healing by primary intention vs secondary intention and benign vs malignant neoplasia.',
            ],
            diagramKind: 'infection-chain',
            linkedCourseId: 'nur-09',
            starterLessonId: 'nur-09-m1-l1',
          },
          {
            id: 'bsc-s3-microbiology',
            name: 'Applied Microbiology & Infection Control',
            topics: [
              'Bacteria',
              'Viruses',
              'Fungi',
              'Parasites',
              'Immunity',
              'Sterilization',
              'Disinfection',
              'Hospital-acquired infections',
              'Biomedical waste',
            ],
            overview:
              'Covers pathogenic microbes, innate/adaptive immunity, Spaulding sterilization standards, HAI prevention bundles (CLABSI, CAUTI, VAP), and colour-coded biomedical waste segregation.',
            clinicalFocus:
              'Selecting contact/droplet/airborne isolation PPE and sorting hospital waste into yellow, red, white, and blue containers.',
            examVivaFocus: [
              'Differentiate autoclaving (121°C, 15 psi, 15 min) vs chemical high-level disinfection.',
              'Recall biomedical waste colour-coding rules (Yellow, Red, White translucent, Blue).',
              'Explain innate vs active/passive immunity and standard vs transmission precautions.',
            ],
            diagramKind: 'infection-chain',
            linkedCourseId: 'nur-07',
            starterLessonId: 'nur-07-m1-l1',
            recommendedTab: 'clinical-labs',
            recommendedTabLabel: 'Infection Control Lab',
          },
          {
            id: 'bsc-s3-adult-1',
            name: 'Adult Health Nursing I',
            topics: [
              'Respiratory disorders',
              'Cardiovascular disorders',
              'Gastrointestinal disorders',
              'Renal disorders',
              'Nursing assessment',
              'Perioperative care',
            ],
            overview:
              'Focuses on acute and chronic adult medical-surgical management for COPD, asthma, heart failure, MI, GI bleeding, acute kidney injury, and pre/intra/post-operative care.',
            clinicalFocus:
              'Cardiopulmonary auscultation, strict intake-output fluid balance, post-op airway/hemorrhage checks, and surgical WHO safety checklist.',
            examVivaFocus: [
              'Outline priority nursing care for acute MI (MONA / rapid 12-lead ECG) and acute asthma.',
              'Explain pre-op NPO/informed consent checks and post-op DVT/atelectasis prevention.',
              'Describe nursing monitoring for Acute Kidney Injury (urine output < 30 mL/hr, K+ rise).',
            ],
            diagramKind: 'cardiovascular',
            linkedCourseId: 'nur-03',
            starterLessonId: 'nur-03-m1-l1',
            recommendedTab: 'case-studies',
            recommendedTabLabel: 'Patient Case Studies',
          },
          {
            id: 'bsc-s3-ethics',
            name: 'Professionalism, Ethics & Bioethics',
            topics: [
              'Nursing ethics',
              'Professional values',
              'Patient rights',
              'Informed consent',
              'Confidentiality',
              'Legal responsibilities',
            ],
            overview:
              'Grounds nursing judgment in bioethical principles (autonomy, beneficence, non-maleficence, justice), patient advocacy, informed consent verification, and malpractice prevention.',
            clinicalFocus:
              'Protecting patient privacy, witnessing informed consent accurately, and escalating unsafe orders professionally.',
            examVivaFocus: [
              'Define autonomy, beneficence, non-maleficence, fidelity, veracity, and justice.',
              'Clarify the nurse’s legal role vs the surgeon’s role in obtaining informed consent.',
              'Differentiate negligence, malpractice, assault, battery, and breach of confidentiality.',
            ],
            diagramKind: 'administration-cycle',
            linkedCourseId: 'nur-01',
            starterLessonId: 'nur-01-m1-l2',
          },
        ],
      },
      {
        semesterNumber: 4,
        title: 'Semester 4',
        subjects: [
          {
            id: 'bsc-s4-pharm-2',
            name: 'Pharmacology II',
            topics: [
              'Cardiovascular drugs',
              'CNS drugs',
              'Antibiotics',
              'Endocrine drugs',
              'Respiratory drugs',
              'Adverse drug reactions',
              'Medication safety',
            ],
            overview:
              'Deep-dives into systemic pharmacotherapy—antihypertensives, beta-blockers, insulin, bronchodilators, broad-spectrum antibiotics, CNS agents, and ISMP high-alert drug safety.',
            clinicalFocus:
              'Pre-dose parameter checks (apical HR for beta-blockers/digoxin, blood glucose for insulin, blood cultures before antibiotics).',
            examVivaFocus: [
              'State hold parameters for Metoprolol/Digoxin (HR < 60 bpm) and Furosemide (check K+).',
              'Compare rapid, short (Regular), intermediate (NPH), and long-acting insulin peaks.',
              'Explain anaphylaxis recognition and emergency Epinephrine protocol for antibiotics.',
            ],
            diagramKind: 'medication-safety',
            linkedCourseId: 'nur-08',
            starterLessonId: 'nur-08-m3-l1',
            recommendedTab: 'drug-reference',
            recommendedTabLabel: 'Drug Receptor Sim',
          },
          {
            id: 'bsc-s4-path-2',
            name: 'Pathology II & Genetics',
            topics: [
              'Blood disorders',
              'Immune disorders',
              'Cancer pathology',
              'Genetic disorders',
              'Inheritance patterns',
              'Genetic counselling',
            ],
            overview:
              'Explores hematologic anemias and leukemias, autoimmune/hypersensitivity reactions, carcinogenesis, Mendelian inheritance patterns, and empathetic genetic counselling.',
            clinicalFocus:
              'Interpreting CBC/coagulation labs, neutropenic precautions, and pedigree risk communication.',
            examVivaFocus: [
              'Differentiate iron-deficiency, megaloblastic, sickle-cell, and aplastic anemias.',
              'Explain Types I–IV hypersensitivity reactions with clinical examples.',
              'Contrast autosomal dominant, autosomal recessive, and X-linked inheritance patterns.',
            ],
            diagramKind: 'infection-chain',
            linkedCourseId: 'nur-09',
            starterLessonId: 'nur-09-m3-l1',
          },
          {
            id: 'bsc-s4-adult-2',
            name: 'Adult Health Nursing II',
            topics: [
              'Neurological disorders',
              'Endocrine disorders',
              'Musculoskeletal disorders',
              'Skin disorders',
              'Oncology',
              'Emergency nursing',
              'ICU care',
            ],
            overview:
              'Advances into complex specialty care: stroke & raised ICP, DKA/thyroid crises, fractures & compartment syndrome, burn resuscitation, chemotherapy safety, triage, and ICU ventilators.',
            clinicalFocus:
              'Glasgow Coma Scale neuro checks, neurovascular 6Ps in casts, Parkland burn formula, and rapid ICU ECG recognition.',
            examVivaFocus: [
              'Score Glasgow Coma Scale (E4 V5 M6) and recognize Cushing’s Triad in raised ICP.',
              'Calculate Parkland burn fluid resuscitation (4 mL × kg × %TBSA; half in first 8 hrs).',
              'List the 6Ps of compartment syndrome and neutropenic sepsis precautions in oncology.',
            ],
            diagramKind: 'critical-care-ecg',
            linkedCourseId: 'nur-14',
            starterLessonId: 'nur-14-m1-l1',
            recommendedTab: 'case-studies',
            recommendedTabLabel: 'Critical Care Cases',
          },
          {
            id: 'bsc-s4-education',
            name: 'Educational Technology / Nursing Education',
            topics: [
              'Teaching-learning process',
              'Teaching methods',
              'Lesson planning',
              'Educational media',
              'Patient education',
              'Evaluation',
            ],
            overview:
              'Equips nursing students to design clear lesson plans, lead bedside clinical demonstrations, use visual teaching media, and verify patient understanding using Teach-Back.',
            clinicalFocus:
              'Running discharge teaching sessions (inhaler technique, insulin self-injection) and objective OSCE clinical evaluations.',
            examVivaFocus: [
              'Write SMART learning objectives across Cognitive, Affective, and Psychomotor domains.',
              'Compare lecture, demonstration, role-play, and bedside clinical teaching methods.',
              'Explain formative vs summative evaluation and OSCE checklist design.',
            ],
            diagramKind: 'administration-cycle',
            linkedCourseId: 'nur-15',
            starterLessonId: 'nur-15-m4-l1',
          },
        ],
      },
    ],
  },
  {
    yearNumber: 3,
    title: 'Year 3',
    levelLabel: 'Specialized Nursing',
    subtitle:
      'Semester 5 & 6 · Child health, mental health, research & statistics, leadership, informatics, forensic laws, community & midwifery',
    semesters: [
      {
        semesterNumber: 5,
        title: 'Semester 5',
        subjects: [
          {
            id: 'bsc-s5-child-1',
            name: 'Child Health Nursing I',
            topics: [
              'Growth and development',
              'Newborn care',
              'Neonatal assessment',
              'Immunization',
              'Pediatric nutrition',
              'Child health assessment',
            ],
            overview:
              'Covers developmental milestones from neonate to adolescent, APGAR scoring, essential newborn thermoregulation, breastfeeding, and national immunization schedules.',
            clinicalFocus:
              'Weight-based pediatric calculations, neonatal resuscitation readiness, and age-appropriate vital sign interpretation.',
            examVivaFocus: [
              'Score newborn APGAR at 1 and 5 minutes (Appearance, Pulse, Grimace, Activity, Respiration).',
              'Trace key developmental milestones at 3, 6, 9, 12, and 24 months.',
              'Recall National Immunization Schedule vaccines, routes, doses, and cold-chain (2–8°C).',
            ],
            diagramKind: 'pediatric-growth',
            linkedCourseId: 'nur-11',
            starterLessonId: 'nur-11-m1-l1',
            recommendedTab: 'clinical-labs',
            recommendedTabLabel: 'Pediatric Lab',
          },
          {
            id: 'bsc-s5-mental-1',
            name: 'Mental Health Nursing I',
            topics: [
              'Mental health concepts',
              'Psychiatric assessment',
              'Mental status examination',
              'Therapeutic communication',
              'Psychiatric disorders',
            ],
            overview:
              'Builds therapeutic nurse-patient relationships, structured Mental Status Examinations (MSE), empathetic de-escalation, and foundational psychopathology.',
            clinicalFocus:
              'Conducting a non-judgmental MSE, maintaining therapeutic boundaries, and screening for safety/self-harm risk.',
            examVivaFocus: [
              'Outline all domains of the Mental Status Examination (appearance, speech, mood/affect, thought, perception, cognition, insight).',
              'Distinguish therapeutic communication techniques from non-therapeutic blocks.',
              'Explain phases of Peplau’s therapeutic nurse-patient relationship.',
            ],
            diagramKind: 'mental-health',
            linkedCourseId: 'nur-12',
            starterLessonId: 'nur-12-m1-l1',
          },
          {
            id: 'bsc-s5-research',
            name: 'Nursing Research & Statistics',
            topics: [
              'Research process',
              'Research designs',
              'Sampling',
              'Data collection',
              'Hypothesis',
              'Descriptive statistics',
              'Research ethics',
            ],
            overview:
              'Trains nurses to critique clinical studies, formulate PICO questions, choose quantitative/qualitative designs, compute descriptive statistics, and protect human subjects.',
            clinicalFocus:
              'Translating randomized trials and clinical guidelines into evidence-based bedside nursing protocols.',
            examVivaFocus: [
              'Formulate a PICO question and differentiate null vs research hypotheses.',
              'Compare probability vs non-probability sampling and experimental vs descriptive designs.',
              'Explain mean, median, mode, standard deviation, p-value (< 0.05), and IRB ethics.',
            ],
            diagramKind: 'research-design',
            linkedCourseId: 'nur-13',
            starterLessonId: 'nur-13-m1-l1',
          },
          {
            id: 'bsc-s5-management',
            name: 'Nursing Management & Leadership',
            topics: [
              'Management principles',
              'Leadership styles',
              'Staffing',
              'Delegation',
              'Supervision',
              'Hospital administration',
            ],
            overview:
              'Prepares senior nursing students to lead hospital wards—covering shift staffing norms, safe delegation, inventory control, quality audits, and conflict resolution.',
            clinicalFocus:
              'Applying the 5 Rights of Delegation, ward rounds coordination, and root-cause incident analysis.',
            examVivaFocus: [
              'Compare autocratic, democratic, laissez-faire, and transformational leadership styles.',
              'Recite the 5 Rights of Delegation and tasks an RN must never delegate (initial assessment, care planning).',
              'Explain POSDCORB management functions and nursing quality audit indicators.',
            ],
            diagramKind: 'administration-cycle',
            linkedCourseId: 'nur-15',
            starterLessonId: 'nur-15-m1-l1',
          },
          {
            id: 'bsc-s5-informatics',
            name: 'Nursing Informatics & Technology',
            topics: [
              'Healthcare information systems',
              'Electronic health records',
              'Digital documentation',
              'Telehealth',
              'Data privacy',
            ],
            overview:
              'Connects nursing science with digital health tools: Electronic Health Records (EHR), barcode medication administration (BCMA), clinical decision support, and telehealth privacy.',
            clinicalFocus:
              'Preventing alert fatigue, safeguarding patient electronic records, and documenting structured nursing care plans.',
            examVivaFocus: [
              'Explain how BCMA and smart IV pump DERS reduce medication errors.',
              'Discuss digital privacy safeguards, audit trails, and secure telehealth consent.',
              'Describe standardized nursing terminologies (NANDA-I, NIC, NOC) in EHRs.',
            ],
            diagramKind: 'administration-cycle',
            linkedCourseId: 'nur-15',
            starterLessonId: 'nur-15-m3-l1',
          },
          {
            id: 'bsc-s5-forensic',
            name: 'Forensic Nursing & Indian Laws',
            topics: [
              'Forensic evidence',
              'Medico-legal cases',
              'Injury documentation',
              'Consent',
              'Negligence',
              'Relevant Indian healthcare laws',
            ],
            overview:
              'Equips nurses to handle Medico-Legal Cases (MLC) responsibly—preserving chain of custody, documenting wounds objectively, and complying with Indian healthcare statutes.',
            clinicalFocus:
              'Exact body-map injury charting, preserving forensic clothing/swabs without contamination, and mandatory reporting duties.',
            examVivaFocus: [
              'Explain Chain of Custody and objective vs subjective forensic injury documentation.',
              'Summarize key Indian statutes: Consumer Protection Act, MTP Act, POCSO Act, Mental Healthcare Act, and INC Act.',
              'Outline emergency nurse responsibilities in poisoning, trauma, and assault MLCs.',
            ],
            diagramKind: 'administration-cycle',
            linkedCourseId: 'nur-15',
            starterLessonId: 'nur-15-m2-l1',
          },
        ],
      },
      {
        semesterNumber: 6,
        title: 'Semester 6',
        subjects: [
          {
            id: 'bsc-s6-child-2',
            name: 'Child Health Nursing II',
            topics: [
              'Pediatric medical disorders',
              'Pediatric surgical disorders',
              'Congenital conditions',
              'Childhood emergencies',
              'Pediatric intensive care',
            ],
            overview:
              'Focuses on acute pediatric medical-surgical illnesses: severe dehydration/ORS, pneumonia, congenital heart defects, febrile seizures, meningitis, and PICU stabilization.',
            clinicalFocus:
              'Assessing pediatric capillary refill, sunken fontanelles, weight-based IV fluids, and early respiratory distress cues.',
            examVivaFocus: [
              'Classify mild, moderate, and severe dehydration and outline WHO ORS vs IV Ringer’s Lactate.',
              'Differentiate cyanotic (Tetralogy of Fallot) vs acyanotic (VSD, PDA) congenital heart defects.',
              'Explain priority nursing management of status epilepticus and bronchiolitis in infants.',
            ],
            diagramKind: 'pediatric-growth',
            linkedCourseId: 'nur-11',
            starterLessonId: 'nur-11-m3-l1',
            recommendedTab: 'case-studies',
            recommendedTabLabel: 'Pediatric Cases',
          },
          {
            id: 'bsc-s6-mental-2',
            name: 'Mental Health Nursing II',
            topics: [
              'Schizophrenia',
              'Mood disorders',
              'Anxiety disorders',
              'Substance abuse',
              'Psychiatric emergencies',
              'Psychiatric rehabilitation',
            ],
            overview:
              'Covers acute psychiatric syndromes, psychopharmacology monitoring (lithium, antipsychotics, SSRIs), suicide/aggression crisis intervention, and community psychosocial rehabilitation.',
            clinicalFocus:
              'Monitoring for Extrapyramidal Symptoms (EPS), Neuroleptic Malignant Syndrome, alcohol withdrawal (CIWA), and suicide precautions.',
            examVivaFocus: [
              'Differentiate positive vs negative symptoms of schizophrenia and therapeutic responses to hallucinations.',
              'State therapeutic serum Lithium range (0.6–1.2 mEq/L) and early toxicity signs.',
              'Outline immediate nursing safety steps in suicidal crisis and acute panic attacks.',
            ],
            diagramKind: 'mental-health',
            linkedCourseId: 'nur-12',
            starterLessonId: 'nur-12-m3-l1',
          },
          {
            id: 'bsc-s6-community-1',
            name: 'Community Health Nursing I',
            topics: [
              'Community assessment',
              'Epidemiology',
              'Communicable diseases',
              'Immunization',
              'Family health',
              'School health',
            ],
            overview:
              'Applies epidemiological principles (incidence, prevalence, outbreak investigation) to communicable disease control, immunization drives, and school/family health services.',
            clinicalFocus:
              'Calculating vital health rates (IMR, MMR), tracing disease vectors, and running community immunization clinics.',
            examVivaFocus: [
              'Explain the Epidemiological Triad (Agent, Host, Environment) and Iceberg Phenomenon.',
              'Differentiate incidence vs prevalence and herd immunity threshold concepts.',
              'Describe community control measures for TB (DOTS), malaria, dengue, and diarrhoeal disease.',
            ],
            diagramKind: 'infection-chain',
            linkedCourseId: 'nur-04',
            starterLessonId: 'nur-04-m2-l1',
          },
          {
            id: 'bsc-s6-midwifery-1',
            name: 'Midwifery & Obstetrical Nursing I',
            topics: [
              'Female reproductive system',
              'Antenatal care',
              'Normal pregnancy',
              'Normal labour',
              'Postnatal care',
              'Newborn care',
            ],
            overview:
              'Covers normal physiological pregnancy, Leopold’s maneuvers, partograph monitoring across the 4 stages of labour, active management of 3rd stage (AMTSL), and postnatal recovery.',
            clinicalFocus:
              'Measuring fundal height, tracking fetal heart rate (110–160 bpm), coaching breathing, and early skin-to-skin breastfeeding.',
            examVivaFocus: [
              'Calculate EDD via Naegele’s Rule (LMP + 9 months + 7 days).',
              'Describe the 4 stages of normal labour and WHO Partograph alert vs action lines.',
              'Perform BUBBLE-HE postnatal assessment and explain AMTSL (Oxytocin, controlled cord traction, fundal massage).',
            ],
            diagramKind: 'maternal-labour',
            linkedCourseId: 'nur-10',
            starterLessonId: 'nur-10-m1-l1',
            recommendedTab: 'clinical-labs',
            recommendedTabLabel: 'Maternal Lab',
          },
        ],
      },
    ],
  },
  {
    yearNumber: 4,
    title: 'Year 4',
    levelLabel: 'Advanced Practice & Internship',
    subtitle:
      'Semester 7 & 8 · High-risk obstetrics, national health programmes, supervised hospital/community residency & final evaluation',
    semesters: [
      {
        semesterNumber: 7,
        title: 'Semester 7',
        subjects: [
          {
            id: 'bsc-s7-community-2',
            name: 'Community Health Nursing II',
            topics: [
              'National health programmes',
              'Primary healthcare',
              'Epidemiology',
              'Environmental health',
              'Occupational health',
              'School health',
              'Public health administration',
            ],
            overview:
              'Examines India’s public health architecture (Sub-Centre, PHC, CHC, Ayushman Arogya Mandir), National Health Programmes (NHM, NTEP, RMNCH+A, UIP), and environmental/occupational safety.',
            clinicalFocus:
              'Coordinating ASHA/ANM field teams, disaster preparedness, safe water sanitation, and occupational hazard screening.',
            examVivaFocus: [
              'Compare population norms and staffing of Sub-Centre, PHC, and CHC.',
              'Summarize objectives of NHM, RMNCH+A, NTEP (TB), NVBDCP, and Mission Indradhanush.',
              'Identify occupational lung hazards (silicosis, asbestosis, byssinosis) and preventive PPE.',
            ],
            diagramKind: 'infection-chain',
            linkedCourseId: 'nur-04',
            starterLessonId: 'nur-04-m4-l1',
          },
          {
            id: 'bsc-s7-midwifery-2',
            name: 'Midwifery & Obstetrical Nursing II',
            topics: [
              'High-risk pregnancy',
              'Pregnancy complications',
              'Complicated labour',
              'Obstetric emergencies',
              'Postpartum complications',
              'Gynecological disorders',
            ],
            overview:
              'Prepares nurses for life-saving obstetric emergencies: preeclampsia/eclampsia (MgSO4), placenta previa vs abruptio placentae, postpartum hemorrhage (4 Ts), and cord prolapse.',
            clinicalFocus:
              'Monitoring deep tendon reflexes & urine output during Magnesium Sulfate therapy (antidote: Calcium Gluconate) and rapid PPH resuscitation.',
            examVivaFocus: [
              'Distinguish painless bright-red Placenta Previa vs painful board-like Abruptio Placentae.',
              'State the 4 Ts of Postpartum Hemorrhage (Tone, Trauma, Tissue, Thrombin) and first nursing action (fundal massage).',
              'Recall Magnesium Sulfate toxicity signs (RR < 12, absent patellar reflex, UO < 30 mL/hr) and antidote.',
            ],
            diagramKind: 'maternal-labour',
            linkedCourseId: 'nur-10',
            starterLessonId: 'nur-10-m3-l1',
            recommendedTab: 'case-studies',
            recommendedTabLabel: 'Obstetric Cases',
          },
          {
            id: 'bsc-s7-internship',
            name: 'Internship / Residency',
            topics: [
              'Medical ward',
              'Surgical ward',
              'ICU',
              'Emergency department',
              'Community health',
              'Clinical assessment',
              'Nursing care planning',
            ],
            overview:
              'Bridges classroom mastery to independent ward readiness across acute medical, surgical, ICU, emergency, and community postings with full nursing care plans.',
            clinicalFocus:
              'Managing multi-patient assignments, prioritizing ABCDE deterioration, and presenting bedside nursing care plans.',
            examVivaFocus: [
              'Prioritize 4 assigned ward patients using ABCDE and Maslow urgency frameworks.',
              'Formulate 3-part NANDA nursing diagnoses with measurable NOC outcomes.',
              'Demonstrate sterile procedures, IV infusion titration, and safe shift handover.',
            ],
            diagramKind: 'critical-care-ecg',
            linkedCourseId: 'nur-14',
            starterLessonId: 'nur-14-m2-l1',
            recommendedTab: 'clinical-labs',
            recommendedTabLabel: 'Clinical Labs',
          },
        ],
      },
      {
        semesterNumber: 8,
        title: 'Semester 8',
        subjects: [
          {
            id: 'bsc-s8-internship',
            name: 'Internship / Residency',
            topics: [
              'Supervised clinical rotations',
              'Patient care',
              'Clinical decision-making',
            ],
            overview:
              'Full-time supervised clinical immersion honing rapid clinical judgment, interdisciplinary collaboration, and accountable end-to-end patient care.',
            clinicalFocus:
              'Executing shift assessments, escalating early warning scores, and coordinating discharge plans.',
            examVivaFocus: [
              'Defend clinical prioritization decisions during bedside case presentations.',
              'Demonstrate safe escalation using NEWS2 / SBAR communication.',
            ],
            diagramKind: 'nursing-process',
            linkedCourseId: 'nur-03',
            starterLessonId: 'nur-03-m5-l1',
            recommendedTab: 'case-studies',
            recommendedTabLabel: 'Clinical Decisions',
          },
          {
            id: 'bsc-s8-med-surg',
            name: 'Medical-Surgical Practice',
            topics: ['Medicine', 'Surgery', 'Critical care', 'Emergency care'],
            overview:
              'Hands-on rotation across general medicine, operating theatre/surgical wards, ICU, and emergency resuscitation bays.',
            clinicalFocus:
              'ECG rhythm triage, chest tube/drain monitoring, ABG interpretation, and perioperative recovery care.',
            examVivaFocus: [
              'Identify shockable rhythms (VF / pulseless VT) and ACLS high-quality CPR metrics.',
              'Manage surgical drains, blood transfusion reactions, and diabetic emergencies.',
            ],
            diagramKind: 'critical-care-ecg',
            linkedCourseId: 'nur-14',
            starterLessonId: 'nur-14-m3-l1',
            recommendedTab: 'clinical-labs',
            recommendedTabLabel: 'Critical Care Lab',
          },
          {
            id: 'bsc-s8-obg',
            name: 'Obstetrical Practice',
            topics: ['Labour room', 'Antenatal and postnatal care'],
            overview:
              'Practical midwifery rotation assisting normal deliveries, plotting partographs, performing newborn resuscitation, and managing postnatal mothers.',
            clinicalFocus:
              'Safe delivery assistance, cord care, maternal involution checks, and breastfeeding initiation.',
            examVivaFocus: [
              'Demonstrate partograph plotting and uterine fundal tone assessment post-delivery.',
              'Recognize immediate newborn distress and initial Golden Minute resuscitation steps.',
            ],
            diagramKind: 'maternal-labour',
            linkedCourseId: 'nur-10',
            starterLessonId: 'nur-10-m4-l1',
            recommendedTab: 'clinical-labs',
            recommendedTabLabel: 'Maternal Lab',
          },
          {
            id: 'bsc-s8-pediatric',
            name: 'Pediatric Practice',
            topics: ['Neonatal care', 'Pediatric ward', 'Child assessment'],
            overview:
              'Supervised NICU and pediatric ward rotation focusing on neonatal thermoregulation, pediatric medication dosing, hydration assessment, and family education.',
            clinicalFocus:
              'Calculating mg/kg doses, assessing fontanelles/capillary refill, and phototherapy/incubator nursing care.',
            examVivaFocus: [
              'Calculate safe pediatric Paracetamol and IV maintenance fluid rates (Holliday-Segar).',
              'Demonstrate kangaroo mother care (KMC) and neonatal jaundice monitoring.',
            ],
            diagramKind: 'pediatric-growth',
            linkedCourseId: 'nur-11',
            starterLessonId: 'nur-11-m4-l1',
            recommendedTab: 'clinical-labs',
            recommendedTabLabel: 'Pediatric Lab',
          },
          {
            id: 'bsc-s8-community',
            name: 'Community Practice',
            topics: ['Field visits', 'Family health', 'Community assessment'],
            overview:
              'Rural and urban community posting conducting household health surveys, family nursing care plans, immunization outreach, and school health education.',
            clinicalFocus:
              'Bag technique asepsis during home visits, community diagnosis mapping, and maternal-child referrals.',
            examVivaFocus: [
              'Demonstrate Community Health Nursing Bag technique principles.',
              'Present a structured community diagnosis and family health care plan.',
            ],
            diagramKind: 'infection-chain',
            linkedCourseId: 'nur-04',
            starterLessonId: 'nur-04-m5-l1',
          },
          {
            id: 'bsc-s8-professional',
            name: 'Professional Practice',
            topics: [
              'Clinical documentation',
              'Communication',
              'Patient safety',
              'Competency logbook',
            ],
            overview:
              'Integrates legal charting standards, incident reporting, therapeutic handoffs, medication safety audits, and verified clinical competency logbook completion.',
            clinicalFocus:
              'Accurate DAR/SOAPIE nursing notes, patient fall/pressure-ulcer bundles, and professional accountability.',
            examVivaFocus: [
              'Review required clinical competency logbook sign-offs across all specialty wards.',
              'Write a defensible, objective nursing note following an unexpected patient fall.',
            ],
            diagramKind: 'nursing-process',
            linkedCourseId: 'nur-01',
            starterLessonId: 'nur-01-m5-l1',
            recommendedTab: 'practice',
            recommendedTabLabel: 'Triage & Calculations',
          },
          {
            id: 'bsc-s8-final-eval',
            name: 'Final Evaluation',
            topics: [
              'Clinical assessment',
              'Practical examination',
              'Viva',
              'Competency evaluation',
            ],
            overview:
              'Capstone university practical examination, bedside nursing care defense, OSCE stations, oral viva voce, and final graduation competency certification.',
            clinicalFocus:
              'Synthesizing assessment, nursing diagnosis, drug safety, procedures, and rationales cleanly under examiner observation.',
            examVivaFocus: [
              'Present a complete patient case from history and physical exam through prioritized care plan.',
              'Answer rapid-fire drug mechanisms, normal lab thresholds, and emergency algorithms.',
              'Complete timed OSCE procedure checklists with zero breaks in asepsis or patient safety.',
            ],
            diagramKind: 'research-design',
            linkedCourseId: 'nur-15',
            starterLessonId: 'nur-15-m5-l1',
            recommendedTab: 'exams',
            recommendedTabLabel: 'Mock Board Exams',
          },
        ],
      },
    ],
  },
];
