# THERAPOSE – AI-Driven Intelligent Physiotherapy & Rehabilitation Assistant

Final-year B.E. Computer Science frontend prototype built with **React + Vite**, **JavaScript**, **Tailwind CSS**, **shadcn/ui-style primitives**, **Lucide React**, **React Router DOM**, and **Recharts**.

> **Demo Prototype Notice:** All patients, AI posture overlays, joint measurements, X-ray observations, IoT sensor readings, and reports are realistic but **fictional demonstration data**. No real AI inference, webcam video processing, X-ray diagnosis, IoT hardware streaming, or backend database integration is active in this build.

## Official Colour Palette

| Role | Light Theme | Dark Theme |
|---|---|---|
| Background | `#F6F9FA` | `#0E171B` |
| Cards | `#FFFFFF` | `#162329` |
| Main text | `#102A33` | `#E6F0F2` |
| Secondary text | `#4F6670` | `#9DB2BA` |
| Primary buttons & active menu | `#0F766E` | `#2DD4BF` |
| AI insights accent | `#4F46E5` | `#A5B4FC` |
| Correct posture | `#15803D` | `#4ADE80` |
| Needs adjustment | `#B45309` | `#FBBF24` |
| Unsafe movement | `#B91C1C` | `#F87171` |

Tokens are configured as CSS variables in `src/styles/index.css` and mapped into semantic Tailwind colors in `tailwind.config.js`.

## Getting Started

```bash
npm install
npm run dev
```

Build for production (Vercel-ready with `vercel.json` SPA rewrites):

```bash
npm run build
npm run preview
```

## Demo Login

The login screen (`/login`) provides one-click **Patient Demo** (`Ramesh Krishnan`) and **Physiotherapist / Admin** (`Dr. Meera Subramanian`) role selection with pre-filled demo credentials. You can also switch between Admin and Patient views directly from the top header bar.

## Key Features

- **Two role-specific, protected dashboards** with responsive sidebar navigation (11 items each).
- **All-age accessibility**: `A / A+ / A++` root text-size controls, high-contrast tokens, large buttons, keyboard focus indicators, skip-to-content link, and reduced-motion support.
- **Persistent preferences**: Theme, text size, reduced motion, demo user session, and notification toggles stored in `localStorage`.
- **Interactive modules**: Searchable patient management with add-patient modal, interactive skeleton posture scenarios, exercise library with assignment/completion, AI Exercise Assistant with live timer & repetition counter, IoT telemetry charts, local X-ray image preview, appointments scheduler, downloadable demo reports, notifications filter, and settings.
- **Future integration architecture**: See `src/services/apiArchitecture.js` for clean adapter slots prepared for Supabase, FastAPI/MediaPipe computer vision, and BLE/MQTT IoT sensors.
