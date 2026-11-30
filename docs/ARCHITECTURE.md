# JavaMastery — Architecture

A Java learning and interview-preparation platform: zero to confident Java developer.

## 1. High-level architecture

```
┌──────────────────────────┐        REST/JSON         ┌───────────────────────────┐
│  React + TS SPA (Vite)   │  ─────────────────────▶  │  Spring Boot 3 (Java 21)  │
│  Tailwind, Framer Motion │  ◀─────────────────────  │  REST API + Spring Sec    │
│  Lucide, SVG animations  │        JWT auth          │  Spring Data JPA          │
└──────────┬───────────────┘                          └──────┬───────────┬────────┘
           │ localStorage (offline cache                     │           │ HTTP (internal only)
           │ of progress until Phase 7)                      ▼           ▼
           │                                        ┌──────────────┐ ┌──────────────────────┐
           │                                        │ PostgreSQL   │ │ Code Runner Sandbox  │
           │                                        │ users, prog, │ │ (Judge0 / Piston in  │
           │                                        │ quizzes, ... │ │ Docker, no network,  │
           │                                        └──────────────┘ │ CPU/mem/time limits) │
           │                                                         └──────────────────────┘
```

* **Frontend** — single-page app. Content (topics, lessons, MCQs) ships as typed
  TypeScript data modules in Phases 1–5, so the app works with no backend. In Phase 6 the
  same shapes are served by the API (content can be seeded into Postgres from the same JSON).
* **Backend** — Spring Boot 3.x on Java 21. Layered: `controller → service → repository → entity`,
  DTOs at the edges, global exception handler, JWT security.
* **Code execution** — user code is **never** executed in the Spring Boot JVM. The backend
  forwards source to an isolated sandbox container (Piston or Judge0) with: no network,
  read-only FS, 256 MB memory, 5 s wall time, process limit. Rate limited per user.
* **Database** — PostgreSQL 16. Schema in `backend/src/main/resources/db/schema.sql`
  (Flyway migration `V1__init.sql` in Phase 6).

## 2. Folder structure

```
java-mastery/
├── docs/
│   └── ARCHITECTURE.md
├── frontend/                        # Phase 1–5, 7–9 (UI)
│   ├── src/
│   │   ├── main.tsx, App.tsx        # router
│   │   ├── components/
│   │   │   ├── layout/              # AppShell, TopNav, Footer
│   │   │   ├── ui/                  # Card, Badge, ProgressBar, StatCard ...
│   │   │   ├── lesson/              # LessonRenderer, CodeBlock, LineByLine, StepExecution
│   │   │   ├── animations/          # JvmFlow, HashMapViz, ArrayListViz, ... + Player controls
│   │   │   └── quiz/                # QuizEngine
│   │   ├── content/
│   │   │   ├── syllabus.ts          # 17 modules → topics (single source of truth)
│   │   │   ├── types.ts             # Topic, Lesson, Mcq, InterviewQ ... types
│   │   │   ├── lessons/             # full lesson content per topic (m1/what-is-java.ts ...)
│   │   │   ├── practice.ts          # coding problems
│   │   │   └── interview.ts         # interview questions
│   │   ├── store/progress.tsx       # progress context (localStorage → API in Phase 7)
│   │   ├── lib/                     # adaptive recommendations, helpers
│   │   └── pages/                   # Home, Dashboard, Syllabus, Topic, Animations,
│   │                                # Playground, Quiz, Practice, Interview, Progress
│   └── ...
└── backend/                         # Phase 6+
    ├── pom.xml
    └── src/main/java/com/javamastery/
        ├── JavaMasteryApplication.java
        ├── config/          # SecurityConfig, CorsConfig, JwtFilter
        ├── controller/      # AuthController, ContentController, ProgressController,
        │                    # QuizController, CodeRunController, InterviewController
        ├── service/         # business logic, adaptive engine
        ├── repository/      # Spring Data JPA interfaces
        ├── entity/          # JPA entities (match schema.sql)
        ├── dto/             # request/response records
        ├── exception/       # GlobalExceptionHandler, custom exceptions
        └── sandbox/         # SandboxClient (HTTP client to Piston/Judge0)
```

## 3. REST API (Phase 6/7 plan)

| Method | Path | Purpose |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | JWT auth |
| GET  | /api/modules, /api/topics/{slug} | syllabus + lesson content |
| GET/PUT | /api/progress, /api/progress/{topicSlug} | topic status, last visited |
| POST | /api/quiz/{topicSlug}/attempts | submit answers, get score + explanations |
| GET  | /api/quiz/attempts?topic= | attempt history |
| POST/DELETE | /api/bookmarks/{topicSlug} | bookmarks |
| POST | /api/code/run | sandboxed execution `{source, stdin}` → `{stdout, stderr, compileError, timeMs}` |
| GET  | /api/practice/daily | 5 daily challenges |
| POST | /api/mock-interviews, /api/mock-interviews/{id}/answers | mock interview mode |
| GET  | /api/analytics/me | dashboard metrics, strong/weak topics, streak |

## 4. Phases

| Phase | Scope | Status |
|---|---|---|
| 1 | Full UI shell, all 10 pages, navigation, syllabus of 17 modules, local progress | **done** |
| 2 | Content system: typed lesson schema (13-step teaching structure), renderer | partly (schema + renderer + sample lessons) |
| 3 | Lessons with diagrams + animations for every topic | started (JVM, HashMap, ArrayList, Stream, Threads, Spring Boot flow) |
| 4 | MCQ engine: 10 Qs/topic, explanations, attempts, topic performance | engine done; Qs added per topic |
| 5 | Playground wired to sandbox | UI done, runner pending backend |
| 6 | Spring Boot + Postgres | schema ready |
| 7 | Login, server-side progress, bookmarks, analytics | |
| 8 | Interview prep, coding practice, daily challenge, mock interview | UI started |
| 9 | Testing + polish | |
