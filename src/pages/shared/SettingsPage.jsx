import React, { useState } from 'react';
import { Sun, Moon, Type, Accessibility, Bell, CheckCircle2, User } from 'lucide-react';
import { PageHeader, DemoBanner } from '@/components/common/StatCard';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { TextSizeControl } from '@/components/common/AccessibilityControls';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';
import { useLocalStorage } from '@/hooks/useLocalStorage';

export function SettingsPage() {
  const { theme, setTheme, reducedMotion, setReducedMotion } = useTheme();
  const { user, updateUserProfile } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [saved, setSaved] = useState(false);

  const [prefs, setPrefs] = useLocalStorage('therapose_notif_prefs', {
    sessionReminders: true,
    postureAlerts: true,
    appointmentAlerts: true,
    weeklySummary: false,
  });

  const handleSaveProfile = (e) => {
    e.preventDefault();
    updateUserProfile({ name: name.trim() || user?.name, email: email.trim() || user?.email });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6">
      <DemoBanner message="Theme, text size, motion, and notification preferences are saved in your browser's local storage." />

      <PageHeader
        title="Settings & Accessibility"
        description="Customize your THERAPOSE experience for maximum readability, comfort, and ease of use."
      />

      {saved && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-correct/30 bg-correct/12 px-4 py-3 text-sm font-semibold text-correct"
        >
          <CheckCircle2 className="h-5 w-5" />
          <span>Profile preferences saved locally.</span>
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-2">
        {/* Theme & Accessibility */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Accessibility className="h-5 w-5 text-primary" />
              <CardTitle>Appearance & Accessibility</CardTitle>
            </div>
            <CardDescription>All changes apply immediately across every page</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <p className="mb-2.5 text-sm font-bold text-main">Colour Theme</p>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setTheme('light')}
                  className={`flex items-center gap-3 rounded-2xl border-2 p-4 text-left transition-all ${
                    theme === 'light'
                      ? 'border-primary bg-primary/10'
                      : 'border-border bg-app hover:bg-muted'
                  }`}
                >
                  <Sun className="h-5 w-5 text-primary" />
                  <div>
                    <p className="text-sm font-bold text-main">Light Theme</p>
                    <p className="text-xs text-secondary">#F6F9FA • Crisp</p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setTheme('dark')}
                  className={`flex items-center gap-3 rounded-2xl border-2 p-4 text-left transition-all ${
                    theme === 'dark'
                      ? 'border-primary bg-primary/10'
                      : 'border-border bg-app hover:bg-muted'
                  }`}
                >
                  <Moon className="h-5 w-5 text-primary" />
                  <div>
                    <p className="text-sm font-bold text-main">Dark Theme</p>
                    <p className="text-xs text-secondary">#0E171B • Calm</p>
                  </div>
                </button>
              </div>
            </div>

            {user?.role !== 'admin' && (
              <div>
                <div className="mb-2.5 flex items-center gap-2">
                  <Type className="h-4 w-4 text-primary" />
                  <p className="text-sm font-bold text-main">Text Size (All-Age Reading Comfort)</p>
                </div>
                <TextSizeControl />
                <p className="mt-2 text-xs text-secondary">
                  Choose <strong>A+</strong> or <strong>A++</strong> for larger, easier-to-read labels and buttons.
                </p>
              </div>
            )}

            <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-app/60 p-4">
              <div>
                <p className="text-sm font-bold text-main">Reduce Motion</p>
                <p className="text-xs text-secondary">
                  Minimizes transitions and animated visual effects.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={reducedMotion}
                onClick={() => setReducedMotion((v) => !v)}
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                  reducedMotion ? 'bg-primary' : 'bg-border'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                    reducedMotion ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </CardContent>
        </Card>

        {/* Profile & Notifications */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <User className="h-5 w-5 text-primary" />
                <CardTitle>Profile Settings</CardTitle>
              </div>
              <CardDescription>Update your display name or email in demo mode</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div>
                  <label htmlFor="set-name" className="mb-1.5 block text-sm font-semibold text-main">
                    Full Name
                  </label>
                  <input
                    id="set-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="h-11 w-full rounded-xl border border-border bg-app px-4 text-sm text-main"
                  />
                </div>
                <div>
                  <label htmlFor="set-email" className="mb-1.5 block text-sm font-semibold text-main">
                    Email Address
                  </label>
                  <input
                    id="set-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-11 w-full rounded-xl border border-border bg-app px-4 text-sm text-main"
                  />
                </div>
                <Button type="submit">Save Profile Changes</Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Bell className="h-5 w-5 text-ai" />
                <CardTitle>Notification Preferences</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { key: 'sessionReminders', label: 'Daily Exercise Reminders' },
                { key: 'postureAlerts', label: 'Posture Safety Alerts' },
                { key: 'appointmentAlerts', label: 'Appointment Reminders' },
                { key: 'weeklySummary', label: 'Weekly Email Summary' },
              ].map((item) => (
                <label
                  key={item.key}
                  className="flex cursor-pointer items-center justify-between rounded-xl border border-border bg-app/60 px-4 py-3 text-sm font-semibold text-main"
                >
                  <span>{item.label}</span>
                  <input
                    type="checkbox"
                    checked={Boolean(prefs[item.key])}
                    onChange={(e) =>
                      setPrefs((prev) => ({ ...prev, [item.key]: e.target.checked }))
                    }
                    className="h-5 w-5 rounded accent-primary"
                  />
                </label>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
