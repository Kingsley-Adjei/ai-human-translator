# LinguaBridge — Frontend

Real-time voice translation for Ghana's native tongues. **Frontend only** — built to be wired into a backend without structural conflicts.

**Stack:** Next.js (App Router) · JavaScript (no TypeScript) · CSS Modules · Framer Motion · lucide-react

---

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
```

Requires internet on first run/build to fetch the Sora & Space Mono fonts from Google Fonts.

---

## Project structure

```
src/
├── app/
│   ├── layout.js          # Root layout, fonts, metadata
│   ├── globals.css        # Design tokens (colors, radii, fonts) + base styles
│   └── page.js            # Page composition — assembles all sections
│
├── components/
│   ├── layout/            # Navbar, Footer (chrome shared across pages)
│   ├── sections/          # Hero, HowItWorks, LiveDemo, Heritage, Mission
│   └── ui/                # Reusable primitives:
│                          #   LanguageSelect, Waveform, StatItem, PatternBackground
│
├── data/
│   ├── languages.js       # Supported languages (swap for API response later)
│   └── content.js         # Marketing copy, demo exchange, stats
│
├── hooks/
│   └── useCountUp.js      # Scroll-triggered number count-up
│
└── lib/
    └── motion.js          # Shared Framer Motion variants
```

Each component owns a co-located `.module.css` file. Colours, spacing, and radii are
centralised as CSS variables in `globals.css` — change the brand in one place.

---

## Backend integration points

The frontend is intentionally decoupled. Hook the backend in at these spots:

| Where | File | What to do |
|-------|------|------------|
| Supported languages | `src/data/languages.js` | Replace the static `LANGUAGES` array with a fetch of the same shape (`{ code, name, accent, available }`). |
| Start a session | `src/components/sections/Hero.js` → `handleStart()` | Currently scrolls to the demo. Call your session-create endpoint with `{ speakerA, speakerB }` here. |
| Live translation | `src/components/sections/LiveDemo.js` | Replace the demo cycle (`DEMO_EXCHANGE` + `setInterval`) with your real-time transcript/audio stream. The `Waveform` and sync pulse are already state-driven. |
| Audio playback | `LiveDemo.js` → play buttons | Wire `onClick` on the play buttons to your synthesized-audio URLs. |

No global state library is included — add Zustand/Context at `src/lib/` if the
real-time session needs shared state across components.
