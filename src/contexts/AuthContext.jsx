import React, { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext(null);

const AUTH_STORAGE_KEY = 'therapose_demo_user';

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
    phone: '+91 98402 88194',
  },
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(AUTH_STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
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

  const login = ({ email, role }) => {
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
