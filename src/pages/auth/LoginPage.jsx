import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  Stethoscope,
  UserRound,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  Accessibility,
} from 'lucide-react';
import { TheraposeLogo } from '@/components/common/TheraposeLogo';
import { ThemeToggle, TextSizeControl } from '@/components/common/AccessibilityControls';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Modal } from '@/components/common/Modal';
import { useAuth } from '@/contexts/AuthContext';
import { usePatient } from '@/contexts/PatientContext';
import { cn } from '@/lib/utils';

export function LoginPage() {
  const { login, demoAccounts } = useAuth();
  const { patients } = usePatient();
  const navigate = useNavigate();

  const [role, setRole] = useState('patient');
  const [selectedDemoPatientId, setSelectedDemoPatientId] = useState(
    patients[0]?.id || demoAccounts.patient.id
  );
  const [email, setEmail] = useState(patients[0]?.email || demoAccounts.patient.email);
  const [password, setPassword] = useState('Therapose@2026');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const selectRole = (selectedRole) => {
    setRole(selectedRole);
    if (selectedRole === 'patient') {
      const target = patients.find((p) => p.id === selectedDemoPatientId) || patients[0];
      setEmail(target?.email || demoAccounts.patient.email);
    } else {
      setEmail(demoAccounts.admin.email);
    }
    setError('');
  };

  const handleSelectDemoPatient = (patientId) => {
    setSelectedDemoPatientId(patientId);
    const target = patients.find((p) => p.id === patientId);
    if (target?.email) setEmail(target.email);
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim()) {
      setError('Please enter your email address to continue.');
      return;
    }
    if (password.trim().length < 4) {
      setError('Please enter a password (at least 4 characters for demo login).');
      return;
    }
    login({
      email,
      role,
      patientId: role === 'patient' ? selectedDemoPatientId : undefined,
    });
    navigate(role === 'admin' ? '/admin/dashboard' : '/patient/dashboard');
  };

  const handleForgotSubmit = (e) => {
    e.preventDefault();
    setResetSent(true);
  };

  return (
    <div className="min-h-screen bg-app text-main">
      {/* Top accessibility bar */}
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <TheraposeLogo size="md" subtitle="AI Physiotherapy & Rehabilitation" />
        <div className="flex items-center gap-2">
          <div className="hidden sm:block">
            <TextSizeControl compact />
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl items-center gap-8 px-4 pb-12 pt-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:pt-8">
        {/* Left brand & accessibility overview */}
        <section className="space-y-6 lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-xs font-semibold text-primary">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Intelligent Physiotherapy &amp; Rehabilitation Platform</span>
          </div>

          <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight text-main sm:text-4xl lg:text-5xl">
            Intelligent rehabilitation designed for{' '}
            <span className="text-primary">every generation.</span>
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-secondary">
            THERAPOSE brings together guided physiotherapy, AI-assisted posture insights, wearable sensor monitoring, and clinician care plans inside one calm, high-contrast, easy-to-read workspace.
          </p>

          <div className="grid gap-3 sm:grid-cols-2">
            {[
              {
                icon: Accessibility,
                title: 'All-Age Friendly UI',
                desc: 'Adjustable text size, clear labels & high contrast for elderly patients.',
              },
              {
                icon: ShieldCheck,
                title: 'Role-Based Workspaces',
                desc: 'Dedicated dashboards for Physiotherapists and Patients.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-3 rounded-2xl border border-border bg-card p-4 shadow-card"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-primary">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-main">{item.title}</p>
                    <p className="mt-0.5 text-xs text-secondary">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <p className="text-xs text-secondary">
            <strong>Notice:</strong> This prototype runs locally with fictional demo accounts. No real patient records, medical diagnoses, or external AI models are active.
          </p>
        </section>

        {/* Right login card */}
        <section className="lg:col-span-6">
          <Card className="mx-auto max-w-lg p-6 sm:p-8">
            <div className="mb-6 space-y-1">
              <h2 className="font-display text-2xl font-extrabold text-main">Sign in to THERAPOSE</h2>
              <p className="text-sm text-secondary">
                Choose a demo role below to explore the complete application.
              </p>
            </div>

            {/* Role selection */}
            <div
              className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2"
              role="radiogroup"
              aria-label="Select demo account role"
            >
              {[
                {
                  id: 'patient',
                  title: 'Patient Demo',
                  subtitle: 'Ramesh Krishnan',
                  icon: UserRound,
                },
                {
                  id: 'admin',
                  title: 'Physiotherapist',
                  subtitle: 'Dr. Meera S.',
                  icon: Stethoscope,
                },
              ].map((option) => {
                const Icon = option.icon;
                const active = role === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => selectRole(option.id)}
                    className={cn(
                      'flex items-center gap-3 rounded-2xl border-2 p-3.5 text-left transition-all',
                      active
                        ? 'border-primary bg-primary/10 text-main shadow-sm'
                        : 'border-border bg-app/60 text-secondary hover:border-primary/40 hover:bg-muted'
                    )}
                  >
                    <div
                      className={cn(
                        'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl',
                        active ? 'bg-primary text-primary-foreground' : 'bg-card text-secondary border border-border'
                      )}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-main">{option.title}</p>
                      <p className="truncate text-xs text-secondary">{option.subtitle}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {role === 'patient' && patients.length > 0 && (
                <div>
                  <label htmlFor="demo-patient-select" className="mb-1.5 block text-sm font-semibold text-main">
                    Patient Account
                  </label>
                  <select
                    id="demo-patient-select"
                    value={selectedDemoPatientId}
                    onChange={(e) => handleSelectDemoPatient(e.target.value)}
                    className="h-12 w-full rounded-xl border border-border bg-app px-3.5 text-sm font-medium text-main focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                  >
                    {patients.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.id}) — {p.condition}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label htmlFor="login-email" className="mb-1.5 block text-sm font-semibold text-main">
                  Email Address
                </label>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-secondary"
                    aria-hidden="true"
                  />
                  <input
                    id="login-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    placeholder="name@therapose.health"
                    className="h-12 w-full rounded-xl border border-border bg-app pl-11 pr-4 text-sm font-medium text-main placeholder:text-secondary/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="login-password" className="text-sm font-semibold text-main">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setResetEmail(email);
                      setResetSent(false);
                      setForgotOpen(true);
                    }}
                    className="text-xs font-semibold text-primary hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-secondary"
                    aria-hidden="true"
                  />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    className="h-12 w-full rounded-xl border border-border bg-app pl-11 pr-12 text-sm font-medium text-main focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-secondary hover:bg-muted hover:text-main"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-unsafe/30 bg-unsafe/10 px-4 py-2.5 text-sm font-medium text-unsafe"
                >
                  {error}
                </div>
              )}

              <Button type="submit" size="lg" className="w-full">
                <span>Enter {role === 'admin' ? 'Admin' : 'Patient'} Dashboard</span>
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Button>
            </form>

            <div className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-muted/70 px-3 py-2 text-xs text-secondary">
              <CheckCircle2 className="h-4 w-4 text-correct" aria-hidden="true" />
              <span>Demo credentials are pre-filled for instant preview.</span>
            </div>
          </Card>
        </section>
      </main>

      {/* Forgot password modal */}
      <Modal
        open={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Reset your password"
        description="Enter your registered email address. In this demo prototype, no real email is sent."
      >
        {resetSent ? (
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-xl border border-correct/30 bg-correct/10 p-4 text-sm text-correct">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <p className="font-bold">Simulated reset link prepared</p>
                <p className="mt-1 text-main">
                  When connected to Supabase Auth, a password reset link will be sent to{' '}
                  <strong>{resetEmail || 'your email'}</strong>.
                </p>
              </div>
            </div>
            <Button onClick={() => setForgotOpen(false)} className="w-full">
              Return to Sign In
            </Button>
          </div>
        ) : (
          <form onSubmit={handleForgotSubmit} className="space-y-4">
            <div>
              <label htmlFor="reset-email" className="mb-1.5 block text-sm font-semibold text-main">
                Account Email
              </label>
              <input
                id="reset-email"
                type="email"
                required
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                placeholder="name@example.com"
                className="h-12 w-full rounded-xl border border-border bg-app px-4 text-sm text-main focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setForgotOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Send Demo Reset Link</Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
