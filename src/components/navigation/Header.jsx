import React, { useState } from 'react';
import { Menu, Bell, ArrowLeftRight, UserCheck, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ThemeToggle, TextSizeControl } from '@/components/common/AccessibilityControls';
import { TheraposeLogo } from '@/components/common/TheraposeLogo';
import { ClinicalAssistantModal } from '@/components/common/ClinicalAssistantModal';
import { usePatient } from '@/contexts/PatientContext';

export function Header({ onOpenMobile, user, onSwitchRole }) {
  const { patients, selectedPatientId, selectPatient } = usePatient();
  const [assistantOpen, setAssistantOpen] = useState(false);
  const notificationsPath =
    user?.role === 'admin' ? '/admin/notifications' : '/patient/notifications';

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-card/90 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobile}
            aria-label="Open navigation menu"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-card text-main hover:bg-muted lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="lg:hidden">
            <TheraposeLogo size="sm" subtitle={false} />
          </div>

          <div className="hidden lg:flex lg:flex-col">
            <span className="text-xs font-semibold uppercase tracking-wider text-secondary">
              THERAPOSE Care Workspace
            </span>
            <span className="text-sm font-bold text-main">
              {user?.role === 'admin'
                ? 'Physiotherapist Clinical Console'
                : `Welcome back, ${user?.name?.split(' ')[0] || 'Patient'}`}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Active patient selector & Clinical Protocol Assistant for physiotherapist console */}
          {user?.role === 'admin' && (
            <>
              <div className="hidden items-center gap-2 rounded-xl border border-primary/30 bg-primary/8 px-2.5 py-1.5 md:flex">
                <UserCheck className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <label htmlFor="header-active-patient" className="sr-only">
                  Active patient across all clinical pages
                </label>
                <select
                  id="header-active-patient"
                  value={selectedPatientId}
                  onChange={(e) => selectPatient(e.target.value)}
                  title="Active patient used across all physiotherapist pages"
                  className="max-w-[180px] cursor-pointer truncate bg-transparent text-xs font-bold text-main focus:outline-none"
                >
                  {patients.map((p) => (
                    <option key={p.id} value={p.id} className="bg-card text-main">
                      {p.id} — {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={() => setAssistantOpen(true)}
                title="Open Record-Grounded Clinical Protocol Assistant"
                className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-primary/30 bg-card px-3 text-xs font-semibold text-primary transition-colors hover:bg-primary/10"
              >
                <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="hidden xl:inline">Protocol Assistant</span>
              </button>
            </>
          )}

          {/* Quick demo role switcher for presentation ease */}
          <button
            type="button"
            onClick={onSwitchRole}
            title="Switch between Admin and Patient demo views"
            className="hidden h-11 items-center gap-2 rounded-xl border border-border bg-card px-3 text-xs font-semibold text-main transition-colors hover:bg-muted sm:inline-flex"
          >
            <ArrowLeftRight className="h-4 w-4 text-ai" aria-hidden="true" />
            <span>{user?.role === 'admin' ? 'Preview Patient' : 'Preview Admin'}</span>
          </button>

          {user?.role !== 'admin' && (
            <div className="hidden md:block">
              <TextSizeControl compact />
            </div>
          )}

          <ThemeToggle />

          <Link
            to={notificationsPath}
            aria-label="View notifications"
            className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-card text-main transition-colors hover:bg-muted"
          >
            <Bell className="h-5 w-5" aria-hidden="true" />
            <span className="absolute right-2.5 top-2.5 h-2.5 w-2.5 rounded-full bg-ai ring-2 ring-card" />
          </Link>
        </div>
      </div>
      {user?.role === 'admin' && (
        <ClinicalAssistantModal
          open={assistantOpen}
          onClose={() => setAssistantOpen(false)}
        />
      )}
    </header>
  );
}
