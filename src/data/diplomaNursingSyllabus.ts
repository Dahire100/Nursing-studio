import { SyllabusSubject } from './bscNursingSyllabus';

export type DiplomaTrackId = 'GNM' | 'ANM';

export interface DiplomaSyllabusYear {
  yearNumber: 1 | 2 | 3;
  title: string;
  levelLabel: string;
  subtitle: string;
  subjects: SyllabusSubject[];
}

export interface DiplomaSyllabusProgram {
  id: DiplomaTrackId;
  name: string;
  fullName: string;
  duration: string;
  subtitle: string;
  years: DiplomaSyllabusYear[];
}

export const DIPLOMA_NURSING_SYLLABI: Record<DiplomaTrackId, DiplomaSyllabusProgram> = {
  GNM: {
    id: 'GNM',
    name: 'GNM (3-Yr Diploma)',
    fullName: 'General Nursing & Midwifery (3-Year Clinical Diploma)',
    duration: '3 Years',
    subtitle:
      'Hospital bedside & midwifery diploma covering Anatomy & Physiology, Nursing Foundations, Medical-Surgical, Pediatrics, Mental Health, and Midwifery.',
    years: [
      {
        yearNumber: 1,
        title: 'Year 1',
        levelLabel: 'Bio-Sciences & Foundations',
        subtitle:
          'Anatomy & Physiology, Microbiology, Behavioural Sciences, Nursing Foundations, First Aid & Community Health I',
        subjects: [
          {
            id: 'gnm-y1-anatomy',
            name: 'Anatomy & Physiology (Bio-Sciences)',
            topics: [
              'Skeletal system & joints',
              'Muscular system & biceps/triceps levers',
              'Ankle & Achilles calf-pump (DVT prevention)',
              'Cardiovascular system & heart valves',
              'Respiratory system & diaphragm mechanics',
              'Digestive & renal systems',
              'Nervous system & sensory organs',
            ],
            overview:
              'Builds practical anatomical & biomechanical fluency for bedside nursing—linking joint levers, muscle-tendon landmarks, cardiac valves, and lung mechanics to daily clinical care.',
            clinicalFocus:
              'Safe IM injection landmarks (deltoid, vastus lateralis, ventrogluteal), crutch/transfer triceps check, calf-pump ambulation, and apical pulse auscultation.',
            examVivaFocus: [
              'Demonstrate elbow flexion (biceps) vs extension (triceps) lever mechanics and ulnar nerve protection.',
              'Explain how ankle plantarflexion & calf-pump contractions prevent post-op DVT.',
              'Trace blood flow through the 4 cardiac chambers and valves (S1/S2 heart sounds).',
            ],
            diagramKind: 'cardiovascular',
            linkedCourseId: 'nur-02',
            starterLessonId: 'nur-02-m1-l1',
            recommendedTab: 'anatomy-explorer',
            recommendedTabLabel: 'Anatomy Explorer',
          },
          {
            id: 'gnm-y1-microbiology',
            name: 'Microbiology & Infection Control',
            topics: [
              'Bacteria, viruses & parasites',
              'Chain of infection',
              'Sterilization & autoclaving',
              'Hand hygiene & PPE',
              'Biomedical waste segregation',
            ],
            overview:
              'Teaches pathogen transmission, aseptic technique, sterilization protocols, and hospital biomedical waste color-coding.',
            clinicalFocus:
              'WHO 5 Moments of Hand Hygiene, sterile gloving, and sharp-injury prevention in wards.',
            examVivaFocus: [
              'List biomedical waste bins (Yellow, Red, White, Blue) with examples.',
              'Differentiate disinfection vs sterilization and autoclave parameters.',
            ],
            diagramKind: 'infection-chain',
            linkedCourseId: 'nur-07',
            starterLessonId: 'nur-07-m1-l1',
            recommendedTab: 'clinical-labs',
            recommendedTabLabel: 'Clinical Labs',
          },
          {
            id: 'gnm-y1-foundations',
            name: 'Nursing Foundations & First Aid',
            topics: [
              'Vital signs & documentation',
              'Bedside positioning & mobility',
              'Crutch walking & transfer biomechanics',
              'Wound dressing & bandaging',
              'Medication administration (10 Rights)',
              'First aid in fractures & shock',
            ],
            overview:
              'Establishes core bedside nursing skills: vital sign monitoring, safe patient transfers, pressure ulcer prevention, and emergency first aid.',
            clinicalFocus:
              'Body mechanics during lifting, triceps push-off assessment for crutches, and sterile wound care.',
            examVivaFocus: [
              'Demonstrate Fowler’s, Sims’, and Trendelenburg positions with clinical indications.',
              'State the 10 Rights of Medication Administration and IV drip-rate formula.',
            ],
            diagramKind: 'nursing-process',
            linkedCourseId: 'nur-01',
            starterLessonId: 'nur-01-m1-l1',
            recommendedTab: 'clinical-labs',
            recommendedTabLabel: 'Clinical Labs',
          },
          {
            id: 'gnm-y1-community-1',
            name: 'Community Health Nursing I & Nutrition',
            topics: [
              'Primary health care principles',
              'Balanced diet & malnutrition',
              'Water sanitation & vector control',
              'Health education & home visiting',
            ],
            overview:
              'Prepares diploma nurses for preventive health education, nutritional screening, and environmental sanitation in rural and urban communities.',
            clinicalFocus:
              'Conducting MUAC malnutrition screening, ORS preparation teaching, and family health folders.',
            examVivaFocus: [
              'Explain Protein-Energy Malnutrition (Kwashiorkor vs Marasmus).',
              'Describe steps of a structured home visit.',
            ],
            diagramKind: 'fluid-electrolyte',
            linkedCourseId: 'nur-04',
            starterLessonId: 'nur-04-m1-l1',
            recommendedTab: 'practice',
            recommendedTabLabel: 'Practice Drills',
          },
        ],
      },
      {
        yearNumber: 2,
        title: 'Year 2',
        levelLabel: 'Core Clinical Specialties',
        subtitle:
          'Medical-Surgical Nursing I & II, Pharmacology, Mental Health & Psychiatric Nursing, Child Health Nursing',
        subjects: [
          {
            id: 'gnm-y2-medsurg',
            name: 'Medical-Surgical Nursing I & II',
            topics: [
              'Fluid & electrolyte imbalances',
              'Respiratory disorders (COPD, Asthma)',
              'Cardiovascular & hypertension care',
              'Orthopedic fractures & joint traction',
              'Pre- & post-operative nursing care',
              'Diabetes mellitus & insulin therapy',
            ],
            overview:
              'Covers adult medical and surgical ward care—from respiratory distress and cardiac monitoring to orthopedic traction and post-op DVT prevention.',
            clinicalFocus:
              '6P neurovascular checks in fractures, post-op calf-pump/incentive spirometry, and insulin sliding-scale safety.',
            examVivaFocus: [
              'Explain nursing care of a patient in skin/skeletal traction and 6P neurovascular assessment.',
              'Compare DKA vs hypoglycemia recognition and immediate nursing management.',
            ],
            diagramKind: 'respiratory',
            linkedCourseId: 'nur-03',
            starterLessonId: 'nur-03-m1-l1',
            recommendedTab: 'case-studies',
            recommendedTabLabel: 'Case Studies',
          },
          {
            id: 'gnm-y2-pharmacology',
            name: 'Applied Pharmacology for GNM',
            topics: [
              'Routes & dosage calculations',
              'Antibiotics & antimicrobial stewardship',
              'Bronchodilators & diuretics',
              'Insulin & oral hypoglycemics',
              'Emergency resuscitation drugs',
            ],
            overview:
              'Focuses on safe bedside drug administration, dosage math, high-alert drug monitoring, and adverse reaction recognition.',
            clinicalFocus:
              'Checking apical pulse before Digoxin, potassium monitoring with Furosemide, and anaphylaxis readiness.',
            examVivaFocus: [
              'Calculate IV drip rates (drops/min) and pediatric weight-based doses.',
              'List nursing precautions for insulin, heparin, and loop diuretics.',
            ],
            diagramKind: 'medication-safety',
            linkedCourseId: 'nur-08',
            starterLessonId: 'nur-08-m1-l1',
            recommendedTab: 'drug-reference',
            recommendedTabLabel: 'Drug Reference',
          },
          {
            id: 'gnm-y2-pediatrics',
            name: 'Child Health Nursing (Pediatrics)',
            topics: [
              'Newborn APGAR & thermal care',
              'Growth & developmental milestones',
              'IMNCI & pediatric dehydration',
              'National immunization schedule',
              'Pediatric respiratory & febrile care',
            ],
            overview:
              'Develops competence in neonatal resuscitation, growth monitoring, childhood immunization, and pediatric fluid resuscitation.',
            clinicalFocus:
              'Kangaroo Mother Care (KMC), ORS/IV rehydration in acute gastroenteritis, and cold-chain vaccine storage.',
            examVivaFocus: [
              'Score a newborn using the 5 APGAR parameters.',
              'Recite the National Immunization Schedule from birth to 5 years.',
            ],
            diagramKind: 'pediatric-growth',
            linkedCourseId: 'nur-11',
            starterLessonId: 'nur-11-m1-l1',
            recommendedTab: 'cheatsheets',
            recommendedTabLabel: 'Cheatsheets',
          },
          {
            id: 'gnm-y2-psychiatry',
            name: 'Mental Health & Psychiatric Nursing',
            topics: [
              'Therapeutic nurse-patient communication',
              'Depression & suicide risk assessment',
              'Schizophrenia & psychosis care',
              'Substance use & withdrawal care',
            ],
            overview:
              'Builds therapeutic communication, safety observation, and de-escalation skills for inpatient and community mental health.',
            clinicalFocus:
              'Conducting Mental Status Examination (MSE) and maintaining ligature-safe ward environments.',
            examVivaFocus: [
              'List the components of a Mental Status Examination (MSE).',
              'Explain therapeutic vs non-therapeutic communication techniques.',
            ],
            diagramKind: 'mental-health',
            linkedCourseId: 'nur-12',
            starterLessonId: 'nur-12-m1-l1',
            recommendedTab: 'flashcards',
            recommendedTabLabel: 'Flashcards',
          },
        ],
      },
      {
        yearNumber: 3,
        title: 'Year 3',
        levelLabel: 'Midwifery & Ward Practice',
        subtitle:
          'Midwifery & Gynecological Nursing, Community Health Nursing II, Ward Management & Internship',
        subjects: [
          {
            id: 'gnm-y3-midwifery',
            name: 'Midwifery & Gynecological Nursing',
            topics: [
              'Antenatal assessment & Leopold maneuvers',
              'Stages of normal labour & partograph',
              'Active management of 3rd stage (AMTSL)',
              'Postpartum hemorrhage (PPH) emergency',
              'Essential newborn care & breastfeeding',
            ],
            overview:
              'Equips GNM nurses to manage normal pregnancy, plot labour progress on a partograph, and respond rapidly to obstetric emergencies.',
            clinicalFocus:
              'Monitoring fetal heart rate, plotting cervical dilation against the alert/action line, and uterine massage + oxytocin in PPH.',
            examVivaFocus: [
              'Explain the 4 stages of labour and AMTSL steps.',
              'Describe immediate nursing management of postpartum hemorrhage (4 Ts).',
            ],
            diagramKind: 'maternal-labour',
            linkedCourseId: 'nur-10',
            starterLessonId: 'nur-10-m1-l1',
            recommendedTab: 'clinical-labs',
            recommendedTabLabel: 'Clinical Labs',
          },
          {
            id: 'gnm-y3-community-2',
            name: 'Community Health Nursing II & Ward Management',
            topics: [
              'National health programmes (RMNCH+A)',
              'Epidemiological surveillance & outbreak control',
              'Ward inventory, shift handover (ISBAR)',
              'Nursing ethics & legal documentation',
            ],
            overview:
              'Integrates public health programme delivery with safe ward shift leadership, ISBAR handover, and medico-legal charting.',
            clinicalFocus:
              'Executing ISBAR clinical handovers and organizing outreach immunization/antenatal camps.',
            examVivaFocus: [
              'Demonstrate an ISBAR shift handover for an unstable post-op patient.',
              'Explain cold-chain maintenance and vaccine vial monitor (VVM) reading.',
            ],
            diagramKind: 'administration-cycle',
            linkedCourseId: 'nur-15',
            starterLessonId: 'nur-15-m1-l1',
            recommendedTab: 'exams',
            recommendedTabLabel: 'Mock Exams',
          },
        ],
      },
    ],
  },
  ANM: {
    id: 'ANM',
    name: 'ANM (2-Yr Diploma)',
    fullName: 'Auxiliary Nurse Midwife (2-Year Community & Maternal Diploma)',
    duration: '2 Years',
    subtitle:
      'Primary healthcare, maternal-child health, immunization, nutrition, and foundational anatomy/first-aid diploma.',
    years: [
      {
        yearNumber: 1,
        title: 'Year 1',
        levelLabel: 'Primary Care & Health Promotion',
        subtitle:
          'Community Health Nursing, Health Promotion & Nutrition, Primary Health Care & Anatomy Basics, Child Health',
        subjects: [
          {
            id: 'anm-y1-anatomy-primary',
            name: 'Primary Health Care & Basic Anatomy',
            topics: [
              'Human body systems overview',
              'Skeletal & muscular landmarks for injections',
              'Ankle & calf-pump mobility in home care',
              'Vital signs (Temp, Pulse, Resp, BP)',
              'Infection prevention & sterilization',
              'First aid in burns, bleeding & fractures',
            ],
            overview:
              'Provides foundational anatomy and primary clinical skills for sub-center and community health practice.',
            clinicalFocus:
              'Accurate vital signs, safe IM/SC injection sites, and splint/first-aid stabilization before referral.',
            examVivaFocus: [
              'Identify safe deltoid and vastus lateralis IM injection sites.',
              'Demonstrate basic wound cleaning and splinting for limb fractures.',
            ],
            diagramKind: 'cardiovascular',
            linkedCourseId: 'nur-02',
            starterLessonId: 'nur-02-m1-l1',
            recommendedTab: 'anatomy-explorer',
            recommendedTabLabel: 'Anatomy Explorer',
          },
          {
            id: 'anm-y1-community-nutrition',
            name: 'Community Health & Nutrition',
            topics: [
              'Sub-center & home visit routines',
              'Balanced diet for pregnancy & lactation',
              'Anemia & malnutrition screening',
              'Safe drinking water & sanitation',
              'Communicable disease prevention',
            ],
            overview:
              'Focuses on maternal-child nutrition counseling, iron-folic acid supplementation, and community hygiene.',
            clinicalFocus:
              'Hb estimation, MUAC tape screening, and preparing ORS at home.',
            examVivaFocus: [
              'List iron-rich foods and IFA supplementation schedule in pregnancy.',
              'Explain ORS composition and danger signs in diarrhea.',
            ],
            diagramKind: 'fluid-electrolyte',
            linkedCourseId: 'nur-05',
            starterLessonId: 'nur-05-m1-l1',
            recommendedTab: 'practice',
            recommendedTabLabel: 'Practice Drills',
          },
          {
            id: 'anm-y1-child-health',
            name: 'Child Health & Immunization',
            topics: [
              'Essential newborn care & breastfeeding',
              'National immunization schedule & cold chain',
              'Growth chart plotting',
              'Acute respiratory infection (ARI) recognition',
            ],
            overview:
              'Prepares ANMs to run immunization sessions, plot growth charts, and recognize danger signs in infants.',
            clinicalFocus:
              'Safe vaccine administration (BCG, Pentavalent, MR), VVM check, and early referral of fast breathing.',
            examVivaFocus: [
              'State the route, site, and dose of BCG, OPV, Pentavalent, and Measles-Rubella vaccines.',
              'Identify danger signs requiring urgent referral in a sick infant.',
            ],
            diagramKind: 'pediatric-growth',
            linkedCourseId: 'nur-11',
            starterLessonId: 'nur-11-m1-l1',
            recommendedTab: 'cheatsheets',
            recommendedTabLabel: 'Cheatsheets',
          },
        ],
      },
      {
        yearNumber: 2,
        title: 'Year 2',
        levelLabel: 'Midwifery & Sub-Center Management',
        subtitle:
          'Midwifery & Antenatal Care, Health Centre Management, Emergency Referral & Record Keeping',
        subjects: [
          {
            id: 'anm-y2-midwifery',
            name: 'Midwifery & Maternal Care',
            topics: [
              'Antenatal checkups & high-risk pregnancy',
              'Normal labour & clean delivery practices',
              'Postnatal home visits & breastfeeding',
              'Family planning & spacing methods',
            ],
            overview:
              'Trains ANMs in antenatal screening, identifying high-risk pregnancies (preeclampsia, severe anemia), safe delivery, and postnatal care.',
            clinicalFocus:
              'BP & urine protein screening, recognizing eclampsia/PPH danger signs, and timely referral.',
            examVivaFocus: [
              'List 5 high-risk pregnancy warning signs requiring specialist referral.',
              'Explain the 5 cleans of safe delivery and immediate newborn warmth.',
            ],
            diagramKind: 'maternal-labour',
            linkedCourseId: 'nur-10',
            starterLessonId: 'nur-10-m1-l1',
            recommendedTab: 'clinical-labs',
            recommendedTabLabel: 'Clinical Labs',
          },
          {
            id: 'anm-y2-management',
            name: 'Health Centre Management',
            topics: [
              'Sub-center drug kit & stock registers',
              'ASHA & Anganwadi coordination',
              'Birth/death & immunization registers',
              'Community outbreak reporting',
            ],
            overview:
              'Covers primary health sub-center organization, essential medicine inventory, and community health team coordination.',
            clinicalFocus:
              'Maintaining vaccine stock registers, coordinating Village Health & Nutrition Days (VHND).',
            examVivaFocus: [
              'Describe ANM duties during a Village Health & Nutrition Day (VHND).',
              'Explain essential drugs carried in an ANM sub-center kit.',
            ],
            diagramKind: 'nursing-process',
            linkedCourseId: 'nur-04',
            starterLessonId: 'nur-04-m1-l1',
            recommendedTab: 'exams',
            recommendedTabLabel: 'Mock Exams',
          },
        ],
      },
    ],
  },
};
