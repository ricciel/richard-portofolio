# Atelier Luxury Portfolio & Gemini AI Concierge

An Obsidian Dark & Champagne Gold personal branding portfolio tailored for Creative Directors, UI/UX Designers, and Brand Architects—equipped with an interactive **Atelier AI Concierge** powered by the **Gemini Interactions API (`gemini-4-hydrogen`)**.

## Structure

- `index.html` — Semantic editorial layout (Hero, Marquee, Selected Commissions, Pillars of Craft, Philosophy, Embedded AI Concierge, Case Study Modal & Slide-Over Drawer)
- `styles.css` — Obsidian & Champagne Gold design system, typography pairing (`Cormorant Garamond` + `Plus Jakarta Sans` + `JetBrains Mono`), subtle grain & cursor spotlight
- `portfolio-data.js` — Single-file config for your name, headline, case studies, services, testimonials, and concierge prompts
- `portfolio-ui.js` — Interactive case study modal, bilingual engine, video theater, and multi-turn AI Concierge client (auto-detects `/api/concierge` or gracefully falls back to built-in Demo Mode)
- `api/concierge.js` — Serverless handler using `@google/genai` (`interactions.create` with `gemini-4-hydrogen`, `system_instruction`, and `previous_interaction_id`)
- `scripts/local-server.mjs` — Zero-bloat local Node.js server for static files + `/api/concierge`
- `assets/` — Custom Obsidian & Champagne Gold SVG editorial illustrations

## Quick Start

### 1. Preview Immediately (Static)
Open `index.html` directly in your browser. The UI, animations, case study modal, and **Interactive Demo Mode** of the Atelier Concierge work out of the box.

### 2. Enable Live Gemini 4 Hydrogen Concierge (Node.js / Vercel)
1. Install Node.js (>= 20) and dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and add your key from [Google AI Studio](https://aistudio.google.com/apikey):
   ```env
   GEMINI_API_KEY=your_actual_key_here
   ```
3. Start the server:
   ```bash
   npm start
   ```
   Open `http://localhost:3000`. The Concierge badge will automatically switch to **`Live · Gemini 4 Hydrogen`**.

## Personalizing Your Portfolio

Open `portfolio-data.js` and edit `window.PORTFOLIO_DATA` (name, role, stats, case studies, services, email, and social links). Both the website UI and the Gemini AI Concierge automatically use your updated data.
