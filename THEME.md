# Theme Map — Pluizz

- **Active Theme:** `b1oVxsfY` (`[default]`) via `npx shadcn@latest apply --preset b1oVxsfY`
- **Central Theme Files:**
  - [index.css](file:///Users/qorap/Projects/pluizz/src/index.css) — Tailwind v4 `@theme inline` semantic tokens (`--background`, `--foreground`, `--card`, `--primary`, `--muted`, `--destructive`, `--success`, `--success-surface`, `--success-foreground`, `--border`, `--radius`) and `.quiz-rich` HTML table/list styles
  - [components.json](file:///Users/qorap/Projects/pluizz/components.json) — shadcn configuration (`base-sera` / neutral base)

## Themed Components
- [App.tsx](file:///Users/qorap/Projects/pluizz/src/App.tsx) — Top subject bar, 50-question chunk selector, quiz view, auto-advance delay controls, result summary & mistakes review (semantic tokens only)
- [button.tsx](file:///Users/qorap/Projects/pluizz/src/components/ui/button.tsx) — shadcn Button component (`b1oVxsfY` preset)
- [RichContent.tsx](file:///Users/qorap/Projects/pluizz/src/components/RichContent.tsx) — Sanitized HTML question/option renderer styled via `.quiz-rich`
