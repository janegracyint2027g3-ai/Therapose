import React, { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { Sidebar } from '@/components/navigation/Sidebar';
import { Header } from '@/components/navigation/Header';
import { ADMIN_NAV_GROUPS, PATIENT_NAV_ITEMS } from '@/components/navigation/navConfig';
import { useAuth } from '@/contexts/AuthContext';

export function DashboardLayout({ role }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, login, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleSwitchRole = () => {
    const nextRole = role === 'admin' ? 'patient' : 'admin';
    login({ role: nextRole });
    navigate(nextRole === 'admin' ? '/admin/dashboard' : '/patient/dashboard');
  };

  return (
    <div className="min-h-screen bg-app text-main">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Sidebar
        items={role === 'patient' ? PATIENT_NAV_ITEMS : undefined}
        groups={role === 'admin' ? ADMIN_NAV_GROUPS : undefined}
        roleLabel={role}
        user={user}
        onLogout={handleLogout}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-h-screen flex-col lg:pl-72">
        <Header
          onOpenMobile={() => setMobileOpen(true)}
          user={user}
          onSwitchRole={handleSwitchRole}
        />

        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-8"
        >
          <Outlet />
        </main>

        <footer className="border-t border-border bg-card/60 px-4 py-4 text-center text-xs text-secondary sm:px-6 lg:px-8">
          <strong className="text-main">THERAPOSE</strong> — Final-Year B.E. Computer Science Project Prototype. All clinical metrics, AI overlays, X-ray notes, and sensor readings are simulated demo data.
        </footer>
      </div>
    </div>
  );
}
