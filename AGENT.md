# AGENT.md — Saporio AI Agent Engineering Guide

Welcome, AI Coding Agent. Read this file **before** planning, creating, or modifying any code in this repository.

Saporio is decomposed into **small, atomic GitHub tasks** specifically designed so that both frontier models and smaller local/open-weight models (such as **Qwen4 35B**) can execute each task reliably without context overload. Follow the architecture, stack rules, and ways of working below without deviation.

---

## 1. Project Overview & Core Domain Rules

**Saporio** is a **self-hosted, privacy-first family meal manager** covering recipes, pantry inventory, barcode & nutritional label scanning, intermittent fasting, daily calorie/macro intake tracking, smart meal-prep portion planning, and optional BYOK/local AI assistance.

### Non-Negotiable Domain Invariants

1. **Adult vs. Kid Role-Based Access Control (RBAC):**
   - Every household has **Adult** accounts (`role: "adult"`) and **Kid** profiles/accounts (`role: "kid"`).
   - **Kids can NEVER create, edit, or delete**: their own profile, other members' profiles, calorie/macro targets, dietary restrictions/allergies, intermittent fasting schedules, household settings, or AI provider configurations. Only an **Adult** can modify those resources.
   - Kid accounts may optionally have login credentials (username + password/PIN managed by an Adult) so older children can view their meals/portions and log eaten meals (when permitted), while toddlers can exist as non-login managed profiles.
   - Enforce `requireAdult` **on the Backend API** (never rely on Frontend route hiding alone).

2. **Multi-Member Calorie Scaling & Dietary Restrictions:**
   - Family members living together have **different daily calorie/macro targets** and **individual dietary restrictions** (`vegetarian`, `vegan`, `pescatarian`, `lactose_intolerant`, `gluten_free`, `nut_free`, `egg_free`, custom allergies, and excluded ingredients).
   - `allergy_strict` and `intolerance` restrictions must **never** be violated silently by recipe suggestions—either every ingredient satisfies all participating members' restrictions, or an explicit per-member ingredient substitution/split-prep instruction is modeled.
   - Meal plans and meal-prep batches calculate **exact per-person portion quantities (grams + servings + kcal/macros)** AND **summed raw ingredient totals** for cooking.

3. **Intermittent Fasting (Configurable by Day of Week & Hour):**
   - Intermittent fasting is configured **per member, per day of the week (`0 = Sunday` .. `6 = Saturday`)**, with `HH:mm` start and end eating-window hours (e.g., Mon–Fri `12:00`–`20:00`, Sat–Sun fasting disabled).
   - When planning meals for a given weekday, a member only participates in meal slots whose scheduled time falls inside their active eating window for that day. Their daily calorie/macro target is distributed **only across their participating meal slots**.

4. **Normalized Units & Nutrition Math:**
   - All catalog products/ingredients store canonical nutritional values **per `100g` (solids) or `100ml` (liquids)**, plus optional unit conversions (e.g., `1 piece = 55g`).
   - Store weights in grams (`g`), volumes in milliliters (`ml`), and energy in kilocalories (`kcal`) as numbers—avoid ad-hoc string parsing in business logic.

5. **Offline-First & Optional Configurable AI:**
   - Saporio must work **100% deterministically offline** without any external AI or cloud account (using the built-in USDA core food seed and deterministic portion/ranking solvers).
   - AI features (pantry recipe suggestions, split-prep cooking instructions, vision nutritional label parsing) are **per-user configurable** supporting both **local self-hosted models** (`Ollama`, `LM Studio`, `llama.cpp`, `vLLM` via OpenAI-compatible endpoints) and **cloud providers** (`OpenAI`, `Anthropic`, `Google Gemini`).

---

## 2. Locked Tech Stack (Do NOT Substitute Libraries)

To prevent dependency sprawl and inconsistent patterns across tasks, use **only** the standardized libraries below. Do **not** introduce alternatives listed in the "Forbidden Substitutes" column.

| Layer | Standardized Choice | Forbidden Substitutes (Do NOT Use) |
| :--- | :--- | :--- |
| **Package Manager & Monorepo** | `pnpm` workspaces (`pnpm@9+`) | `npm`, `yarn`, `lerna`, `nx` |
| **Language** | TypeScript `5.x` (`strict: true`, ESM) | Loose `any`, CommonJS `require()` |
| **Shared Contracts** | `zod` inside `packages/shared` (`@saporio/shared`) | `yup`, `joi`, `class-validator`, duplicate BE/FE interfaces |
| **Backend Runtime & HTTP** | Node.js `22 LTS` + `fastify` v5 + `fastify-type-provider-zod` | `express`, `koa`, `nestjs`, `hono` |
| **Database & ORM** | SQLite (`better-sqlite3`, WAL mode) + `drizzle-orm` + `drizzle-kit` | `prisma`, `typeorm`, `sequelize`, `knex`, `mongoose` |
| **Auth & Crypto** | Node `crypto.scrypt` (or `@node-rs/argon2`), `AES-256-GCM` for AI keys, HTTP-only signed session cookies (`@fastify/cookie`) | `passport`, plaintext keys, `localStorage` JWTs |
| **Frontend Build & UI** | React `19` + `vite` (Client-rendered SPA — **NO SSR / NO RSC**) | `next.js`, `remix`, `'use client'` / `'use server'` directives |
| **Frontend Routing** | `@tanstack/react-router` (file-based routing, type-safe search params) | `react-router-dom`, `wouter` |
| **Server State & Fetching** | `@tanstack/react-query` v5 + typed native `fetch` wrapper | `redux`, `apollo`, `axios`, manual `useEffect` data fetching |
| **Forms & Styling** | `react-hook-form` + `@hookform/resolvers/zod` + Tailwind CSS + `shadcn/ui` (Radix primitives) + `lucide-react` | `formik`, `mui`, `antd`, `styled-components`, CSS-in-JS |
| **Barcode & PWA** | `@zxing/browser` (camera barcode scan) + `vite-plugin-pwa` (Workbox) | Heavy native wrappers (`cordova`, `electron`) |
| **Testing** | `vitest` (unit + Fastify `.inject()` integration) + `@testing-library/react` | `jest`, `mocha` |
| **Linting & Formatting** | ESLint v9 (flat config) + Prettier | `tslint`, mixed quote/indent styles |

---

## 3. Canonical Monorepo Structure

Always place files in their designated workspace package and directory:

```text
saporio/
├── AGENTS.md                     # Always-on Ponytail lazy-senior-dev rules + includes AGENT.md
├── AGENT.md                      # This guide — Saporio stack, domain invariants & workflow
├── .agents/
│   └── skills/                   # Portable Ponytail skills (ponytail, review, audit, debt, task-to-pr, ...)
├── package.json                  # Workspace scripts: dev, build, lint, typecheck, test
├── pnpm-workspace.yaml           # Workspaces: apps/*, packages/*
├── tsconfig.base.json            # Shared strict TS compiler options
├── Dockerfile                    # Single-container production build (Fastify serves API + SPA)
├── docker-compose.yml            # Self-hosted deployment with /data volume
├── packages/
│   └── shared/                   # @saporio/shared — ZERO Node/DOM runtime dependencies
│       └── src/
│           ├── constants/        # Roles, dietary tags, allergens, units, weekdays, meal slots
│           ├── schemas/          # Zod schemas & z.infer<> types shared by API and Web
│           └── utils/            # Pure unit conversion & nutrition rounding helpers
├── apps/
│   ├── api/                      # @saporio/api — Fastify + Drizzle + SQLite
│   │   ├── data/seeds/           # Offline USDA core ingredients seed JSON
│   │   └── src/
│   │       ├── app.ts            # buildApp() factory (used by index.ts AND Vitest .inject())
│   │       ├── index.ts          # HTTP listener & startup migration runner
│   │       ├── config/env.ts     # Zod-validated environment config
│   │       ├── db/
│   │       │   ├── client.ts     # SQLite connection (PRAGMA journal_mode=WAL; foreign_keys=ON)
│   │       │   ├── migrate.ts    # Drizzle programmatic migrator
│   │       │   └── schema/       # Modular Drizzle SQLite tables per domain
│   │       ├── plugins/auth.ts   # Session auth decorator + requireAuth / requireAdult hooks
│   │       ├── utils/crypto.ts   # Password/PIN hashing + AES-256-GCM secret encryption
│   │       └── modules/          # Domain vertical slices:
│   │           └── <domain>/
│   │               ├── service.ts        # Business logic & DB queries (or pure solver files)
│   │               ├── routes.ts         # Fastify plugin using Zod type provider
│   │               └── __tests__/        # Unit & app.inject() route tests (in-memory SQLite)
│   └── web/                      # @saporio/web — React 19 + Vite + TanStack Router SPA
│       └── src/
│           ├── lib/              # api-client.ts, query-client.ts, offline-queue.ts
│           ├── hooks/            # TanStack Query hooks per domain (useFamily, usePantry, ...)
│           ├── components/
│           │   ├── ui/           # Reusable shadcn/ui primitives
│           │   ├── layout/       # AppShell, Sidebar, MobileBottomNav, RoleGuard
│           │   └── <domain>/     # Focused domain components (<250 LOC each)
│           └── routes/           # @tanstack/react-router file-based route tree
│               ├── __root.tsx
│               ├── setup.tsx
│               ├── login.tsx
│               └── _authenticated/
```

---

## 4. Ways of Working for AI Agents (Optimized for 35B & Frontier Models)

### 4.1 Scope Discipline & Context Hygiene
- **One GitHub Issue at a time:** Implement **only** what the assigned GitHub task specifies. Do not pre-build future epics or refactor unrelated modules.
- **Minimal Context Loading:** To keep your context clean and accurate:
  1. Read the assigned GitHub task description (paying close attention to **Target Files** and **Depends on**).
  2. Read the relevant schema in `packages/shared/src/schemas/`.
  3. Read only the directly related DB table/service/component files (typically 2–5 files).
- **Small Files Rule:** Keep every source file **under ~250 lines of code**. Split pure math/domain algorithms (e.g., `tdee-calculator.ts`, `fasting-window.ts`, `portion-solver.ts`) from Fastify HTTP routes and React components.

### 4.2 Contract-First Development Pattern
Whenever a feature spans layers, follow this strict bottom-up order:
1. **Shared Schema (`@saporio/shared`)**: Define request, response, and entity Zod schemas + `export type Foo = z.infer<typeof FooSchema>`.
2. **Pure Domain Logic**: Write pure TypeScript calculation/validation functions with zero I/O so they can be unit-tested deterministically.
3. **Database & Service (`@saporio/api`)**: Define Drizzle SQLite schema (`snake_case` columns mapped to `camelCase` TS fields) and service methods accepting a Drizzle `db` instance (enabling fast `:memory:` SQLite testing).
4. **Fastify Route (`@saporio/api`)**: Register routes with `fastify-type-provider-zod`, apply `preHandler: [app.requireAuth]` or `[app.requireAdult]`, and return standardized HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`).
5. **Frontend Query Hook & Component (`@saporio/web`)**: Import `@saporio/shared` types/schemas into `src/hooks/use<Domain>.ts` and validate forms with `zodResolver(Schema)`.

### 4.3 Coding & Error-Handling Standards
- **No `any` or `@ts-ignore`:** Use `unknown` + Zod `.safeParse()` when handling untrusted data (external APIs like OpenFoodFacts, scraped recipe HTML/JSON-LD, OCR output, or LLM JSON responses).
- **Consistent API Error Shape:** All Fastify error responses must return:
  ```json
  { "error": { "code": "FORBIDDEN_KID_ACCOUNT", "message": "Only adult accounts can modify family profiles.", "details": null } }
  ```
- **Security Rules:**
  - Never log or return `passwordHash`, session tokens, or decrypted AI provider `apiKey` values in any API response (return masked hints such as `"sk-...a9f2"` or `hasApiKey: true`).
  - Prefix all API endpoints with `/api/v1/...` (plus `/api/health` for container probes).
  - Always use parameterized Drizzle queries—never interpolate user strings into raw SQL.
- **AI Adapter Reliability:** Small and local LLMs can occasionally wrap JSON in markdown fences (` ```json ... ``` `). Always strip markdown code fences before calling `JSON.parse()` and validate the parsed object with a **Zod schema**, retrying or returning a clean structured error if validation fails.

### 4.4 Testing Requirements
- **Pure logic & `@saporio/shared`:** Unit tests with `vitest` covering edge cases (overnight fasting windows like `20:00–04:00`, zero-calorie water/spices, strict allergy conflicts, unit mismatches).
- **Backend `@saporio/api`:** Integration tests using `buildApp({ db: createTestDb() })` and Fastify's `app.inject()` against an isolated **in-memory SQLite database** with migrations applied—no live network port or external service mocks left unstubbed.
- **RBAC Tests:** Every mutating endpoint on protected resources **must** include a test proving a `kid` session receives `403 Forbidden` while an `adult` session succeeds.
- **Frontend `@saporio/web`:** Component/hook tests with `vitest` + `@testing-library/react` for critical interactive flows and TypeScript compilation check (`tsc --noEmit`).

### 4.5 Ponytail Operating Mode & Skills (`https://github.com/dietrichgebert/ponytail`)
Saporio integrates **Ponytail** ("lazy senior dev mode") via root `AGENTS.md` and `.agents/skills/ponytail*/SKILL.md`:
- **Smallest Complete Change:** Solve the entire assigned GitHub task with the least new code. Do not invent speculative abstractions, extra options, wrappers, or unrequested dependencies. Never cut validation at trust boundaries, RBAC (`requireAdult`), error handling, security, or tests for non-trivial logic.
- **Deliberate Shortcuts:** Mark any intentional shortcut with `// shortcut: <the limit>, <when to upgrade>` so `/ponytail-debt` can harvest them into a tracked ledger.
- **Bundled Workspace Skills (`.agents/skills/`):**
  - `ponytail` (`/ponytail [lite|full|ultra]`): Lazy senior dev coding discipline (active by default via `AGENTS.md`).
  - `ponytail-task-to-pr` (`/ponytail-task-to-pr #<issue>`): Implements a GitHub issue on a branch, opens a PR, and runs automated fresh-reviewer GitHub PR review rounds until zero findings remain (never auto-merges, works seamlessly with `main` branch protection).
  - `ponytail-review` (`/ponytail-review`): Reviews uncommitted diffs, branches, or PRs for correctness, security, load, missing tests, and unnecessary lines.
  - `ponytail-audit` (`/ponytail-audit`) & `ponytail-debt` (`/ponytail-debt`): Full-repo quality audit and `shortcut:` debt ledger harvester.

---

## 5. Mandatory Verification Commands

Before considering any task finished or opening a Pull Request, run the verification command listed in the GitHub task, plus workspace checks:

```bash
# Install dependencies
pnpm install

# Run checks for a single package while iterating (fast feedback for 35B agents)
pnpm --filter @saporio/shared test
pnpm --filter @saporio/shared typecheck

pnpm --filter @saporio/api test
pnpm --filter @saporio/api typecheck

pnpm --filter @saporio/web test
pnpm --filter @saporio/web typecheck

# Full workspace verification gate (must exit 0 before opening PR)
pnpm lint && pnpm typecheck && pnpm test && pnpm build
```

---

## 6. Git Branching & Pull Request Workflow

1. **Branch naming:** Create a dedicated branch from `main` named after the issue type and number:
   - `chore/<issue-number>-short-slug` (e.g., `chore/14-pnpm-workspace-init`)
   - `feat/<issue-number>-short-slug` (e.g., `feat/38-fasting-window-resolver`)
   - `fix/<issue-number>-short-slug`
2. **Commit messages:** Use **Conventional Commits** referencing the issue:
   - `feat(fasting): add per-weekday eating window resolver (#38)`
   - `feat(auth): enforce requireAdult guard on member profile updates (#25)`
3. **Pull Requests:**
   - Keep each PR scoped strictly to its single GitHub issue (`Closes #<issue-number>` in PR body).
   - Never push directly to `main` unless explicitly instructed by the repository owner.
   - Do not commit `.env`, SQLite `.db` / `.db-wal` / `.db-shm` files, or secrets.
