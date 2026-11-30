# JavaMastery — Java Learning & Interview Preparation Platform

Zero Java knowledge → confident Java developer → interview ready.

## Run the app (Phase 1)

Requirements: Node.js 18+ (tested with Node 20).

```bash
cd frontend
npm install
npm run dev          # open http://localhost:5173
```

Production build: `npm run build && npm run preview`.

Progress, quiz attempts, bookmarks and streaks are saved in the browser (localStorage),
so they survive refreshes. Phase 7 moves them to the Spring Boot API + PostgreSQL.

## What is where

| Path | Purpose |
|---|---|
| `docs/ARCHITECTURE.md` | Architecture, folder structure, REST API plan, phase status |
| `backend/src/main/resources/db/schema.sql` | PostgreSQL schema (users, content, MCQs, progress, attempts, bookmarks, streak, submissions, daily challenge, mock interviews) |
| `frontend/src/content/syllabus.ts` | All 17 modules / 311 topics (single source of truth) |
| `frontend/src/content/types.ts` | Lesson model — the 13-step teaching structure + 10 MCQs |
| `frontend/src/content/lessons/` | Full lessons (add a file + register it in `index.ts`) |
| `frontend/src/content/practice.ts` | Coding problems + daily challenge rotation |
| `frontend/src/content/interview.ts` | Interview question bank (used by mock interview) |
| `frontend/src/components/animations/` | Step player + 9 animated scenes |
| `frontend/src/components/quiz/QuizEngine.tsx` | MCQ engine |
| `frontend/src/lib/analytics.ts` | Dashboard metrics, streak, strong/weak topics, adaptive advice |

## Adding a lesson

1. Create `frontend/src/content/lessons/<topic-slug>.ts` exporting a `Lesson` (see `m2-constructors.ts`).
   The slug is `m<module>-<slugified title>`, e.g. `m4-internal-working-of-hashmap`.
2. Register it in `lessons/index.ts`. It then appears on the topic page, in MCQ Tests, and in the sidebar with a ✦.
