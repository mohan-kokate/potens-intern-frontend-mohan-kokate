# Seva Setu - Multilingual Civic PWA

Frontend Q1 submission for the Potens Internship 2026 take-home assignment.

Seva Setu is a mobile-first civic issue reporting PWA. A resident can choose a category, describe an issue with text, photo, and optional voice input, then receive a locally saved reference ID. The interface supports English and Marathi across all labels, buttons, helper text, and placeholders.

## Tech Stack

- React 19
- Vite
- TypeScript
- Vanilla CSS
- Web Speech API
- Service Worker + Web App Manifest
- localStorage persistence

I used Vanilla CSS instead of Tailwind because this is a small, focused PWA and the assignment allowed it with a design justification. The result avoids extra CSS tooling while keeping the UI fast on low-bandwidth connections.

## How To Run

```bash
npm install
npm run dev
```

Open `http://127.0.0.1:5173/`.

For a production build:

```bash
npm run build
npm run preview
```

On Windows PowerShell, use `npm.cmd` if script execution policy blocks `npm`:

```bash
npm.cmd run dev
npm.cmd run build
```

## What Was Built

- Three ordered screens: category, details, confirmation.
- Complete bilingual toggle for English and Marathi.
- Voice input on the details screen through the Web Speech API.
- Optional photo upload with local preview.
- PWA manifest, service worker, theme color, and install-ready shell.
- Submissions saved in localStorage with generated reference IDs.
- Recent local reports list.
- Slow-3G-conscious UI: no remote assets, no heavy images, compact CSS, and cached app shell.
- Thoughtful micro-interaction: the confirmation checkmark animates after the report is saved.

## Design Decisions

The product is meant for ordinary civic users, so the interface uses plain language, large tap targets, and a single decision per screen. Marathi was chosen because it is locally relevant for Pune/Maharashtra users. Category cards include short context lines so users can choose confidently without needing a help page.

The visual style is intentionally quiet: civic teal for trust, yellow for action, high contrast text, and restrained motion. The app does not depend on remote images or fonts, which keeps it usable under throttled or unreliable network conditions.

Submissions are stored locally because the brief explicitly required no backend. Photos are converted to data URLs and kept on-device for the demo.

## Broken Or Unfinished

- Voice input depends on browser support. Chrome supports it; some browsers do not.
- The service worker caches the app shell and visited assets, but there is no background sync queue because there is no backend endpoint.
- I did not include a Lighthouse screenshot in this version.
- I did not build the optional status tracker stretch view.

## What I Would Build Next

- Add IndexedDB for more reliable storage of photo-heavy reports.
- Add an offline queue and background sync once a backend exists.
- Add a status tracker with four clear states: received, assigned, in progress, resolved.
- Add Lighthouse/WCAG fixes based on an actual audit pass.
- Add Playwright tests for the three-screen flow and language toggle.

## 150-Word Approach Summary

I built Seva Setu as a focused mobile-first civic reporting PWA rather than a feature-heavy demo. The assignment asked for taste, multilingual support, and low-bandwidth awareness, so I kept the flow to one decision per screen: choose a civic category, describe the issue, then receive a reference ID. I chose English and Marathi because Marathi is locally relevant for Pune/Maharashtra users. The interface uses large touch targets, plain helper text, no remote assets, and a restrained civic color palette so it remains usable on slow 3G. I used React, TypeScript, Vite, localStorage, a web manifest, and a service worker. The details screen supports text, photo upload, and optional Web Speech API voice input. Submissions persist locally with generated reference IDs and appear in a recent reports list. The main tradeoff is that offline storage is local-only; background sync would need a backend.

## AI Use Log

- Codex / ChatGPT: approximately 20 messages. Used for reading the brief from pasted text, choosing Frontend Q1, planning the implementation, writing the React/TypeScript/CSS/PWA code, fixing build issues, and drafting this README.
