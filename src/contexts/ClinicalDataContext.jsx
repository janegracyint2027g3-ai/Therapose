import React, { createContext, useContext } from 'react';
import { useLocalStorage } from '@/hooks/useLocalStorage';

const ClinicalDataContext = createContext(null);

export const EXERCISE_CATEGORIES = [
  'Upper Limb Rehabilitation',
  'Lower Limb Rehabilitation',
  'Spine and Neck Rehabilitation',
  'Balance and Gait Training',
  'Post-Surgical Rehabilitation',
];

export const INITIAL_EXERCISE_LIBRARY = [
  {
    id: 'EX-01',
    name: 'Seated Knee Extension',
    category: 'Post-Surgical Rehabilitation',
    targetBodyPart: 'Knee (Right / Left)',
    targetJoint: 'Knee Joint',
    description:
      'Controlled seated quadriceps activation and knee extension to restore active range of motion following knee surgery or injury.',
    referenceAngleMin: 0,
    referenceAngleMax: 115,
    prescribedRom: '0° – 115° flexion/extension',
    defaultSets: 3,
    defaultReps: 10,
    defaultDurationMin: 8,
    defaultHoldSec: 3,
    movementStages: [
      'Starting Position: Seated upright with back supported and thighs fully resting on chair.',
      'Extension Phase: Slowly straighten the knee toward full extension without lifting the thigh.',
      'Hold Phase: Pause at peak pain-free extension with quadriceps engaged.',
      'Return Phase: Lower the foot smoothly back to neutral flexion.',
    ],
    relevantJointAngles: ['Knee Flexion / Extension Angle', 'Hip Flexion Stability Angle'],
    repetitionCriteria:
      'One repetition is counted when knee extension reaches within 10° of clinician-configured target ROM and returns to neutral.',
    commonIncorrectPostures: [
      'Leaning trunk backward to assist knee lift',
      'Lifting thigh off the seat surface during extension',
      'Rapid swinging momentum instead of controlled extension',
    ],
    compensatoryMovements: [
      'Posterior pelvic tilt / lumbar slumping',
      'Contralateral hip hiking',
      'Internal hip rotation during terminal extension',
    ],
  },
  {
    id: 'EX-02',
    name: 'Guided Mini Squat',
    category: 'Lower Limb Rehabilitation',
    targetBodyPart: 'Knee & Hip Bilateral',
    targetJoint: 'Knee & Hip Joints',
    description:
      'Closed-chain lower limb strengthening exercise promoting symmetrical weight bearing and patellar alignment.',
    referenceAngleMin: 0,
    referenceAngleMax: 60,
    prescribedRom: '0° – 60° knee flexion',
    defaultSets: 3,
    defaultReps: 12,
    defaultDurationMin: 10,
    defaultHoldSec: 2,
    movementStages: [
      'Stance Setup: Feet shoulder-width apart with toes slightly turned out.',
      'Descent Phase: Hinge gently at hips and bend knees within prescribed angle limit.',
      'Control Hold: Maintain neutral trunk and aligned knees over mid-foot.',
      'Ascent Phase: Drive through heels to return to upright standing.',
    ],
    relevantJointAngles: ['Bilateral Knee Flexion Angle', 'Trunk Forward Lean Angle', 'Knee Valgus Alignment'],
    repetitionCriteria:
      'Counted upon controlled descent to target flexion depth (40°–60°) and full upright return without valgus collapse.',
    commonIncorrectPostures: [
      'Medial knee collapse (dynamic valgus)',
      'Excessive forward trunk lean beyond 25°',
      'Heels lifting off the floor during descent',
    ],
    compensatoryMovements: [
      'Asymmetrical weight shift toward unaffected limb',
      'Excessive lumbar lordosis',
      'Ankle pronation under load',
    ],
  },
  {
    id: 'EX-03',
    name: 'Assisted Shoulder Wall Slide',
    category: 'Upper Limb Rehabilitation',
    targetBodyPart: 'Shoulder (Right / Left)',
    targetJoint: 'Glenohumeral Joint',
    description:
      'Gradual scapular-plane shoulder elevation designed to improve overhead mobility in adhesive capsulitis or rotator cuff recovery.',
    referenceAngleMin: 20,
    referenceAngleMax: 120,
    prescribedRom: '20° – 120° shoulder elevation',
    defaultSets: 3,
    defaultReps: 10,
    defaultDurationMin: 8,
    defaultHoldSec: 3,
    movementStages: [
      'Setup: Stand facing wall with forearm and ulnar border resting lightly on wall surface.',
      'Elevation Phase: Glide forearm smoothly upward within pain-free range.',
      'Hold Phase: Maintain depressed scapula at peak comfortable height.',
      'Return Phase: Slide arm slowly back down to starting position.',
    ],
    relevantJointAngles: ['Shoulder Flexion / Abduction Angle', 'Scapular Elevation Offset', 'Trunk Lateral Tilt'],
    repetitionCriteria:
      'Counted when shoulder elevation reaches clinician target angle without upper trapezius elevation.',
    commonIncorrectPostures: [
      'Shrugging shoulder toward ear above 90°',
      'Arching lower back to fake overhead height',
      'Flaring elbow laterally away from scapular plane',
    ],
    compensatoryMovements: [
      'Upper trapezius over-activation',
      'Contralateral trunk lean',
      'Lumbar hyperextension',
    ],
  },
  {
    id: 'EX-04',
    name: 'Single-Leg Weight Shift & Balance',
    category: 'Balance and Gait Training',
    targetBodyPart: 'Lower Limb & Pelvis',
    targetJoint: 'Hip & Ankle Joints',
    description:
      'Proprioceptive balance and gait preparation drill to improve pelvic stability and single-limb stance control.',
    referenceAngleMin: 0,
    referenceAngleMax: 15,
    prescribedRom: '< 8° pelvic drop / trunk sway',
    defaultSets: 3,
    defaultReps: 8,
    defaultDurationMin: 10,
    defaultHoldSec: 10,
    movementStages: [
      'Setup: Stand near stable support with feet hip-width apart.',
      'Transfer Phase: Shift weight gradually onto the target stance leg.',
      'Balance Hold: Maintain level pelvis and quiet trunk alignment for prescribed hold.',
      'Reset Phase: Return smoothly to bilateral stance.',
    ],
    relevantJointAngles: ['Pelvic Obliquity Angle', 'Trunk Lateral Sway', 'Stance Knee Alignment'],
    repetitionCriteria:
      'Each hold meeting the prescribed duration with pelvic tilt under 8° counts as a valid repetition.',
    commonIncorrectPostures: [
      'Contralateral pelvic drop (Trendelenburg sign)',
      'Locking stance knee into hyperextension',
      'Excessive trunk lean over stance hip',
    ],
    compensatoryMovements: [
      'Hip hiking on non-weight-bearing side',
      'Rapid arm flailing for balance recovery',
      'Ankle inversion wobble',
    ],
  },
  {
    id: 'EX-05',
    name: 'Supine Core Bracing & Pelvic Tilt',
    category: 'Spine and Neck Rehabilitation',
    targetBodyPart: 'Lumbar Spine (L4–L5)',
    targetJoint: 'Lumbar Spine & Pelvis',
    description:
      'Gentle isometric deep core stabilization and neutral spine control exercise for lumbar disc rehabilitation.',
    referenceAngleMin: 0,
    referenceAngleMax: 15,
    prescribedRom: '0° – 15° controlled pelvic tilt',
    defaultSets: 3,
    defaultReps: 10,
    defaultDurationMin: 8,
    defaultHoldSec: 5,
    movementStages: [
      'Setup: Hook-lying position on mat with knees bent and feet flat.',
      'Engagement Phase: Gently brace deep abdominals and flatten lower back softly toward mat.',
      'Hold Phase: Maintain steady breathing while holding neutral lumbar control.',
      'Release Phase: Relax smoothly back to neutral resting posture.',
    ],
    relevantJointAngles: ['Lumbar Flexion / Extension Angle', 'Pelvic Tilt Angle'],
    repetitionCriteria:
      'Counted upon sustained controlled pelvic tilt for the prescribed hold without breath-holding or rib flaring.',
    commonIncorrectPostures: [
      'Excessive lumbar arching during release',
      'Pushing forcefully through feet to lift hips',
      'Cervical tension / chin jutting',
    ],
    compensatoryMovements: [
      'Hamstring over-recruitment',
      'Thoracic rib flare',
      'Gluteal clenching instead of deep core bracing',
    ],
  },
  {
    id: 'EX-06',
    name: 'Guided Elbow Extension Reach',
    category: 'Upper Limb Rehabilitation',
    targetBodyPart: 'Left / Right Elbow & Arm',
    targetJoint: 'Elbow Joint',
    description:
      'Task-oriented seated forward reach promoting smooth elbow extension and shoulder-elbow coordination.',
    referenceAngleMin: 30,
    referenceAngleMax: 155,
    prescribedRom: '30° – 155° elbow extension',
    defaultSets: 3,
    defaultReps: 10,
    defaultDurationMin: 8,
    defaultHoldSec: 2,
    movementStages: [
      'Setup: Seated upright at table height with forearm resting comfortably.',
      'Reach Phase: Extend elbow smoothly toward forward target marker.',
      'Hold Phase: Pause briefly at comfortable extension limit.',
      'Return Phase: Flex elbow slowly back to resting position.',
    ],
    relevantJointAngles: ['Elbow Flexion / Extension Angle', 'Trunk Forward Flexion Angle'],
    repetitionCriteria:
      'Counted when elbow reaches prescribed extension angle with trunk forward lean remaining under 10°.',
    commonIncorrectPostures: [
      'Leaning entire torso forward instead of extending elbow',
      'Shoulder internal rotation during reach',
    ],
    compensatoryMovements: [
      'Anterior trunk flexion substitution',
      'Scapular protraction / winging',
    ],
  },
  {
    id: 'EX-07',
    name: 'Guided Cervical Rotation Mobility',
    category: 'Spine and Neck Rehabilitation',
    targetBodyPart: 'Cervical Spine / Neck',
    targetJoint: 'Cervical Spine (C1–C7)',
    description:
      'Controlled seated cervical rotation to restore neck range of motion and reduce upper-thoracic compensation in chronic neck pain.',
    referenceAngleMin: 0,
    referenceAngleMax: 65,
    prescribedRom: '0° – 65° bilateral rotation',
    defaultSets: 3,
    defaultReps: 10,
    defaultDurationMin: 6,
    defaultHoldSec: 3,
    movementStages: [
      'Setup: Seated upright with shoulders relaxed and chin gently tucked.',
      'Rotation Phase: Turn head slowly to the right within pain-free limit.',
      'Hold Phase: Pause at comfortable rotation endpoint without elevating shoulders.',
      'Return & Alternate: Return smoothly to midline and repeat to the left.',
    ],
    relevantJointAngles: ['Cervical Axial Rotation Angle', 'Thoracic Trunk Rotation', 'Shoulder Elevation'],
    repetitionCriteria:
      'Counted upon smooth bilateral rotation reaching configured target angle with trunk rotation under 5°.',
    commonIncorrectPostures: [
      'Protracting chin forward during rotation',
      'Rotating entire upper torso instead of cervical spine',
      'Elevating shoulders toward ears',
    ],
    compensatoryMovements: [
      'Upper-thoracic trunk rotation substitution',
      'Lateral neck tilting',
    ],
  },
];

export const INITIAL_RADIOGRAPHIC_CONSTRAINTS = {
  'PT-2041': {
    patientId: 'PT-2041',
    studyType: 'AP & Lateral Knee Radiograph (Post-Op)',
    fractureUnionStage: 'Prosthesis Stable (Week 6 Post-TKR)',
    implantAlignment: 'Symmetric neutral mechanical axis',
    jointSpaceStatus: 'Prosthetic joint line preserved',
    maxSafeRomDeg: 118,
    weightBearingLimitPct: 75,
    clinicianClearanceNotes:
      'Cleared for active seated extension and partial weight-bearing up to 75% BW; avoid forced hyperflexion.',
    updatedAt: '2026-12-26',
  },
  'PT-2042': {
    patientId: 'PT-2042',
    studyType: 'Knee AP / Lateral Post-ACL Tunnel Check',
    fractureUnionStage: 'Graft fixation intact (Week 9)',
    implantAlignment: 'Femoral/tibial tunnel alignment verified',
    jointSpaceStatus: 'Normal medial/lateral joint space',
    maxSafeRomDeg: 65,
    weightBearingLimitPct: 100,
    clinicianClearanceNotes:
      'Full weight-bearing cleared for closed-chain mini squats up to 65° flexion; strictly avoid dynamic knee valgus.',
    updatedAt: '2026-12-20',
  },
  'PT-2043': {
    patientId: 'PT-2043',
    studyType: 'Right Shoulder AP Radiograph',
    fractureUnionStage: 'No fracture; adhesive capsulitis',
    implantAlignment: 'Native glenohumeral joint',
    jointSpaceStatus: 'Mild subacromial space narrowing',
    maxSafeRomDeg: 115,
    weightBearingLimitPct: 100,
    clinicianClearanceNotes:
      'Gradual scapular-plane elevation up to 115°; halt if impingement pain or upper trapezius shrug occurs.',
    updatedAt: '2026-12-20',
  },
  'PT-2044': {
    patientId: 'PT-2044',
    studyType: 'Lumbar Spine Lateral Radiograph',
    fractureUnionStage: 'Degenerative L4–L5 disc herniation',
    implantAlignment: 'Native lumbar alignment',
    jointSpaceStatus: 'Reduced L4–L5 intervertebral disc height',
    maxSafeRomDeg: 15,
    weightBearingLimitPct: 100,
    clinicianClearanceNotes:
      'Strict lumbar flexion guardrail at 15°; prioritize neutral-spine supine core bracing.',
    updatedAt: '2026-12-15',
  },
};

export const INITIAL_PRESCRIPTIONS = [
  {
    id: 'RX-301',
    patientId: 'PT-2041',
    patientName: 'Ramesh Krishnan',
    exerciseId: 'EX-01',
    exerciseName: 'Seated Knee Extension',
    targetBodyPart: 'Right Knee',
    targetJoint: 'Right Knee Joint',
    referenceAngleMin: 0,
    referenceAngleMax: 118,
    targetRom: '0° – 115°',
    sets: 3,
    reps: 10,
    durationMin: 8,
    holdSec: 3,
    movementRestrictions: 'Avoid pain above 3/10 VAS; do not lock knee forcefully.',
    clinicalInstructions:
      'Maintain upright seated trunk; pause 3 seconds at peak pain-free extension.',
    assignedBy: 'Dr. Meera Subramanian',
    assignedAt: '2026-12-20',
    status: 'Active',
  },
  {
    id: 'RX-302',
    patientId: 'PT-2042',
    patientName: 'Ananya Deshmukh',
    exerciseId: 'EX-02',
    exerciseName: 'Guided Mini Squat',
    targetBodyPart: 'Left Knee',
    targetJoint: 'Left Knee & Hip',
    referenceAngleMin: 0,
    referenceAngleMax: 60,
    targetRom: '0° – 60°',
    sets: 3,
    reps: 12,
    durationMin: 10,
    holdSec: 2,
    movementRestrictions: 'Do not exceed 60° knee flexion; prevent medial knee valgus.',
    clinicalInstructions:
      'Keep equal load across both feet and track kneecaps over second toe.',
    assignedBy: 'Dr. Meera Subramanian',
    assignedAt: '2026-12-21',
    status: 'Active',
  },
  {
    id: 'RX-303',
    patientId: 'PT-2043',
    patientName: 'Lakshmi Narayanan',
    exerciseId: 'EX-03',
    exerciseName: 'Assisted Shoulder Wall Slide',
    targetBodyPart: 'Right Shoulder',
    targetJoint: 'Right Glenohumeral Joint',
    referenceAngleMin: 20,
    referenceAngleMax: 110,
    targetRom: '20° – 110°',
    sets: 3,
    reps: 10,
    durationMin: 8,
    holdSec: 3,
    movementRestrictions: 'Stop elevation if upper trapezius shrugging begins above 95°.',
    clinicalInstructions:
      'Slow tempo (3s up, 3s down); use audio cues to relax shoulder blade.',
    assignedBy: 'Dr. Meera Subramanian',
    assignedAt: '2026-12-22',
    status: 'Active',
  },
  {
    id: 'RX-304',
    patientId: 'PT-2044',
    patientName: 'Karthik Venkataraman',
    exerciseId: 'EX-05',
    exerciseName: 'Supine Core Bracing & Pelvic Tilt',
    targetBodyPart: 'Lumbar Spine (L4–L5)',
    targetJoint: 'Lumbar Spine',
    referenceAngleMin: 0,
    referenceAngleMax: 15,
    targetRom: '0° – 15° neutral zone',
    sets: 3,
    reps: 10,
    durationMin: 8,
    holdSec: 5,
    movementRestrictions: 'Avoid lumbar flexion beyond 20°; stop immediately if radiating pain occurs.',
    clinicalInstructions:
      'Focus on gentle abdominal bracing with steady nasal breathing.',
    assignedBy: 'Dr. Meera Subramanian',
    assignedAt: '2026-12-23',
    status: 'Active',
  },
  {
    id: 'RX-305',
    patientId: 'PT-2045',
    patientName: 'Fatima Begum',
    exerciseId: 'EX-06',
    exerciseName: 'Guided Elbow Extension Reach',
    targetBodyPart: 'Left Arm / Elbow',
    targetJoint: 'Left Elbow Joint',
    referenceAngleMin: 30,
    referenceAngleMax: 155,
    targetRom: '30° – 150°',
    sets: 3,
    reps: 10,
    durationMin: 8,
    holdSec: 2,
    movementRestrictions: 'Limit anterior trunk lean to under 10° during reach.',
    clinicalInstructions:
      'Support forearm lightly on table surface and reach smoothly to marker.',
    assignedBy: 'Dr. Meera Subramanian',
    assignedAt: '2026-12-24',
    status: 'Active',
  },
];

export const INITIAL_SESSIONS = [
  {
    id: 'SES-1001',
    patientId: 'PT-2041',
    patientName: 'Ramesh Krishnan',
    condition: 'Post-Total Knee Replacement (Right)',
    affectedBodyPart: 'Right Knee',
    exerciseId: 'EX-01',
    exerciseName: 'Seated Knee Extension',
    date: '2026-12-30',
    time: '08:30 AM',
    prescribedReps: 30,
    completedReps: 30,
    measuredJointAngle: '112°',
    measuredRomDeg: 112,
    prescribedRomDeg: 115,
    romObservation: '112° measured vs 115° prescribed target',
    durationSec: 465,
    deviations: ['Minor posterior trunk lean on final 2 reps'],
    postureObservations: ['Neutral knee tracking maintained across 28 of 30 reps.'],
    compensatoryObservations: ['Slight hip hike observed during set 3 fatigue.'],
    feedbackProvided: ['Maintain upright trunk posture', 'Complete prescribed hold duration'],
    reviewStatus: 'Reviewed',
    therapistComments:
      'Steady ROM progression from 98° to 112° over two weeks. Continue current prescription.',
  },
  {
    id: 'SES-1002',
    patientId: 'PT-2041',
    patientName: 'Ramesh Krishnan',
    condition: 'Post-Total Knee Replacement (Right)',
    affectedBodyPart: 'Right Knee',
    exerciseId: 'EX-01',
    exerciseName: 'Seated Knee Extension',
    date: '2026-12-24',
    time: '08:45 AM',
    prescribedReps: 30,
    completedReps: 27,
    measuredJointAngle: '105°',
    measuredRomDeg: 105,
    prescribedRomDeg: 115,
    romObservation: '105° measured vs 115° prescribed target',
    durationSec: 440,
    deviations: ['Hip hike on final 3 repetitions'],
    postureObservations: ['Controlled extension tempo; mild stiffness at start.'],
    compensatoryObservations: ['Contralateral hip hike during set 3.'],
    feedbackProvided: ['Keep pelvis level on chair surface'],
    reviewStatus: 'Reviewed',
    therapistComments: 'Good effort; encouraged warm-up heel slides before set 1.',
  },
  {
    id: 'SES-1003',
    patientId: 'PT-2041',
    patientName: 'Ramesh Krishnan',
    condition: 'Post-Total Knee Replacement (Right)',
    affectedBodyPart: 'Right Knee',
    exerciseId: 'EX-01',
    exerciseName: 'Seated Knee Extension',
    date: '2026-12-19',
    time: '09:00 AM',
    prescribedReps: 30,
    completedReps: 24,
    measuredJointAngle: '98°',
    measuredRomDeg: 98,
    prescribedRomDeg: 110,
    romObservation: '98° measured vs 110° prescribed target',
    durationSec: 420,
    deviations: ['Incomplete terminal extension on 6 reps'],
    postureObservations: ['Mild knee valgus drift noted during early fatigue.'],
    compensatoryObservations: ['Backward trunk lean on reps 20–24.'],
    feedbackProvided: ['Complete the prescribed movement range'],
    reviewStatus: 'Reviewed',
    therapistComments: 'Baseline Week 4 measurement recorded.',
  },
  {
    id: 'SES-1004',
    patientId: 'PT-2044',
    patientName: 'Karthik Venkataraman',
    condition: 'Lumbar Disc Herniation (L4–L5)',
    affectedBodyPart: 'Lumbar Spine (L4–L5)',
    exerciseId: 'EX-05',
    exerciseName: 'Supine Core Bracing & Pelvic Tilt',
    date: '2026-12-30',
    time: '09:15 AM',
    prescribedReps: 30,
    completedReps: 18,
    measuredJointAngle: '26° flexion',
    measuredRomDeg: 26,
    prescribedRomDeg: 15,
    romObservation: '26° lumbar flexion observed (exceeds 15° configured restriction)',
    durationSec: 310,
    deviations: ['Excessive lumbar rounding beyond configured limit', 'Early session pause'],
    postureObservations: ['Lumbar flexion exceeded 20° threshold during set 2.'],
    compensatoryObservations: ['Hamstring recruitment and anterior rib flare observed.'],
    feedbackProvided: [
      'Follow the configured movement restriction',
      'Maintain neutral lumbar alignment',
    ],
    reviewStatus: 'Needs Review',
    therapistComments: '',
  },
  {
    id: 'SES-1005',
    patientId: 'PT-2043',
    patientName: 'Lakshmi Narayanan',
    condition: 'Frozen Shoulder (Adhesive Capsulitis)',
    affectedBodyPart: 'Right Shoulder',
    exerciseId: 'EX-03',
    exerciseName: 'Assisted Shoulder Wall Slide',
    date: '2026-12-29',
    time: '05:15 PM',
    prescribedReps: 30,
    completedReps: 25,
    measuredJointAngle: '96°',
    measuredRomDeg: 96,
    prescribedRomDeg: 110,
    romObservation: '96° abduction measured vs 110° target',
    durationSec: 490,
    deviations: ['Upper trapezius elevation above 90°', 'Mild contralateral trunk lean'],
    postureObservations: ['Smooth arc up to 88°; shoulder elevation begins past 90°.'],
    compensatoryObservations: ['Upper shoulder shrug and mild leftward trunk lean.'],
    feedbackProvided: [
      'Avoid excessive trunk leaning',
      'Keep shoulder blade relaxed during upward glide',
    ],
    reviewStatus: 'Needs Review',
    therapistComments: '',
  },
  {
    id: 'SES-1006',
    patientId: 'PT-2042',
    patientName: 'Ananya Deshmukh',
    condition: 'ACL Reconstruction Recovery (Left)',
    affectedBodyPart: 'Left Knee',
    exerciseId: 'EX-02',
    exerciseName: 'Guided Mini Squat',
    date: '2026-12-29',
    time: '07:45 AM',
    prescribedReps: 36,
    completedReps: 36,
    measuredJointAngle: '58°',
    measuredRomDeg: 58,
    prescribedRomDeg: 60,
    romObservation: '58° flexion measured vs 60° prescribed target',
    durationSec: 580,
    deviations: ['No significant deviations detected'],
    postureObservations: ['Symmetrical knee tracking and neutral trunk alignment.'],
    compensatoryObservations: ['None observed across all 3 sets.'],
    feedbackProvided: ['Consistent movement tempo maintained'],
    reviewStatus: 'Monitoring',
    therapistComments: 'Excellent closed-chain control; ready for progressive balance drills.',
  },
  {
    id: 'SES-1007',
    patientId: 'PT-2045',
    patientName: 'Fatima Begum',
    condition: 'Post-Stroke Left Arm Mobility',
    affectedBodyPart: 'Left Arm / Elbow',
    exerciseId: 'EX-06',
    exerciseName: 'Guided Elbow Extension Reach',
    date: '2026-12-30',
    time: '09:10 AM',
    prescribedReps: 30,
    completedReps: 28,
    measuredJointAngle: '148°',
    measuredRomDeg: 148,
    prescribedRomDeg: 150,
    romObservation: '148° extension measured vs 150° prescribed target',
    durationSec: 470,
    deviations: ['Mild trunk forward lean on 3 repetitions'],
    postureObservations: ['Smooth reach-to-target trajectory with controlled return.'],
    compensatoryObservations: ['Anterior trunk lean (11°) on late repetitions.'],
    feedbackProvided: ['Avoid excessive trunk leaning during forward reach'],
    reviewStatus: 'Monitoring',
    therapistComments: 'Strong consistency; continue seated table-assisted reaches.',
  },
  {
    id: 'SES-1008',
    patientId: 'PT-2042',
    patientName: 'Ananya Deshmukh',
    condition: 'ACL Reconstruction Recovery (Left)',
    affectedBodyPart: 'Left Knee',
    exerciseId: 'EX-02',
    exerciseName: 'Guided Mini Squat',
    date: '2026-12-23',
    time: '08:00 AM',
    prescribedReps: 36,
    completedReps: 33,
    measuredJointAngle: '52°',
    measuredRomDeg: 52,
    prescribedRomDeg: 60,
    romObservation: '52° flexion measured vs 60° prescribed target',
    durationSec: 540,
    deviations: ['Mild asymmetry on final 3 repetitions'],
    postureObservations: ['Good patellar tracking; minor weight shift right on fatigue.'],
    compensatoryObservations: ['Slight unloading of left limb in set 3.'],
    feedbackProvided: ['Keep equal load across both feet'],
    reviewStatus: 'Reviewed',
    therapistComments: 'Progressed smoothly toward 60° closed-chain flexion.',
  },
  {
    id: 'SES-1009',
    patientId: 'PT-2043',
    patientName: 'Lakshmi Narayanan',
    condition: 'Frozen Shoulder (Adhesive Capsulitis)',
    affectedBodyPart: 'Right Shoulder',
    exerciseId: 'EX-03',
    exerciseName: 'Assisted Shoulder Wall Slide',
    date: '2026-12-22',
    time: '04:45 PM',
    prescribedReps: 30,
    completedReps: 22,
    measuredJointAngle: '85°',
    measuredRomDeg: 85,
    prescribedRomDeg: 110,
    romObservation: '85° abduction measured vs 110° target',
    durationSec: 430,
    deviations: ['Upper trapezius elevation above 85°'],
    postureObservations: ['Comfortable arc to 80°; early shoulder shrug past 85°.'],
    compensatoryObservations: ['Upper shoulder shrug on overhead glide.'],
    feedbackProvided: ['Keep shoulder blade relaxed during upward glide'],
    reviewStatus: 'Reviewed',
    therapistComments: 'Improving gradually (+11° gain by Dec 29).',
  },
  {
    id: 'SES-1010',
    patientId: 'PT-2044',
    patientName: 'Karthik Venkataraman',
    condition: 'Lumbar Disc Herniation (L4–L5)',
    affectedBodyPart: 'Lumbar Spine (L4–L5)',
    exerciseId: 'EX-05',
    exerciseName: 'Supine Core Bracing & Pelvic Tilt',
    date: '2026-12-25',
    time: '09:30 AM',
    prescribedReps: 30,
    completedReps: 24,
    measuredJointAngle: '16° flexion',
    measuredRomDeg: 16,
    prescribedRomDeg: 15,
    romObservation: '16° lumbar flexion observed vs 15° configured limit',
    durationSec: 390,
    deviations: ['Mild lumbar rounding on set 3'],
    postureObservations: ['Pelvic tilt control mostly within neutral zone.'],
    compensatoryObservations: ['Mild hamstring tension during hold.'],
    feedbackProvided: ['Maintain neutral lumbar alignment'],
    reviewStatus: 'Reviewed',
    therapistComments: 'Better control than Dec 30; review posture cues at next visit.',
  },
  {
    id: 'SES-1011',
    patientId: 'PT-2045',
    patientName: 'Fatima Begum',
    condition: 'Post-Stroke Left Arm Mobility',
    affectedBodyPart: 'Left Arm / Elbow',
    exerciseId: 'EX-06',
    exerciseName: 'Guided Elbow Extension Reach',
    date: '2026-12-24',
    time: '09:20 AM',
    prescribedReps: 30,
    completedReps: 25,
    measuredJointAngle: '138°',
    measuredRomDeg: 138,
    prescribedRomDeg: 150,
    romObservation: '138° extension measured vs 150° prescribed target',
    durationSec: 450,
    deviations: ['Anterior trunk lean on 5 repetitions'],
    postureObservations: ['Controlled extension with moderate fatigue in set 3.'],
    compensatoryObservations: ['Trunk forward lean during reach.'],
    feedbackProvided: ['Avoid excessive trunk leaning during forward reach'],
    reviewStatus: 'Reviewed',
    therapistComments: 'Good baseline; +10° extension gain by Dec 30.',
  },
];

export const INITIAL_ACTIVITIES = [
  {
    id: 'ACT-1',
    type: 'session_completed',
    patientId: 'PT-2044',
    patientName: 'Karthik Venkataraman',
    title: 'Exercise session completed — requires review',
    detail: 'Supine Core Bracing & Pelvic Tilt flagged lumbar flexion above configured restriction.',
    timestamp: 'Today, 09:15 AM',
    reviewStatus: 'Needs Review',
  },
  {
    id: 'ACT-2',
    type: 'session_completed',
    patientId: 'PT-2045',
    patientName: 'Fatima Begum',
    title: 'Exercise session completed',
    detail: 'Guided Elbow Extension Reach (28/30 reps, 148° measured extension).',
    timestamp: 'Today, 09:10 AM',
    reviewStatus: 'Monitoring',
  },
  {
    id: 'ACT-3',
    type: 'report_reviewed',
    patientId: 'PT-2041',
    patientName: 'Ramesh Krishnan',
    title: 'Physiotherapist reviewed session assessment',
    detail: 'Seated Knee Extension (112° ROM) marked as Reviewed by Dr. Meera Subramanian.',
    timestamp: 'Today, 08:50 AM',
    reviewStatus: 'Reviewed',
  },
  {
    id: 'ACT-4',
    type: 'plan_updated',
    patientId: 'PT-2042',
    patientName: 'Ananya Deshmukh',
    title: 'Rehabilitation plan updated',
    detail: 'Guided Mini Squat target configured at 0°–60° flexion (3 sets × 12 reps).',
    timestamp: 'Yesterday, 04:20 PM',
    reviewStatus: 'Reviewed',
  },
];

export function ClinicalDataProvider({ children }) {
  const [exercises, setExercises] = useLocalStorage(
    'therapose_exercise_library_v3',
    INITIAL_EXERCISE_LIBRARY
  );
  const [prescriptions, setPrescriptions] = useLocalStorage(
    'therapose_prescriptions_v2',
    INITIAL_PRESCRIPTIONS
  );
  const [sessions, setSessions] = useLocalStorage(
    'therapose_sessions_v3',
    INITIAL_SESSIONS
  );
  const [activities, setActivities] = useLocalStorage(
    'therapose_activities_v2',
    INITIAL_ACTIVITIES
  );
  const [radiographicConstraints, setRadiographicConstraints] = useLocalStorage(
    'therapose_radiographic_constraints_v1',
    INITIAL_RADIOGRAPHIC_CONSTRAINTS
  );

  const saveRadiographicConstraint = (patientId, patientName, constraintData) => {
    const entry = {
      ...constraintData,
      patientId,
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    setRadiographicConstraints((prev) => ({ ...prev, [patientId]: entry }));
    logActivity({
      type: 'report_reviewed',
      patientId,
      patientName,
      title: 'Radiographic safety constraints updated',
      detail: `Max safe ROM ${entry.maxSafeRomDeg}° • Weight-bearing limit ${entry.weightBearingLimitPct}% BW.`,
      reviewStatus: 'Reviewed',
    });
    return entry;
  };

  const logActivity = ({ type, patientId, patientName, title, detail, reviewStatus = 'Monitoring' }) => {
    const entry = {
      id: `ACT-${Date.now()}`,
      type,
      patientId,
      patientName,
      title,
      detail,
      timestamp: 'Just now',
      reviewStatus,
    };
    setActivities((prev) => [entry, ...prev].slice(0, 20));
  };

  const updateExerciseConfig = (exerciseId, patch) => {
    setExercises((prev) =>
      prev.map((ex) => (ex.id === exerciseId ? { ...ex, ...patch } : ex))
    );
  };

  const addPrescription = (rx) => {
    const entry = {
      ...rx,
      id: `RX-${Date.now().toString().slice(-4)}`,
      assignedAt: new Date().toISOString().slice(0, 10),
      status: 'Active',
    };
    setPrescriptions((prev) => [entry, ...prev]);
    logActivity({
      type: 'plan_updated',
      patientId: entry.patientId,
      patientName: entry.patientName,
      title: 'Rehabilitation plan updated',
      detail: `Prescribed ${entry.exerciseName} (${entry.sets} sets × ${entry.reps} reps, target ROM ${entry.targetRom}).`,
      reviewStatus: 'Reviewed',
    });
    return entry;
  };

  const addSession = (sessionData) => {
    const entry = {
      ...sessionData,
      id: `SES-${Date.now().toString().slice(-4)}`,
    };
    setSessions((prev) => [entry, ...prev]);
    logActivity({
      type: 'session_completed',
      patientId: entry.patientId,
      patientName: entry.patientName,
      title: 'Exercise session completed',
      detail: `${entry.exerciseName} recorded (${entry.completedReps}/${entry.prescribedReps} reps).`,
      reviewStatus: entry.reviewStatus || 'Needs Review',
    });
    return entry;
  };

  const updateSessionReview = (sessionId, patch) => {
    let target = null;
    setSessions((prev) =>
      prev.map((s) => {
        if (s.id !== sessionId) return s;
        target = { ...s, ...patch };
        return target;
      })
    );
    if (target) {
      logActivity({
        type: 'report_reviewed',
        patientId: target.patientId,
        patientName: target.patientName,
        title: `Session review updated (${target.reviewStatus})`,
        detail: `${target.exerciseName} (${target.date}) annotated by physiotherapist.`,
        reviewStatus: target.reviewStatus,
      });
    }
  };

  return (
    <ClinicalDataContext.Provider
      value={{
        exercises,
        updateExerciseConfig,
        prescriptions,
        addPrescription,
        sessions,
        addSession,
        updateSessionReview,
        activities,
        logActivity,
        radiographicConstraints,
        saveRadiographicConstraint,
      }}
    >
      {children}
    </ClinicalDataContext.Provider>
  );
}

export function useClinicalData() {
  const ctx = useContext(ClinicalDataContext);
  if (!ctx) throw new Error('useClinicalData must be used within ClinicalDataProvider');
  return ctx;
}
