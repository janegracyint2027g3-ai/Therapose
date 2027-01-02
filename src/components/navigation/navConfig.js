import {
  LayoutDashboard,
  Users,
  FileUp,
  ClipboardList,
  Camera,
  Dumbbell,
  History,
  ScanLine,
  FileImage,
  FileBarChart2,
  CalendarDays,
  Bell,
  Settings,
  UserCircle2,
  TrendingUp,
  Watch,
  Video,
  PlaySquare,
} from 'lucide-react';

export const ADMIN_NAV_GROUPS = [
  {
    section: 'OVERVIEW',
    items: [
      { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard },
    ],
  },
  {
    section: 'PATIENT MANAGEMENT',
    items: [
      { label: 'Patients', to: '/admin/patients', icon: Users },
      { label: 'Clinical Reports & Uploads', to: '/admin/clinical-reports', icon: FileUp },
      { label: 'Rehabilitation Plans', to: '/admin/rehab-plans', icon: ClipboardList },
    ],
  },
  {
    section: 'EXERCISE MONITORING',
    items: [
      { label: 'Assign Exercise', to: '/admin/assign-exercise', icon: Video },
      { label: 'Live Exercise Analysis', to: '/admin/live-analysis', icon: Camera },
      { label: 'Exercise Management', to: '/admin/exercises', icon: Dumbbell },
      { label: 'Session History', to: '/admin/session-history', icon: History },
      { label: 'IoT Monitoring', to: '/admin/iot-monitoring', icon: Watch, optional: true },
    ],
  },
  {
    section: 'CLINICAL REVIEW',
    items: [
      { label: 'Movement Assessment', to: '/admin/movement-assessment', icon: ScanLine },
      { label: 'X-ray Analysis', to: '/admin/xray-analysis', icon: FileImage },
      { label: 'Progress Reports', to: '/admin/reports', icon: FileBarChart2 },
      { label: 'Appointments', to: '/admin/appointments', icon: CalendarDays },
      { label: 'Notifications', to: '/admin/notifications', icon: Bell, badge: '3' },
    ],
  },
  {
    section: 'ADMINISTRATION',
    items: [
      { label: 'Settings', to: '/admin/settings', icon: Settings },
    ],
  },
];

// Flat alias retained for compatibility
export const ADMIN_NAV_ITEMS = ADMIN_NAV_GROUPS.flatMap((g) => g.items);

export const PATIENT_NAV_ITEMS = [
  { label: 'Dashboard', to: '/patient/dashboard', icon: LayoutDashboard },
  { label: 'My Profile', to: '/patient/profile', icon: UserCircle2 },
  { label: 'My Assigned Exercises', to: '/patient/assigned-exercises', icon: PlaySquare },
  { label: 'My Exercises', to: '/patient/exercises', icon: Dumbbell },
  { label: 'AI Exercise Assistant', to: '/patient/ai-assistant', icon: Camera },
  { label: 'Video History', to: '/patient/video-history', icon: History },
  { label: 'Posture Analysis', to: '/patient/posture-analysis', icon: ScanLine },
  { label: 'My Progress', to: '/patient/progress', icon: TrendingUp },
  { label: 'Wearable Monitoring', to: '/patient/wearables', icon: Watch },
  { label: 'Appointments', to: '/patient/appointments', icon: CalendarDays },
  { label: 'My Reports', to: '/patient/reports', icon: FileBarChart2 },
  { label: 'Notifications', to: '/patient/notifications', icon: Bell, badge: '2' },
  { label: 'Settings', to: '/patient/settings', icon: Settings },
];
