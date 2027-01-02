import React from 'react';
import { NavLink } from 'react-router-dom';
import { X, LogOut, ShieldCheck } from 'lucide-react';
import { TheraposeLogo } from '@/components/common/TheraposeLogo';
import { PatientAvatar } from '@/components/common/PatientAvatar';
import { cn } from '@/lib/utils';

export function Sidebar({ items, groups, roleLabel, user, onLogout, mobileOpen, onCloseMobile }) {
  const renderNavItem = (item) => {
    const Icon = item.icon;
    return (
      <li key={item.to}>
        <NavLink
          to={item.to}
          onClick={onCloseMobile}
          className={({ isActive }) =>
            cn(
              'group flex min-h-[42px] items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors',
              isActive
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-secondary hover:bg-muted hover:text-main'
            )
          }
        >
          {({ isActive }) => (
            <>
              <Icon
                className={cn(
                  'h-4 w-4 shrink-0',
                  isActive ? 'text-primary-foreground' : 'text-secondary group-hover:text-main'
                )}
                aria-hidden="true"
              />
              <span className="truncate">{item.label}</span>
              {item.badge && (
                <span
                  className={cn(
                    'ml-auto inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[11px] font-bold',
                    isActive
                      ? 'bg-primary-foreground/20 text-primary-foreground'
                      : 'bg-ai/15 text-ai'
                  )}
                >
                  {item.badge}
                </span>
              )}
              {item.optional && !item.badge && (
                <span
                  className={cn(
                    'ml-auto rounded-md px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide',
                    isActive
                      ? 'bg-primary-foreground/20 text-primary-foreground'
                      : 'bg-muted text-secondary'
                  )}
                >
                  Ext
                </span>
              )}
            </>
          )}
        </NavLink>
      </li>
    );
  };

  const sidebarBody = (
    <div className="flex h-full flex-col border-r border-border bg-card">
      {/* Brand header */}
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <TheraposeLogo
          size="md"
          subtitle={roleLabel === 'admin' ? 'Clinician Portal' : 'Patient Companion'}
        />
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-border text-secondary hover:bg-muted hover:text-main lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Role indicator pill */}
      <div className="px-4 pt-4">
        <div className="flex items-center gap-2 rounded-xl bg-primary/10 px-3 py-2 text-xs font-semibold text-primary">
          <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{roleLabel === 'admin' ? 'Admin / Physiotherapist' : 'Patient Dashboard'}</span>
        </div>
      </div>

      {/* Navigation items */}
      <nav aria-label="Main navigation" className="flex-1 overflow-y-auto px-3 py-4">
        {groups ? (
          <div className="space-y-5">
            {groups.map((group) => (
              <div key={group.section}>
                <p className="mb-1.5 px-3 text-[11px] font-bold uppercase tracking-wider text-secondary/80">
                  {group.section}
                </p>
                <ul className="space-y-1">{group.items.map(renderNavItem)}</ul>
              </div>
            ))}
          </div>
        ) : (
          <ul className="space-y-1">{(items || []).map(renderNavItem)}</ul>
        )}
      </nav>

      {/* Signed-in user footer */}
      <div className="border-t border-border p-4">
        <div className="mb-3 flex items-center gap-3 rounded-xl bg-app p-2.5">
          <PatientAvatar
            src={user?.avatarUrl}
            name={user?.name}
            initials={user?.avatarInitials || 'TP'}
            size="sm"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-main">{user?.name}</p>
            <p className="truncate text-xs text-secondary">{user?.roleLabel}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-border bg-card px-3 text-sm font-semibold text-main transition-colors hover:border-unsafe/40 hover:bg-unsafe/10 hover:text-unsafe"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-72">
        {sidebarBody}
      </aside>

      {/* Mobile drawer sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-main/40 backdrop-blur-sm"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] shadow-2xl">
            {sidebarBody}
          </aside>
        </div>
      )}
    </>
  );
}
