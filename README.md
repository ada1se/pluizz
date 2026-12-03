# Pluizz — ATPL Question Bank

Live app: https://ada1se.github.io/pluizz/

Lightweight Wayground-style quiz web app for ATPL exam practice across 6 subjects (9,587 questions total), built with React, TypeScript, Vite, and Tailwind CSS.

## Subjects

- **021 Airframe, Systems & Power Plant** — 2,115 questions
- **032 Performance** — 1,491 questions
- **033 Flight Planning & Monitoring** — 1,595 questions
- **040 Human Performance & Limitations** — 1,592 questions
- **061 General Navigation** — 1,582 questions
- **090 Communications** — 1,212 questions

## Features

- Top subject switcher bar with lazy-loaded per-subject question banks
- 50-question chunks per subject (`1–50`, `51–100`, ...) with randomized question and option order
- Instant feedback with configurable auto-advance delay (`1s`, `2s`, `3s`, `5s`, `10s`)
- Keyboard shortcuts (`1–4`), `Home` button, and end-of-session mistakes review
- Mobile and desktop responsive layout with formatted tables and lists

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```
