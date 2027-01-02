import React, { createContext, useContext, useEffect, useState } from 'react';
import { DEMO_PATIENTS } from '@/services/demoData';

const AuthContext = createContext(null);

const AUTH_STORAGE_KEY = 'therapose_demo_user';
const PATIENTS_STORAGE_KEY = 'therapose_patients_v1';

function getRegisteredPatients() {
  try {
    const saved = localStorage.getItem(PATIENTS_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Fallback to DEMO_PATIENTS
  }
  return DEMO_PATIENTS;
}

function getInitials(name = 'PT') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

const DEMO_ACCOUNTS = {
  admin: {
    id: 'PHY-101',
    name: 'Dr. Meera Subramanian',
    role: 'admin',
    roleLabel: 'Senior Physiotherapist',
    email: 'dr.meera@therapose.health',
    department: 'Orthopaedic & Neuro Rehabilitation',
    license: 'IAP-TN-20481',
    avatarInitials: 'MS',
    phone: '+91 98401 22310',
  },
  patient: {
    id: 'PT-2041',
    name: 'Ramesh Krishnan',
    role: 'patient',
    roleLabel: 'Rehabilitation Patient',
    email: 'ramesh.k@example.com',
    age: 64,
    condition: 'Post-Total Knee Replacement (Right Knee)',
    therapist: 'Dr. Meera Subramanian',
    avatarInitials: 'RK',
    avatarUrl: '/avatars/pt-2041.jpg',
    phone: '+91 98402 88194',
  },
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(AUTH_STORAGE_KEY);
      if (!saved) return null;
      const parsed = JSON.parse(saved);
      if (parsed?.role === 'patient' && parsed.avatarUrl === undefined) {
        const match = getRegisteredPatients().find((p) => p.id === parsed.id);
        const demoMatch = DEMO_PATIENTS.find((p) => p.id === parsed.id);
        return {
          ...parsed,
          avatarUrl: match?.avatarUrl || demoMatch?.avatarUrl || null,
        };
      }
      return parsed;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  }, [user]);

  const login = ({ email, role, patientId }) => {
    if (role === 'patient') {
      const registered = getRegisteredPatients();
      const normalizedEmail = email?.trim().toLowerCase();
      const matched =
        (patientId && registered.find((p) => p.id === patientId)) ||
        (normalizedEmail &&
          registered.find((p) => p.email?.toLowerCase() === normalizedEmail)) ||
        registered[0];

      if (matched) {
        const demoFallback = DEMO_PATIENTS.find((p) => p.id === matched.id);
        const authenticatedUser = {
          id: matched.id,
          name: matched.name,
          role: 'patient',
          roleLabel: 'Rehabilitation Patient',
          email: matched.email || email?.trim() || DEMO_ACCOUNTS.patient.email,
          age: matched.age,
          condition: matched.condition,
          therapist: matched.therapist || 'Dr. Meera Subramanian',
          avatarInitials: getInitials(matched.name),
          avatarUrl:
            matched.avatarUrl !== undefined
              ? matched.avatarUrl
              : demoFallback?.avatarUrl || null,
          phone: matched.phone || '',
          signedInAt: new Date().toISOString(),
        };
        setUser(authenticatedUser);
        return authenticatedUser;
      }
    }

    const template = DEMO_ACCOUNTS[role] || DEMO_ACCOUNTS.patient;
    const authenticatedUser = {
      ...template,
      email: email?.trim() || template.email,
      signedInAt: new Date().toISOString(),
    };
    setUser(authenticatedUser);
    return authenticatedUser;
  };

  const logout = () => {
    setUser(null);
  };

  const updateUserProfile = (updates) => {
    setUser((prev) => (prev ? { ...prev, ...updates } : prev));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        login,
        logout,
        updateUserProfile,
        demoAccounts: DEMO_ACCOUNTS,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
