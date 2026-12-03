import { Cheatsheet, Flashcard } from '../types/education';

export const FLASHCARDS: Flashcard[] = [
  // 1. Medical Terminology (10)
  { id: 'fc-01', category: 'Medical Terminology', front: 'Tachypnea vs Bradypnea', back: 'Tachypnea: adult RR >20 breaths/min. Bradypnea: adult RR <12 breaths/min.', clinicalTip: 'Count respirations quietly for 30–60s without telling the patient so breathing stays natural.' },
  { id: 'fc-02', category: 'Medical Terminology', front: 'Orthopnea', back: 'Shortness of breath while lying flat (supine) that improves when sitting upright or propped on pillows.', clinicalTip: 'Document pillow count (e.g., "3-pillow orthopnea") — classic left-sided heart failure cue.' },
  { id: 'fc-03', category: 'Medical Terminology', front: 'Diaphoresis', back: 'Profuse, abnormal sweating often associated with acute MI, hypoglycemia, shock, or fever defervescence.', clinicalTip: 'Cold clammy diaphoresis with chest pain or shakiness demands immediate ECG or blood glucose check.' },
  { id: 'fc-04', category: 'Medical Terminology', front: 'Oliguria vs Anuria', back: 'Oliguria: adult urine output <30 mL/hr (<400 mL/24h). Anuria: <100 mL/24h (virtually zero output).', clinicalTip: 'Escalate <30 mL/hr for 2 consecutive hours immediately to catch early shock or AKI.' },
  { id: 'fc-05', category: 'Medical Terminology', front: 'Hemoptysis vs Hematemesis', back: 'Hemoptysis: coughing up bright frothy blood from airways/lungs. Hematemesis: vomiting dark coffee-ground or red blood from upper GI.', clinicalTip: 'Airway patency takes immediate priority in both presentations.' },
  { id: 'fc-06', category: 'Medical Terminology', front: 'Cyanosis (Central vs Peripheral)', back: 'Bluish discoloration from >5 g/dL deoxygenated hemoglobin. Central (lips/tongue) = systemic hypoxemia; Peripheral (nailbeds) = cold/vasoconstriction.', clinicalTip: 'Assess central cyanosis on oral mucosa/tongue in all skin tones.' },
  { id: 'fc-07', category: 'Medical Terminology', front: 'Melena', back: 'Black, tarry, sticky, foul-smelling stool indicating digested blood from an upper gastrointestinal bleed.', clinicalTip: 'Distinguish from harmless dark-green/black stool caused by oral iron or bismuth.' },
  { id: 'fc-08', category: 'Medical Terminology', front: 'Atelectasis', back: 'Partial or complete collapse of alveoli reducing gas-exchange surface area, common 24–48h post-surgery.', clinicalTip: 'Prevent with incentive spirometry, deep breathing, coughing, and early ambulation.' },
  { id: 'fc-09', category: 'Medical Terminology', front: 'Ischemia vs Infarction', back: 'Ischemia: reversible oxygen shortage to tissue. Infarction: irreversible cellular necrosis caused by prolonged ischemia.', clinicalTip: 'Rapid recognition during ischemia (e.g., acute stroke/STEMI) saves tissue before infarction.' },
  { id: 'fc-10', category: 'Medical Terminology', front: 'Anasarca', back: 'Severe, generalized whole-body interstitial fluid edema seen in nephrotic syndrome, cirrhosis, or advanced heart failure.', clinicalTip: 'Track daily morning weights and protect fragile edematous skin from shear injury.' },

  // 2. Anatomy (10)
  { id: 'fc-11', category: 'Anatomy', front: 'Angle of Louis (Sternal Angle)', back: 'Bony ridge joining manubrium and sternal body directly level with the 2nd costal cartilage/rib.', clinicalTip: 'Use this landmark to count intercostal spaces accurately for heart valve auscultation and ECG leads.' },
  { id: 'fc-12', category: 'Anatomy', front: 'Heart Valve Auscultation Sites (APE To Man)', back: 'Aortic (2nd R ICS), Pulmonic (2nd L ICS), Erb’s (3rd L ICS), Tricuspid (4th L ICS), Mitral/Apical (5th L ICS midclavicular).', clinicalTip: 'Auscultate the Mitral/Apical site for 60 full seconds prior to giving digoxin.' },
  { id: 'fc-13', category: 'Anatomy', front: 'Ventrogluteal IM Landmarks', back: 'Palm on greater trochanter, index finger on anterior superior iliac spine (ASIS), middle finger fanned to iliac crest—inject in the V triangle.', clinicalTip: 'Safest adult deep IM site, far from the sciatic nerve and major gluteal vessels.' },
  { id: 'fc-14', category: 'Anatomy', front: 'Cranial Nerves IX & X', back: 'Glossopharyngeal (IX) and Vagus (X): coordinate pharyngeal sensation, gag reflex, voice, and safe swallowing.', clinicalTip: 'Impairment creates high silent aspiration risk—always verify swallow safety in stroke.' },
  { id: 'fc-15', category: 'Anatomy', front: 'Phlebostatic Axis', back: '4th intercostal space at the mid-axillary line — external anatomical reference level of the right atrium.', clinicalTip: 'Level and zero arterial lines and CVP transducers here to avoid false pressure readings.' },
  { id: 'fc-16', category: 'Anatomy', front: 'Pulmonary Surfactant Source & Action', back: 'Secreted by Type II alveolar pneumocytes; lowers surface tension to keep alveoli open at end-expiration.', clinicalTip: 'Deficiency in preterm infants (<34 wks) causes Neonatal Respiratory Distress Syndrome.' },
  { id: 'fc-17', category: 'Anatomy', front: 'Coronary Artery Filling Phase', back: 'Myocardial coronary arteries receive ~80% of their blood flow during VENTRICULAR DIASTOLE.', clinicalTip: 'Severe tachycardia shortens diastole rapidly and can provoke angina/ischemia.' },
  { id: 'fc-18', category: 'Anatomy', front: 'Right vs Left Main Bronchus', back: 'Right main bronchus is shorter, wider, and more vertical than the left.', clinicalTip: 'Aspirated objects and misplaced deep endotracheal tubes preferentially enter the right mainstem.' },
  { id: 'fc-19', category: 'Anatomy', front: 'Anterior vs Posterior Fontanelle Closure', back: 'Posterior triangle closes by 2–3 months; Anterior diamond closes by 12–18 months.', clinicalTip: 'Sunken = dehydration; tense bulging while calm = elevated intracranial pressure/meningitis.' },
  { id: 'fc-20', category: 'Anatomy', front: 'McBurney’s Point', back: 'One-third of the distance from the right anterior superior iliac spine (ASIS) to the umbilicus in the RLQ.', clinicalTip: 'Classic localized tenderness site in acute appendicitis.' },

  // 3. Pharmacology (10)
  { id: 'fc-21', category: 'Pharmacology', front: 'Heparin vs Warfarin Labs & Antidotes', back: 'Heparin → monitor aPTT, antidote Protamine Sulfate. Warfarin → monitor PT/INR (2–3), antidote Vitamin K.', clinicalTip: 'Monitor platelets on heparin for Heparin-Induced Thrombocytopenia (HIT).' },
  { id: 'fc-22', category: 'Pharmacology', front: 'Acetaminophen Antidote', back: 'N-acetylcysteine (NAC) — replenishes hepatic glutathione to neutralize toxic NAPQI.', clinicalTip: 'Always sum total daily acetaminophen across prescription and OTC combination pills.' },
  { id: 'fc-23', category: 'Pharmacology', front: 'Opioid Antidote & Key Caution', back: 'Naloxone rapidly reverses opioid respiratory depression, but has a shorter half-life (30–60 min) than many opioids.', clinicalTip: 'Monitor continuously after naloxone rescue in case renarcotization recurs.' },
  { id: 'fc-24', category: 'Pharmacology', front: 'Magnesium Sulfate Toxicity & Antidote', back: 'Early sign: loss of patellar deep tendon reflexes (DTRs), RR <12/min, urine <30 mL/hr. Antidote: IV Calcium Gluconate.', clinicalTip: 'Always keep IV calcium gluconate ready at bedside during preeclampsia infusions.' },
  { id: 'fc-25', category: 'Pharmacology', front: 'Digoxin Therapeutic & Toxicity Cues', back: 'Check 60-sec apical pulse (hold <60 bpm adults) and serum K+. Toxicity: nausea, anorexia, bradycardia, yellow-green halos.', clinicalTip: 'Hypokalemia from loop diuretics strongly precipitates digoxin toxicity.' },
  { id: 'fc-26', category: 'Pharmacology', front: 'Lithium Therapeutic Range & Fluid Rule', back: 'Narrow range: 0.6–1.2 mEq/L (>1.5 toxic: coarse tremor, vomiting, ataxia). Maintain steady hydration and normal sodium intake.', clinicalTip: 'Dehydration, low-salt diets, and NSAIDs spike lithium to toxic levels.' },
  { id: 'fc-27', category: 'Pharmacology', front: 'ISMP High-Alert "PINCH" Drugs', back: 'Potassium (IV), Insulin, Narcotics/Opioids, Chemotherapy, Heparin/Anticoagulants.', clinicalTip: 'Never IV-push undiluted KCl; independently double-check high-alert infusions.' },
  { id: 'fc-28', category: 'Pharmacology', front: 'Only Insulin Given Intravenously', back: 'Regular (short-acting, clear) insulin is the ONLY standard insulin approved for IV administration.', clinicalTip: 'Verify serum potassium before starting IV insulin in DKA.' },
  { id: 'fc-29', category: 'Pharmacology', front: 'Inhaled Corticosteroid (ICS) Rule', back: 'Rinse mouth thoroughly with water and spit after EVERY ICS inhalation (budesonide/fluticasone).', clinicalTip: 'Prevents oropharyngeal candidiasis (oral thrush) and hoarseness.' },
  { id: 'fc-30', category: 'Pharmacology', front: 'ACE Inhibitor Life-Threatening Adverse Effect', back: 'Angioedema (rapid swelling of lips, tongue, face, or throat) — hold drug immediately and protect airway.', clinicalTip: 'Also monitor for dry cough, hyperkalemia, and strict contraindication in pregnancy.' },

  // 4. Nursing Procedures (10)
  { id: 'fc-31', category: 'Nursing Procedures', front: 'PPE Donning vs Doffing Order', back: 'Don: Hand hygiene → Gown → Mask/Eye → Gloves. Doff: Gloves → Eye → Gown → Mask (outside airborne room) → Hand hygiene.', clinicalTip: 'Remove the most heavily contaminated item (gloves) first during doffing.' },
  { id: 'fc-32', category: 'Nursing Procedures', front: 'WHO Five Moments for Hand Hygiene', back: '1. Before patient, 2. Before aseptic task, 3. After body fluid exposure, 4. After patient, 5. After patient surroundings.', clinicalTip: 'Use soap & water (not alcohol gel alone) for visible soil or C. difficile spores.' },
  { id: 'fc-33', category: 'Nursing Procedures', front: 'NG Feeding Tube Gold-Standard Placement Check', back: 'Radiographic X-ray confirming distal tip in stomach/duodenum before first feeding; keep HOB 30–45°.', clinicalTip: 'NEVER rely on the outdated air-injection "whoosh" auscultation test.' },
  { id: 'fc-34', category: 'Nursing Procedures', front: 'Abdominal Physical Exam Sequence', back: 'Inspection → Auscultation → Percussion → Palpation (auscultate BEFORE palpating!).', clinicalTip: 'Palpating first stimulates artificial peristalsis and alters true bowel sounds.' },
  { id: 'fc-35', category: 'Nursing Procedures', front: 'Injection Angles by Route', back: 'Intradermal (ID): 10–15° (wheal). Subcutaneous (SC): 45–90°. Intramuscular (IM): 90°.', clinicalTip: 'Never massage subcutaneous heparin or enoxaparin injection sites (causes bruising/hematoma).' },
  { id: 'fc-36', category: 'Nursing Procedures', front: 'Dislodged Chest Tube Emergency Action', back: 'Apply sterile gauze taped on THREE sides immediately over the chest opening (flutter valve) and summon urgent help.', clinicalTip: 'Taping all 4 sides tightly risks tension pneumothorax; never reinsert the old tube.' },
  { id: 'fc-37', category: 'Nursing Procedures', front: 'Abdominal Wound Evisceration Action', back: 'Cover exposed viscera immediately with sterile normal-saline-moistened gauze, place supine with knees flexed, and call surgery STAT.', clinicalTip: 'NEVER push protruding organs back inside the abdomen.' },
  { id: 'fc-38', category: 'Nursing Procedures', front: 'Endotracheal Suctioning Duration Limit', back: 'Pre-oxygenate; limit each suction pass to ≤10–15 seconds applying negative suction ONLY during catheter withdrawal.', clinicalTip: 'Prolonged suctioning causes severe hypoxia, mucosal trauma, and vagal bradycardia.' },
  { id: 'fc-39', category: 'Nursing Procedures', front: 'Biomedical Waste Color Codes', back: 'Yellow: anatomical/blood-soaked gauze. Red: contaminated recyclable plastics (IV tubing). White: metal sharps/needles. Blue: glassware.', clinicalTip: 'Segregate strictly at the point of generation; never recap needles.' },
  { id: 'fc-40', category: 'Nursing Procedures', front: 'Transfusion Reaction First Action', back: 'STOP transfusion immediately, keep vein open with NEW normal saline tubing, assess vitals/airway, and notify provider + blood bank.', clinicalTip: 'Never flush remaining blood sitting inside the tubing into the patient.' },

  // 5. Disease Conditions (10)
  { id: 'fc-41', category: 'Disease Conditions', front: 'Cushing’s Triad (Late Elevated ICP)', back: 'Hypertension with widening pulse pressure, bradycardia, and irregular respirations (Cheyne-Stokes).', clinicalTip: 'Late ominous sign of brainstem herniation requiring immediate neurosurgical emergency response.' },
  { id: 'fc-42', category: 'Disease Conditions', front: 'Beck’s Triad (Cardiac Tamponade)', back: 'Hypotension, jugular venous distension (JVD), and muffled/distant heart sounds.', clinicalTip: 'Pericardial fluid compresses heart chambers—prepare for emergent pericardiocentesis.' },
  { id: 'fc-43', category: 'Disease Conditions', front: 'Autonomic Dysreflexia (T6+ SCI)', back: 'Sudden severe hypertension, pounding headache, flushing above injury, bradycardia — usually triggered by full bladder/kinked Foley.', clinicalTip: 'FIRST action: sit patient upright at 90°, then immediately check/relieve bladder obstruction.' },
  { id: 'fc-44', category: 'Disease Conditions', front: 'Acute Compartment Syndrome Earliest Sign', back: 'Severe escalating pain out of proportion to injury, worsened by passive stretch and unrelieved by opioids.', clinicalTip: 'Pulselessness is a LATE sign; keep limb at heart level (NO ice, NO high elevation) and alert surgery.' },
  { id: 'fc-45', category: 'Disease Conditions', front: 'Placenta Previa vs Abruption', back: 'Previa: painless bright-red bleeding, soft uterus (NO digital vaginal exam!). Abruption: painful dark bleeding, rigid board-like uterus.', clinicalTip: 'Both threaten maternal shock and fetal hypoxia—establish large-bore IVs immediately.' },
  { id: 'fc-46', category: 'Disease Conditions', front: 'Hypoglycemia 15-15 Rule', back: 'For conscious patient with BG <70 mg/dL: give 15 g fast-acting carb (juice/glucose tabs), recheck BG in 15 min, repeat if still <70.', clinicalTip: 'If unconscious or unable to swallow safely, give IV dextrose or IM glucagon—NEVER oral liquids.' },
  { id: 'fc-47', category: 'Disease Conditions', front: 'VEAL CHOP (Fetal Heart Rate Decelerations)', back: 'Variable = Cord compression; Early = Head compression; Accelerations = Okay; Late = Placental insufficiency.', clinicalTip: 'For Late decelerations: turn left lateral, stop oxytocin, give IV bolus, notify provider.' },
  { id: 'fc-48', category: 'Disease Conditions', front: 'Tetralogy of Fallot "Tet Spell" Rescue', back: 'Immediately place infant/child in KNEE-CHEST position while calming and giving oxygen.', clinicalTip: 'Knee-chest raises systemic resistance to push more blood through the lungs.' },
  { id: 'fc-49', category: 'Disease Conditions', front: 'Neuroleptic Malignant Syndrome (NMS)', back: 'Antipsychotic emergency: high fever, severe "lead-pipe" rigidity, autonomic instability, elevated CK.', clinicalTip: 'STOP antipsychotic immediately and mobilize urgent cooling/ICU support.' },
  { id: 'fc-50', category: 'Disease Conditions', front: 'Delirium vs Dementia', back: 'Delirium: acute onset (hours/days), fluctuating attention, usually reversible medical cause. Dementia: gradual chronic decline over months/years.', clinicalTip: 'Always check SpO2, glucose, infection, and new drugs first when an older adult gets suddenly confused.' },

  // 6. Clinical Abbreviations (10)
  { id: 'fc-51', category: 'Clinical Abbreviations', front: 'SBAR', back: 'Situation, Background, Assessment, Recommendation — standardized clinical handover and escalation framework.', clinicalTip: 'Have current vitals, allergies, and recent labs ready in front of you before calling.' },
  { id: 'fc-52', category: 'Clinical Abbreviations', front: 'ADPIE', back: 'Assessment, Diagnosis, Planning, Implementation, Evaluation — the five iterative phases of the nursing process.', clinicalTip: 'Evaluation loops continuously back into fresh Assessment.' },
  { id: 'fc-53', category: 'Clinical Abbreviations', front: 'NPO', back: 'Nil Per Os (nothing by mouth — no food, water, or oral pills unless explicitly cleared).', clinicalTip: 'Mandatory before general anesthesia and in acute stroke until dysphagia screen passes.' },
  { id: 'fc-54', category: 'Clinical Abbreviations', front: 'ABG / SpO2 / FiO2', back: 'Arterial Blood Gas / Peripheral Capillary Oxygen Saturation / Fraction of Inspired Oxygen (room air = 21%).', clinicalTip: 'Always document BOTH the SpO2 value AND the oxygen device/flow rate delivering it.' },
  { id: 'fc-55', category: 'Clinical Abbreviations', front: 'PRN / STAT / BID / TID', back: 'PRN = as needed; STAT = immediately; BID = twice daily; TID = three times daily.', clinicalTip: 'Avoid Joint Commission "Do Not Use" abbreviations like U (write "units"), QD (write "daily"), and MS (write "morphine sulfate").' },
  { id: 'fc-56', category: 'Clinical Abbreviations', front: 'GCS', back: 'Glasgow Coma Scale (3–15): Eye opening (4), Verbal response (5), Motor response (6).', clinicalTip: 'GCS ≤8 ("8 intubate") indicates severe coma with compromised airway protection.' },
  { id: 'fc-57', category: 'Clinical Abbreviations', front: 'APGAR', back: 'Appearance, Pulse, Grimace, Activity, Respiration — scored at 1 and 5 minutes after birth (max 10).', clinicalTip: 'Never delay neonatal resuscitation waiting for the 1-minute APGAR score.' },
  { id: 'fc-58', category: 'Clinical Abbreviations', front: 'MAP', back: 'Mean Arterial Pressure = (SBP + 2 × DBP) ÷ 3. Minimum organ perfusion target in critical care is ≥65 mmHg.', clinicalTip: 'Diastole lasts twice as long as systole at rest, which is why DBP carries double weight.' },
  { id: 'fc-59', category: 'Clinical Abbreviations', front: 'CAUTI / CLABSI / VAP / SSI', back: 'Catheter-Associated UTI / Central Line-Associated Bloodstream Infection / Ventilator-Associated Pneumonia / Surgical Site Infection.', clinicalTip: 'Daily review for earliest removal of Foley catheters and central lines is the #1 prevention driver.' },
  { id: 'fc-60', category: 'Clinical Abbreviations', front: 'ROSC / PEA / VF / pVT', back: 'Return of Spontaneous Circulation / Pulseless Electrical Activity / Ventricular Fibrillation / Pulseless Ventricular Tachycardia.', clinicalTip: 'VF and pVT are shockable; Asystole and PEA are non-shockable (CPR + epinephrine + H’s & T’s).' },
];

export const CHEATSHEETS: Cheatsheet[] = [
  {
    id: 'cs-vital-signs',
    title: 'Vital Signs Quick Reference (Adult & Pediatric)',
    category: 'Patient Assessment',
    summary: 'Authoritative resting reference ranges across lifespans plus key critical escalation cues.',
    safetyNote: 'Always trend values over time and treat the patient clinically—never rely on a single isolated monitor number.',
    sections: [
      {
        heading: 'Normal Resting Ranges by Age Group',
        rows: [
          { label: 'Newborn (0–28 days)', value: 'HR 100–160 | RR 30–60 | BP 65–85/45–55 | Temp 36.5–37.5°C', note: 'Prevent cold stress; hypothermia signals sepsis.' },
          { label: 'Infant (1–12 months)', value: 'HR 100–150 | RR 30–50 | BP 75–100/50–65 | SpO2 ≥95%', note: 'IMNCI fast breathing cutoff: ≥50/min (2–12 mo).' },
          { label: 'Toddler (1–3 years)', value: 'HR 90–140 | RR 24–40 | BP 85–105/50–65 | SpO2 ≥95%', note: 'Hypotension is a LATE sign of pediatric shock.' },
          { label: 'School Age (6–12 years)', value: 'HR 70–115 | RR 18–26 | BP 95–115/60–75 | SpO2 ≥95%', note: 'Count respirations before invasive ear/throat exam.' },
          { label: 'Healthy Adult', value: 'HR 60–100 | RR 12–20 | BP <120/80 | Temp 36.5–37.5°C | SpO2 95–100%', note: 'COPD chronic CO2 retainers target SpO2 88–92%.' },
        ],
      },
      {
        heading: 'Derived Hemodynamic Benchmarks',
        rows: [
          { label: 'Mean Arterial Pressure (MAP)', value: '(SBP + 2 × DBP) ÷ 3', note: 'Target ≥65 mmHg for adequate cerebral/renal perfusion.' },
          { label: 'Minimum Adult Urine Output', value: '≥30 mL/hr (≥0.5 mL/kg/hr)', note: 'Pediatric target ≥1–2 mL/kg/hr.' },
          { label: 'Normal ABG Panel', value: 'pH 7.35–7.45 | PaCO2 35–45 | HCO3 22–26', note: 'ROME: Respiratory Opposite, Metabolic Equal.' },
        ],
      },
    ],
  },
  {
    id: 'cs-nursing-assessment',
    title: 'Systematic Nursing Assessment & Scales',
    category: 'Clinical Reasoning',
    summary: 'Head-to-toe physical exam rules, pain scales, GCS, Braden skin scoring, and cranial nerve safety.',
    safetyNote: 'Abdominal exam ALWAYS follows Inspection → Auscultation → Percussion → Palpation.',
    sections: [
      {
        heading: 'Core Bedside Assessment Frameworks',
        rows: [
          { label: 'Pain History (PQRSTU)', value: 'Provoking, Quality, Region, Severity, Timing, Understanding', note: 'Self-report is the gold standard in communicative adults.' },
          { label: 'Pediatric/Non-Verbal Pain', value: 'FLACC (Face, Legs, Activity, Cry, Consolability)', note: 'Wong-Baker FACES for ages 3+; NRS 0–10 for ages 8+.' },
          { label: 'Glasgow Coma Scale (GCS)', value: 'Eye (1–4) + Verbal (1–5) + Motor (1–6) = 3 to 15', note: 'GCS ≤8 signals severe coma and airway compromise.' },
          { label: 'Braden Pressure Risk', value: '6–23 scale (≤12 High Risk; ≤9 Very High Risk)', note: 'Lower score = higher pressure injury risk; turn q2h.' },
          { label: 'Postpartum (BUBBLE-HE)', value: 'Breasts, Uterus, Bladder, Bowel, Lochia, Episiotomy, Legs, Emotion', note: 'Fundus involutes ~1 cm/day downward from umbilicus.' },
        ],
      },
    ],
  },
  {
    id: 'cs-infection-control',
    title: 'Infection Control, Isolation & BMW Guide',
    category: 'Infection Prevention',
    summary: 'Transmission-based PPE matrix, Spaulding sterilization tiers, and color-coded biomedical waste segregation.',
    safetyNote: 'Standard Precautions apply to EVERY patient at ALL times. Never recap used needles.',
    sections: [
      {
        heading: 'Isolation Precautions Matrix',
        rows: [
          { label: 'Contact Precautions', value: 'Gown + Gloves + Dedicated Equipment', note: 'MRSA, VRE, Scabies, C. diff (soap & water + bleach!).' },
          { label: 'Droplet Precautions', value: 'Surgical Mask (within 1–2m) + Patient mask in transport', note: 'Influenza, Pertussis, Meningococcal meningitis, Mumps.' },
          { label: 'Airborne Precautions', value: 'Negative-Pressure AIIR (door shut) + Fit-tested N95', note: 'Pulmonary TB, Measles, Varicella / Disseminated Zoster.' },
          { label: 'Protective Neutropenic', value: 'Positive-Pressure HEPA room + Strict hand hygiene', note: 'No fresh flowers, potted soil, or raw unwashed salads.' },
        ],
      },
      {
        heading: 'Biomedical Waste Color Segregation',
        rows: [
          { label: 'Yellow Bag', value: 'Anatomical waste, blood-soaked cotton/gauze, expired meds', note: 'Incineration / deep burial.' },
          { label: 'Red Bag', value: 'Contaminated recyclable plastics (IV sets, catheters, syringes w/o needle)', note: 'Autoclaving + shredding.' },
          { label: 'White Translucent Box', value: 'Puncture-proof metal sharps (needles, scalpel blades, lancets)', note: 'Never fill beyond 3/4 capacity.' },
          { label: 'Blue Puncture-Proof Box', value: 'Broken/discarded glass vials, ampoules, metallic implants', note: 'Disinfection & glass recycling.' },
        ],
      },
    ],
  },
  {
    id: 'cs-drug-safety',
    title: 'Medication Safety & High-Alert Antidotes',
    category: 'Pharmacology',
    summary: 'Safe medication verification rights, therapeutic drug levels, and emergency reversal agents.',
    safetyNote: 'Educational reference only—verify all institutional protocols and licensed prescriber orders.',
    sections: [
      {
        heading: 'Critical Therapeutic Ranges & Antidotes',
        rows: [
          { label: 'Opioids (Morphine/Fentanyl)', value: 'Antidote: Naloxone', note: 'Watch for renarcotization after 30–60 min.' },
          { label: 'Acetaminophen Overdose', value: 'Antidote: N-Acetylcysteine (NAC)', note: 'Protects hepatocytes against NAPQI toxicity.' },
          { label: 'Unfractionated Heparin', value: 'Lab: aPTT | Antidote: Protamine Sulfate', note: 'Monitor platelets for HIT (>50% drop).' },
          { label: 'Warfarin', value: 'Lab: PT/INR (2.0–3.0) | Antidote: Vitamin K (± PCC)', note: 'Keep dietary Vitamin K consistent daily.' },
          { label: 'Magnesium Sulfate', value: 'Check: Patellar DTRs, RR ≥12, Urine ≥30 | Antidote: IV Calcium Gluconate', note: 'Vanishing knee reflex is earliest toxicity cue.' },
          { label: 'Digoxin', value: 'Range: 0.5–2.0 ng/mL | Antidote: Digoxin Immune Fab', note: 'Check 60s apical HR (<60 hold) and serum K+.' },
          { label: 'Lithium', value: 'Range: 0.6–1.2 mEq/L (>1.5 toxic)', note: 'Maintain hydration and steady dietary sodium.' },
        ],
      },
    ],
  },
  {
    id: 'cs-documentation',
    title: 'Nursing Documentation & SBAR Handover',
    category: 'Clinical Records',
    summary: 'Legal charting standards, ISMP Do-Not-Use abbreviations, and SBAR escalation template.',
    safetyNote: 'Never file "incident report completed" inside the patient’s medical chart; keep quality reports separate.',
    sections: [
      {
        heading: 'SBAR Structured Escalation Checklist',
        rows: [
          { label: 'S — Situation', value: 'Who you are, patient name/bed, and immediate acute problem', note: '"Calling about Mr. X in Bed 4 whose BP dropped to 86/52."' },
          { label: 'B — Background', value: 'Admission diagnosis, surgery/meds, allergies, baseline vitals', note: '"6h post-laparotomy, no allergies, baseline BP was 126/78."' },
          { label: 'A — Assessment', value: 'Current objective vitals, physical exam cues, urine output', note: '"HR 124, saturated bright-red dressing, urine 15 mL last hour."' },
          { label: 'R — Recommendation', value: 'Specific requested action/evaluation + read-back orders', note: '"Please come evaluate STAT; should I draw stat Hb/crossmatch?"' },
        ],
      },
      {
        heading: 'ISMP Error-Prone Notation Rules',
        rows: [
          { label: 'Leading Zeros REQUIRED', value: 'Write 0.5 mg (NEVER .5 mg)', note: 'Prevents 10x overdose (.5 misread as 5).' },
          { label: 'Trailing Zeros BANNED', value: 'Write 5 mg (NEVER 5.0 mg)', note: 'Prevents 10x overdose (5.0 misread as 50).' },
          { label: 'Write Out Full Words', value: 'Write "units", "daily", "morphine sulfate"', note: 'Avoid U, IU, QD, QOD, MS, MSO4.' },
        ],
      },
    ],
  },
  {
    id: 'cs-dosage-formulas',
    title: 'Dosage & IV Drip Calculation Formulas',
    category: 'Clinical Mathematics',
    summary: 'Core conversion equivalents, tablet/liquid dosing, IV pump rates, manual gravity drips, and weight-based formulas.',
    safetyNote: 'Always convert both numerator and denominator to the EXACT SAME UNIT before dividing, and use kilograms ONLY for weight-based math.',
    sections: [
      {
        heading: 'Core Clinical Formulas',
        rows: [
          { label: 'Basic Oral / Liquid Dose', value: '(Desired Dose ÷ Dose on Hand) × Quantity (mL or tab)', note: 'Example: (500 mg ÷ 250 mg) × 5 mL = 10 mL.' },
          { label: 'IV Pump Rate (mL/hr)', value: 'Total Volume (mL) ÷ Total Time (hours)', note: 'Example: 1000 mL ÷ 8 hr = 125 mL/hr.' },
          { label: 'Manual IV Drip (gtt/min)', value: '(Volume mL × Drop Factor gtt/mL) ÷ Time (minutes)', note: 'Microdrip = 60 gtt/mL (gtt/min equals mL/hr!).' },
          { label: 'Weight-Based Dose', value: 'Ordered Dose (mg/kg) × Weight (kg)', note: 'Convert pounds to kg: kg = lbs ÷ 2.2.' },
          { label: 'Parkland Burn 24h LR', value: '4 mL × Weight (kg) × %TBSA burned', note: 'Infuse 1st half in 8h from TIME OF BURN; 2nd half over next 16h.' },
        ],
      },
      {
        heading: 'Metric Conversion Equivalents',
        rows: [
          { label: 'Mass Conversions', value: '1 g = 1,000 mg | 1 mg = 1,000 mcg | 1 kg = 2.2 lb', note: 'Move decimal 3 places left/right per 1,000.' },
          { label: 'Volume Conversions', value: '1 L = 1,000 mL | 1 tsp = 5 mL | 1 tbsp = 15 mL | 1 oz = 30 mL', note: 'Always measure pediatric liquids in mL oral syringes.' },
        ],
      },
    ],
  },
];
