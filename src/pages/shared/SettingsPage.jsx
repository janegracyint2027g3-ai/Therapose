import React, { useRef, useState } from 'react';
import {
  Sun,
  Moon,
  Type,
  Accessibility,
  Bell,
  CheckCircle2,
  User,
  Camera,
  Trash2,
  Mail,
  Phone,
  AlertCircle,
} from 'lucide-react';
import { PageHeader, DemoBanner } from '@/components/common/StatCard';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { TextSizeControl } from '@/components/common/AccessibilityControls';
import { PatientAvatar } from '@/components/common/PatientAvatar';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';
import { usePatient } from '@/contexts/PatientContext';
import { useLocalStorage } from '@/hooks/useLocalStorage';

/**
 * Resize an uploaded image file to a crisp 256x256 square JPEG Data URL
 * so it persists reliably in localStorage without hitting quota limits.
 */
function resizeImageToDataUrl(file, size = 256) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = () => reject(new Error('Could not read the selected image file.'));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error('Failed to load the selected image file.'));
    reader.readAsDataURL(file);
  });
}

export function SettingsPage() {
  const { theme, setTheme, reducedMotion, setReducedMotion } = useTheme();
  const { user, updateUserProfile } = useAuth();
  const { updatePatient } = usePatient();
  const photoInputRef = useRef(null);

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || null);
  const [photoError, setPhotoError] = useState('');
  const [saved, setSaved] = useState(false);

  const [prefs, setPrefs] = useLocalStorage('therapose_notif_prefs', {
    sessionReminders: true,
    postureAlerts: true,
    appointmentAlerts: true,
    weeklySummary: false,
  });

  const handlePhotoSelect = async (e) => {
    const file = e.target.files?.[0];
    setPhotoError('');
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setPhotoError('Please choose a valid image file (JPG, PNG, or WebP).');
      return;
    }

    try {
      const dataUrl = await resizeImageToDataUrl(file, 256);
      setAvatarUrl(dataUrl);
    } catch (err) {
      setPhotoError(err?.message || 'Unable to process this image. Please try another photo.');
    } finally {
      if (photoInputRef.current) {
        photoInputRef.current.value = '';
      }
    }
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    const updatedFields = {
      name: name.trim() || user?.name,
      email: email.trim() || user?.email,
      phone: phone.trim(),
      avatarUrl,
    };

    updateUserProfile(updatedFields);

    // Keep patient record in sync so Physiotherapist Dashboard reflects changes immediately
    if (user?.role === 'patient' && user?.id) {
      updatePatient(user.id, updatedFields);
    }

    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6">
      <DemoBanner message="Profile photo, contact details, theme, text size, and notification preferences are saved locally and synced across views." />

      <PageHeader
        title="Settings & Accessibility"
        description="Customize your profile photo, contact details, and THERAPOSE viewing preferences."
      />

      {saved && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-correct/30 bg-correct/12 px-4 py-3 text-sm font-semibold text-correct"
        >
          <CheckCircle2 className="h-5 w-5" />
          <span>Profile &amp; contact details saved.</span>
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-2">
        {/* Theme & Accessibility */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Accessibility className="h-5 w-5 text-primary" />
              <CardTitle>Appearance &amp; Accessibility</CardTitle>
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
              <CardDescription>
                Update your profile photo, email address, and phone number
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveProfile} className="space-y-4">
                {/* Profile Photo (DP) Upload / Preview */}
                <div className="flex flex-col items-start gap-4 rounded-2xl border border-border bg-app/60 p-4 sm:flex-row sm:items-center">
                  <PatientAvatar
                    src={avatarUrl}
                    name={name || user?.name}
                    initials={user?.avatarInitials}
                    size="xl"
                    active
                  />
                  <div className="space-y-2">
                    <div>
                      <p className="text-sm font-bold text-main">Profile Photo</p>
                      <p className="text-xs text-secondary">
                        Upload a clear headshot (JPG, PNG, or WebP). Visible on your profile and care team lists.
                      </p>
                    </div>
                    <input
                      ref={photoInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoSelect}
                      className="sr-only"
                      aria-label="Upload profile photo"
                    />
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => photoInputRef.current?.click()}
                      >
                        <Camera className="h-4 w-4" aria-hidden="true" />
                        <span>{avatarUrl ? 'Change Photo' : 'Upload Photo'}</span>
                      </Button>
                      {avatarUrl && (
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => setAvatarUrl(null)}
                          className="text-unsafe hover:bg-unsafe/10 hover:text-unsafe"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                          <span>Remove</span>
                        </Button>
                      )}
                    </div>
                  </div>
                </div>

                {photoError && (
                  <div
                    role="alert"
                    className="flex items-center gap-2 rounded-xl border border-unsafe/30 bg-unsafe/10 px-3.5 py-2.5 text-xs font-semibold text-unsafe"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{photoError}</span>
                  </div>
                )}

                <div>
                  <label htmlFor="set-name" className="mb-1.5 block text-sm font-semibold text-main">
                    Full Name
                  </label>
                  <input
                    id="set-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="h-11 w-full rounded-xl border border-border bg-app px-4 text-sm text-main focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="set-email"
                      className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-main"
                    >
                      <Mail className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                      <span>Email Address</span>
                    </label>
                    <input
                      id="set-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="h-11 w-full rounded-xl border border-border bg-app px-4 text-sm text-main focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="set-phone"
                      className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-main"
                    >
                      <Phone className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                      <span>Phone Number</span>
                    </label>
                    <input
                      id="set-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98400 00000"
                      className="h-11 w-full rounded-xl border border-border bg-app px-4 text-sm text-main focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                    />
                  </div>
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
