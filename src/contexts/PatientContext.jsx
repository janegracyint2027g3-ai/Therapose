import React, { createContext, useContext, useMemo } from 'react';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { DEMO_PATIENTS } from '@/services/demoData';

const PatientContext = createContext(null);

export const PATIENT_AFFECTED_BODY_PART = {
  'PT-2041': 'Right Knee',
  'PT-2042': 'Left Knee',
  'PT-2043': 'Right Shoulder',
  'PT-2044': 'Lumbar Spine (L4–L5)',
  'PT-2045': 'Left Arm / Elbow',
};

export function getPatientAffectedBodyPart(patient) {
  if (!patient) return 'Not specified';
  if (patient.affectedBodyPart) return patient.affectedBodyPart;
  if (PATIENT_AFFECTED_BODY_PART[patient.id]) return PATIENT_AFFECTED_BODY_PART[patient.id];
  if (patient.assessments?.[0]?.joint) return patient.assessments[0].joint;
  return 'General Mobility';
}

export function getPatientConditionGroup(patient) {
  if (!patient) return 'General Rehabilitation';
  const combined = `${patient.condition || ''} ${getPatientAffectedBodyPart(patient)}`.toLowerCase();
  if (combined.includes('knee') || combined.includes('acl') || combined.includes('tkr')) {
    return 'Knee Rehabilitation';
  }
  if (combined.includes('shoulder') || combined.includes('rotator') || combined.includes('capsulitis')) {
    return 'Shoulder Rehabilitation';
  }
  if (combined.includes('lumbar') || combined.includes('spine') || combined.includes('disc') || combined.includes('back') || combined.includes('neck')) {
    return 'Spine & Lumbar Rehabilitation';
  }
  if (combined.includes('stroke') || combined.includes('neuro') || combined.includes('arm') || combined.includes('elbow')) {
    return 'Neurological & Upper Limb Rehab';
  }
  if (combined.includes('hip')) {
    return 'Hip Rehabilitation';
  }
  if (combined.includes('ankle') || combined.includes('foot') || combined.includes('gait')) {
    return 'Ankle & Gait Rehabilitation';
  }
  return 'General Rehabilitation';
}

export function getPatientCohort(patient) {
  if (!patient) return { name: 'General MSK Rehab', sensorSetup: 'RGB Camera (30–60 FPS)' };
  const combined = `${patient.condition || ''} ${getPatientAffectedBodyPart(patient)}`.toLowerCase();
  if (combined.includes('tkr') || combined.includes('replacement') || combined.includes('acl')) {
    return {
      name: 'Post-Surgery & Joint Replacement',
      sensorSetup: 'Pre/Post-Op X-Rays + Plantar Pressure Insoles + Thigh/Shank IMUs + Camera',
    };
  }
  if (combined.includes('stroke') || combined.includes('neuro')) {
    return {
      name: 'Stroke & Neurological Rehabilitation',
      sensorSetup: 'Multi-Limb 9-Axis IMUs + Force/Balance Mat + Frontal Vision Tracking',
    };
  }
  if (combined.includes('lumbar') || combined.includes('neck') || combined.includes('cervical') || combined.includes('disc')) {
    return {
      name: 'Chronic Neck & Lower Back Pain',
      sensorSetup: 'RGB Camera + Upper-Thoracic Posture IMU + Vernacular Voice Agent',
    };
  }
  if ((patient.age || 0) >= 68) {
    return {
      name: 'Geriatric Mobility & Fall Prevention',
      sensorSetup: 'Tablet Camera + Smart Footwear Pressure Sensors + Anomaly Detector',
    };
  }
  return {
    name: 'Sports Injury & Orthopedic Rehab',
    sensorSetup: '60 FPS RGB/Depth Camera + Bilateral Ground-Reaction Force Sensors',
  };
}

export function PatientProvider({ children }) {
  const [patients, setPatients] = useLocalStorage('therapose_patients_v1', DEMO_PATIENTS);
  const [selectedPatientId, setSelectedPatientId] = useLocalStorage(
    'therapose_selected_patient_id_v1',
    DEMO_PATIENTS[0].id
  );

  const selectedPatient = useMemo(() => {
    return (
      patients.find((p) => p.id === selectedPatientId) ||
      patients[0] ||
      DEMO_PATIENTS[0]
    );
  }, [patients, selectedPatientId]);

  const selectPatient = (patientOrId) => {
    const id = typeof patientOrId === 'string' ? patientOrId : patientOrId?.id;
    if (id) setSelectedPatientId(id);
  };

  const addPatient = (newPatient) => {
    setPatients((prev) => [newPatient, ...prev]);
    setSelectedPatientId(newPatient.id);
  };

  const updatePatient = (patientId, updater) => {
    setPatients((prev) =>
      prev.map((p) => {
        if (p.id !== patientId) return p;
        return typeof updater === 'function' ? updater(p) : { ...p, ...updater };
      })
    );
  };

  return (
    <PatientContext.Provider
      value={{
        patients,
        selectedPatient,
        selectedPatientId: selectedPatient?.id || DEMO_PATIENTS[0].id,
        selectPatient,
        addPatient,
        updatePatient,
      }}
    >
      {children}
    </PatientContext.Provider>
  );
}

export function usePatient() {
  const ctx = useContext(PatientContext);
  if (!ctx) throw new Error('usePatient must be used within PatientProvider');
  return ctx;
}
