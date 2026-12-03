import React, { useState } from 'react';
import { DiagramKind } from '../../types/education';

interface DiagramNode {
  id: string;
  label: string;
  short: string;
  x: number;
  y: number;
  detail: string;
}

interface DiagramSpec {
  title: string;
  subtitle: string;
  nodes: DiagramNode[];
  edges: [string, string][];
}

const DIAGRAM_SPECS: Record<DiagramKind, DiagramSpec> = {
  'nursing-process': {
    title: 'ADPIE Clinical Nursing Process Cycle',
    subtitle: 'Click any phase to inspect clinical focus and bedside documentation expectations.',
    nodes: [
      { id: 'a', label: '1. Assessment', short: 'Assess', x: 110, y: 70, detail: 'Collect subjective cues (patient history, symptoms) and objective findings (vitals, physical exam, labs).' },
      { id: 'd', label: '2. Diagnosis', short: 'Diagnose', x: 290, y: 70, detail: 'Analyze clinical cues to formulate prioritized nursing diagnoses (actual, risk, or health-promotion).' },
      { id: 'p', label: '3. Planning', short: 'Plan', x: 470, y: 70, detail: 'Establish SMART patient-centered outcomes and select evidence-based nursing interventions.' },
      { id: 'i', label: '4. Implementation', short: 'Implement', x: 380, y: 185, detail: 'Deliver safe direct care, administer prescribed therapy, educate patient/family, and document promptly.' },
      { id: 'e', label: '5. Evaluation', short: 'Evaluate', x: 200, y: 185, detail: 'Compare patient response against target outcomes and modify the care plan if clinical status shifts.' },
    ],
    edges: [['a', 'd'], ['d', 'p'], ['p', 'i'], ['i', 'e'], ['e', 'a']],
  },
  cardiovascular: {
    title: 'Cardiopulmonary Blood Flow & Perfusion Loop',
    subtitle: 'Inspect pulmonary oxygenation and systemic oxygen delivery pathways.',
    nodes: [
      { id: 'ra', label: 'Right Atrium / RV', short: 'Right Heart', x: 115, y: 80, detail: 'Receives deoxygenated venous blood from superior/inferior vena cava and pumps to pulmonary artery.' },
      { id: 'lu', label: 'Pulmonary Capillaries', short: 'Lungs', x: 290, y: 45, detail: 'Alveolar-capillary membrane diffuses O2 into hemoglobin and eliminates CO2 during exhalation.' },
      { id: 'la', label: 'Left Atrium / LV', short: 'Left Heart', x: 465, y: 80, detail: 'Thick-walled left ventricle generates systemic arterial pressure (cardiac output = HR × Stroke Volume).' },
      { id: 'sy', label: 'Systemic Organs', short: 'Perfusion', x: 290, y: 195, detail: 'Target MAP ≥ 65 mmHg ensures renal, cerebral, and myocardial oxygen delivery; monitor urine output & cap refill.' },
    ],
    edges: [['ra', 'lu'], ['lu', 'la'], ['la', 'sy'], ['sy', 'ra']],
  },
  respiratory: {
    title: 'Ventilation, Diffusion & Perfusion Cascade',
    subtitle: 'Inspect airway mechanics, alveolar gas exchange, and oxygenation monitoring.',
    nodes: [
      { id: 'aw', label: 'Upper & Lower Airways', short: 'Airway', x: 105, y: 125, detail: 'Warms, humidifies, and filters inspired air; maintain patency via positioning, suctioning, or bronchodilators.' },
      { id: 'al', label: 'Alveoli (Gas Exchange)', short: 'Alveoli', x: 280, y: 65, detail: 'Surfactant reduces surface tension; pulmonary edema or consolidation impairs O2 diffusion.' },
      { id: 'pc', label: 'Capillary Hemoglobin', short: 'SpO2 / PaO2', x: 465, y: 125, detail: 'Normal SpO2 95–100% (88–92% target in selected CO2-retaining COPD patients per physician order).' },
      { id: 'di', label: 'Diaphragm & Mechanics', short: 'Ventilation', x: 280, y: 195, detail: 'Negative intrathoracic pressure drives inspiration; watch for accessory muscle use and rising respiratory rate.' },
    ],
    edges: [['aw', 'al'], ['al', 'pc'], ['di', 'aw'], ['di', 'al']],
  },
  'medication-safety': {
    title: 'Closed-Loop Medication Safety Verification',
    subtitle: 'Three-check verification and Rights of Medication Administration workflow.',
    nodes: [
      { id: 'o', label: 'Prescription & Allergy Check', short: 'Verify Order', x: 100, y: 75, detail: 'Confirm drug name, dose, route, frequency, allergy status, and renal/hepatic contraindications.' },
      { id: 'c', label: 'Dose Calculation & Prep', short: 'Calculate', x: 290, y: 75, detail: 'Compute dose using dimensional analysis; perform independent double-check for high-alert drugs (insulin, heparin, KCl).' },
      { id: 'i', label: '2 Patient Identifiers', short: 'Identify', x: 480, y: 75, detail: 'Verify full name and date of birth / MRN against MAR wristband immediately before bedside administration.' },
      { id: 'a', label: 'Right Route & Time', short: 'Administer', x: 385, y: 190, detail: 'Never leave medications unattended; explain drug purpose and expected effects to the patient.' },
      { id: 'm', label: 'Document & Monitor', short: 'Evaluate', x: 195, y: 190, detail: 'Chart immediately after administration (never before) and reassess therapeutic response and adverse effects.' },
    ],
    edges: [['o', 'c'], ['c', 'i'], ['i', 'a'], ['a', 'm']],
  },
  'infection-chain': {
    title: 'Chain of Infection & Breaking Transmission',
    subtitle: 'Interrupting any link prevents healthcare-associated infection (HAI).',
    nodes: [
      { id: 'ag', label: 'Infectious Agent', short: 'Pathogen', x: 115, y: 65, detail: 'Bacteria, viruses, fungi, or parasites; controlled by targeted antimicrobial stewardship and sterilization.' },
      { id: 're', label: 'Reservoir', short: 'Reservoir', x: 290, y: 45, detail: 'Patients, staff, surfaces, or water; controlled via environmental disinfection and sterile reprocessing.' },
      { id: 'pe', label: 'Portal of Exit', short: 'Exit', x: 465, y: 65, detail: 'Respiratory droplets, wounds, blood, or secretions; contained via dressings and cough etiquette.' },
      { id: 'mt', label: 'Mode of Transmission', short: 'Transmission', x: 465, y: 185, detail: 'Contact, droplet, airborne, or vector; broken primarily by WHO 5 Moments of Hand Hygiene and PPE.' },
      { id: 'en', label: 'Portal of Entry', short: 'Entry', x: 290, y: 205, detail: 'IV lines, urinary catheters, surgical incisions; protected by strict aseptic non-touch technique (ANTT).' },
      { id: 'sh', label: 'Susceptible Host', short: 'Host', x: 115, y: 185, detail: 'Immunocompromised, elderly, neonates; protected via vaccination, nutrition, and early catheter removal.' },
    ],
    edges: [['ag', 're'], ['re', 'pe'], ['pe', 'mt'], ['mt', 'en'], ['en', 'sh'], ['sh', 'ag']],
  },
  'fluid-electrolyte': {
    title: 'Fluid Compartments & Electrolyte Homeostasis',
    subtitle: 'Monitoring intravascular volume, osmolarity, and renal regulation.',
    nodes: [
      { id: 'icf', label: 'Intracellular Fluid (2/3)', short: 'ICF (K+)', x: 115, y: 125, detail: 'Major cation is Potassium (3.5–5.0 mEq/L serum); cellular swelling or shrinkage occurs with sodium shifts.' },
      { id: 'ecf', label: 'Extracellular / Plasma (1/3)', short: 'ECF (Na+)', x: 295, y: 65, detail: 'Major cation is Sodium (135–145 mEq/L); governs plasma osmolarity and circulating blood volume.' },
      { id: 'ren', label: 'Renal & RAAS Control', short: 'Kidneys', x: 475, y: 125, detail: 'ADH conserves water; aldosterone retains Na+ and excretes K+. Minimum adult urine output ≥ 0.5 mL/kg/hr.' },
      { id: 'io', label: 'Intake & Output Balance', short: 'I&O / Weight', x: 295, y: 195, detail: 'Daily weight is the most accurate bedside indicator of fluid balance (1 kg gain ≈ 1 L fluid retention).' },
    ],
    edges: [['icf', 'ecf'], ['ecf', 'ren'], ['ren', 'io'], ['io', 'ecf']],
  },
  'maternal-labour': {
    title: 'Four Stages of Labour & Maternal-Fetal Surveillance',
    subtitle: 'Track cervical dilation, fetal heart rate, delivery, and postpartum hemostasis.',
    nodes: [
      { id: 's1', label: 'Stage 1: Dilation (0–10 cm)', short: 'Stage 1', x: 100, y: 120, detail: 'Latent, active, and transition phases; plot partograph, monitor FHR (110–160 bpm) and contraction frequency.' },
      { id: 's2', label: 'Stage 2: Expulsion', short: 'Stage 2', x: 235, y: 70, detail: 'Full cervical dilation (10 cm) to delivery of the newborn; support maternal pushing and perineal protection.' },
      { id: 's3', label: 'Stage 3: Placental Delivery', short: 'Stage 3', x: 370, y: 120, detail: 'Active management (AMTSL): uterotonic administration, controlled cord traction, inspect placenta completeness.' },
      { id: 's4', label: 'Stage 4: First 1–4 Hrs Recovery', short: 'Stage 4', x: 495, y: 180, detail: 'Critical window for postpartum hemorrhage (PPH); assess uterine fundal tone (firm midline), lochia, and vitals q15min.' },
    ],
    edges: [['s1', 's2'], ['s2', 's3'], ['s3', 's4']],
  },
  'pediatric-growth': {
    title: 'Pediatric Growth, Developmental & Weight-Based Safety',
    subtitle: 'Age-specific physiology, developmental milestones, and mg/kg dosing safety.',
    nodes: [
      { id: 'an', label: 'Anthropometry & Growth', short: 'Growth Curves', x: 115, y: 75, detail: 'Plot weight, length/height, and head circumference on WHO z-score charts to detect faltering early.' },
      { id: 'vs', label: 'Age-Specific Vitals', short: 'Pediatric VS', x: 295, y: 60, detail: 'Children have higher baseline HR/RR and maintain BP until late decompensated shock—tachycardia is an early warning.' },
      { id: 'dv', label: 'Developmental Domains', short: 'Milestones', x: 475, y: 75, detail: 'Screen gross motor, fine motor, language, and social-emotional milestones at every well-child visit.' },
      { id: 'wt', label: 'Weight-Based Dosing (kg)', short: 'mg/kg Safety', x: 295, y: 195, detail: 'Always weigh in kilograms only and verify safe pediatric dose range (mg/kg/day vs mg/kg/dose) before administering.' },
    ],
    edges: [['an', 'vs'], ['vs', 'dv'], ['an', 'wt'], ['wt', 'vs']],
  },
  'mental-health': {
    title: 'Therapeutic Nurse-Patient Relationship & Crisis Care',
    subtitle: 'Peplau interpersonal phases, MSE assessment, and de-escalation principles.',
    nodes: [
      { id: 'or', label: 'Orientation & Trust', short: 'Orientation', x: 110, y: 125, detail: 'Establish clear therapeutic boundaries, confidentiality limits, and calm non-judgmental rapport.' },
      { id: 'ms', label: 'Mental Status & Risk Screen', short: 'MSE & Safety', x: 290, y: 60, detail: 'Evaluate appearance, speech, mood/affect, thought process, perception, insight, and direct suicide/self-harm risk.' },
      { id: 'wk', label: 'Working Phase & Coping', short: 'Working', x: 470, y: 125, detail: 'Use open-ended questions, reflection, active listening, and collaborative safety planning; avoid giving false reassurance.' },
      { id: 'tr', label: 'Termination & Continuity', short: 'Transition', x: 290, y: 195, detail: 'Summarize coping gains, reinforce outpatient follow-up, medication adherence, and crisis helpline resources.' },
    ],
    edges: [['or', 'ms'], ['ms', 'wk'], ['wk', 'tr']],
  },
  'research-design': {
    title: 'Evidence-Based Nursing Practice (EBP) Pipeline',
    subtitle: 'Translating clinical questions (PICOT) into validated bedside protocols.',
    nodes: [
      { id: 'pi', label: 'PICOT Clinical Question', short: 'PICOT', x: 95, y: 120, detail: 'Define Population, Intervention, Comparison, Outcome, and Timeframe to focus literature search.' },
      { id: 'sr', label: 'Systematic Appraisal', short: 'Appraise', x: 235, y: 65, detail: 'Evaluate study hierarchy (RCTs, systematic reviews), sample bias, p-values, and 95% confidence intervals.' },
      { id: 'in', label: 'Clinical Integration', short: 'Integrate', x: 375, y: 120, detail: 'Combine best external evidence with clinical nursing expertise and patient values/preferences.' },
      { id: 'au', label: 'Outcome Audit & Ethics', short: 'Audit', x: 495, y: 185, detail: 'Ensure IRB ethical approval, informed consent, and track unit quality indicators (falls, CLABSI, CAUTI).' },
    ],
    edges: [['pi', 'sr'], ['sr', 'in'], ['in', 'au']],
  },
  'critical-care-ecg': {
    title: 'Cardiac Conduction & Critical Care Monitoring',
    subtitle: 'Correlate ECG waveforms (P-QRS-T) with hemodynamic perfusion and airway priorities.',
    nodes: [
      { id: 'sa', label: 'SA Node → P Wave', short: 'P Wave', x: 100, y: 125, detail: 'Atrial depolarization (60–100 bpm intrinsic pacemaker); absent P waves with irregular rhythm suggest Atrial Fibrillation.' },
      { id: 'av', label: 'AV Delay → PR Interval', short: 'PR (0.12–0.20s)', x: 235, y: 65, detail: 'Allows ventricular filling before contraction; PR > 0.20 s indicates first-degree or progressive AV conduction block.' },
      { id: 'qr', label: 'His-Purkinje → QRS', short: 'QRS (<0.12s)', x: 370, y: 125, detail: 'Ventricular depolarization; wide chaotic rhythms without pulse require immediate high-quality CPR and defibrillation.' },
      { id: 'st', label: 'ST Segment & T Wave', short: 'ST-T', x: 495, y: 185, detail: 'Ventricular repolarization; ST elevation signals acute myocardial injury (STEMI) — escalate immediately.' },
    ],
    edges: [['sa', 'av'], ['av', 'qr'], ['qr', 'st']],
  },
  'administration-cycle': {
    title: 'Nursing Management & Quality Improvement Cycle',
    subtitle: 'Safe staffing, delegation accountability, and continuous clinical quality.',
    nodes: [
      { id: 'pl', label: 'Planning & Staffing', short: 'Plan & Staff', x: 115, y: 75, detail: 'Align nurse-to-patient ratios with patient acuity, skill mix, and unit workload standards.' },
      { id: 'dl', label: '5 Rights of Delegation', short: 'Delegate', x: 295, y: 55, detail: 'Right task, circumstance, person, direction, and supervision. RN retains accountability for assessment & evaluation.' },
      { id: 'ed', label: 'Competency & Education', short: 'Educate', x: 475, y: 75, detail: 'Structured orientation, simulation drills, and continuing clinical education strengthen bedside safety.' },
      { id: 'qi', label: 'PDSA Quality Audit', short: 'Quality (PDSA)', x: 295, y: 195, detail: 'Plan-Do-Study-Act cycles and non-punitive incident reporting turn near-misses into system safeguards.' },
    ],
    edges: [['pl', 'dl'], ['dl', 'ed'], ['ed', 'qi'], ['qi', 'pl']],
  },
  'system-architecture': {
    title: 'Distributed Request Path & Resilience Architecture',
    subtitle: 'Inspect how traffic scales across edge, stateless compute, cache, and storage tiers.',
    nodes: [
      { id: 'cl', label: 'Clients & Edge CDN', short: 'Edge / CDN', x: 95, y: 125, detail: 'Terminates TLS close to users and caches static or cacheable read payloads to cut origin load.' },
      { id: 'lb', label: 'L7 Load Balancer', short: 'Load Balancer', x: 230, y: 70, detail: 'Distributes requests across healthy stateless replicas using health checks and circuit breakers.' },
      { id: 'ca', label: 'In-Memory Cache', short: 'Redis Cache', x: 375, y: 65, detail: 'Serves hot reads in sub-millisecond latency with TTLs and stampede protection.' },
      { id: 'db', label: 'Partitioned Database', short: 'Sharded DB', x: 485, y: 145, detail: 'Primary-replica replication for durability and read scaling; consistent hashing partitions write throughput.' },
      { id: 'mq', label: 'Async Event Queue', short: 'Message Queue', x: 290, y: 195, detail: 'Decouples slow background tasks with idempotent consumers and dead-letter queues.' },
    ],
    edges: [['cl', 'lb'], ['lb', 'ca'], ['ca', 'db'], ['lb', 'mq'], ['mq', 'db']],
  },
};

interface ClinicalDiagramProps {
  kind: DiagramKind;
  caption?: string;
}

export const ClinicalDiagram: React.FC<ClinicalDiagramProps> = ({ kind, caption }) => {
  const spec = DIAGRAM_SPECS[kind] || DIAGRAM_SPECS['nursing-process'];
  const [selectedId, setSelectedId] = useState<string>(spec.nodes[0].id);

  const selectedNode = spec.nodes.find((n) => n.id === selectedId) || spec.nodes[0];

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 bg-white dark:bg-slate-900">
        <div>
          <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{spec.title}</h4>
          <p className="text-xs text-slate-500 dark:text-slate-400">{spec.subtitle}</p>
        </div>
        <span className="text-xs font-mono text-teal-700 dark:text-teal-400">Interactive Diagram</span>
      </div>

      <div className="p-4">
        <svg
          viewBox="0 0 580 250"
          className="w-full h-auto max-h-64 select-none"
          role="img"
          aria-label={spec.title}
        >
          <defs>
            <marker
              id={`arrow-${kind}`}
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-600" />
            </marker>
          </defs>

          {/* Subtle grid */}
          <pattern id={`grid-${kind}`} width="24" height="24" patternUnits="userSpaceOnUse">
            <path
              d="M 24 0 L 0 0 0 24"
              fill="none"
              className="stroke-slate-200/60 dark:stroke-slate-800/70"
              strokeWidth="0.75"
            />
          </pattern>
          <rect width="580" height="250" fill={`url(#grid-${kind})`} rx="8" />

          {/* Edges */}
          {spec.edges.map(([fromId, toId]) => {
            const from = spec.nodes.find((n) => n.id === fromId);
            const to = spec.nodes.find((n) => n.id === toId);
            if (!from || !to) return null;
            const dx = to.x - from.x;
            const dy = to.y - from.y;
            const dist = Math.hypot(dx, dy) || 1;
            const pad = 42;
            const x1 = from.x + (dx / dist) * pad;
            const y1 = from.y + (dy / dist) * (pad * 0.65);
            const x2 = to.x - (dx / dist) * pad;
            const y2 = to.y - (dy / dist) * (pad * 0.65);
            return (
              <line
                key={`${fromId}-${toId}`}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                strokeWidth="2"
                className="stroke-slate-300 dark:stroke-slate-700"
                markerEnd={`url(#arrow-${kind})`}
              />
            );
          })}

          {/* Interactive Nodes */}
          {spec.nodes.map((node) => {
            const active = node.id === selectedNode.id;
            return (
              <g
                key={node.id}
                transform={`translate(${node.x}, ${node.y})`}
                onClick={() => setSelectedId(node.id)}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedId(node.id);
                  }
                }}
                aria-label={node.label}
              >
                <rect
                  x="-64"
                  y="-22"
                  width="128"
                  height="44"
                  rx="8"
                  strokeWidth={active ? 2 : 1.25}
                  className={
                    active
                      ? 'fill-teal-700 dark:fill-teal-600 stroke-teal-900 dark:stroke-teal-300'
                      : 'fill-white dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700 hover:stroke-teal-500'
                  }
                />
                <text
                  textAnchor="middle"
                  dy="4"
                  fontSize="11.5"
                  fontWeight="600"
                  className={
                    active ? 'fill-white' : 'fill-slate-800 dark:fill-slate-200'
                  }
                >
                  {node.short}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Inspector readout */}
        <div className="mt-3 p-3.5 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
          <p className="text-xs font-semibold text-teal-700 dark:text-teal-400">
            {selectedNode.label}
          </p>
          <p className="text-sm text-slate-700 dark:text-slate-300 mt-1 leading-relaxed">
            {selectedNode.detail}
          </p>
        </div>

        {caption && (
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2.5">{caption}</p>
        )}
      </div>
    </div>
  );
};
