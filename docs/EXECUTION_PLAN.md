# Saporio — Master Execution Plan & Task Roadmap

This execution plan breaks **Saporio** down from zero code to a production-ready, self-hosted family meal manager into **8 sequential Milestones (Phases)**, **12 Epics**, and **85 atomic GitHub tasks** (`T00`–`T84`).

Every task is specifically scoped (1–4 files, single architectural layer, explicit Zod contract, and deterministic CLI verification command) so smaller coding models such as **Qwen4 35B** can complete tasks reliably without context overflow.

---

## 1. Architecture & Tech Stack Summary

| Layer | Technology | Rationale |
| :--- | :--- | :--- |
| **Monorepo** | `pnpm` Workspaces (`packages/shared`, `apps/api`, `apps/web`) | Strict package boundaries keep per-task context small for 35B models. |
| **Shared Contracts** | TypeScript `5.x` + `Zod` (`@saporio/shared`) | Single source of truth for validation, API types, and pure math engines. |
| **Backend API** | Node.js `22 LTS` + `Fastify v5` + `fastify-type-provider-zod` | High performance, low memory footprint, zero-boilerplate Zod route schemas. |
| **Database** | `SQLite` (`better-sqlite3`, WAL mode) + `Drizzle ORM` | Single-file persistence (`/data/saporio.db`), instant `VACUUM INTO` hot backups, `:memory:` tests. |
| **Frontend SPA** | `React 19` + `Vite` + `TanStack Router` + `TanStack Query` + `Tailwind` + `shadcn/ui` | Enterprise file-based type-safe routing + RBAC guards without SSR/RSC confusion; served directly by Fastify in production. |
| **Scanners & PWA** | `@zxing/browser` + dynamic `tesseract.js` + `vite-plugin-pwa` | Mobile camera barcode & nutrition label scanning + offline grocery list sync. |
| **AI Layer** | Custom multi-provider HTTP adapter + `AES-256-GCM` key encryption | Per-user BYOK (`OpenAI`, `Anthropic`, `Gemini`) or local LLMs (`Ollama`, `LM Studio`, `vLLM`). |

---

## 2. Phase Dependency & Critical Path Overview

```mermaid
flowchart TD
  P0["Phase 0: Repo & Monorepo Foundation (E01)"] --> P1["Phase 1: Auth, Household & Adult/Kid RBAC (E02)"]
  P0 --> P3A["Phase 3A: Product Catalog, USDA Seed & Scanners (E05)"]
  P1 --> P2A["Phase 2A: Calorie/Macro Profiles & Dietary Restrictions (E03)"]
  P2A --> P2B["Phase 2B: Weekday/Hourly Intermittent Fasting Engine (E04)"]
  P3A --> P3B["Phase 3B: Recipe Library, Auto-Macros & URL/MD Importers (E06)"]
  P3A --> P4["Phase 4: Pantry FEFO Inventory & Smart Shopping List (E07)"]
  P2B --> P5["Phase 5: Multi-Member Calorie-Scaled Planner & Meal Prep (E08)"]
  P3B --> P5
  P4 --> P5
  P5 --> P6["Phase 6: Configurable AI Models - Local & Cloud (E09)"]
  P5 --> P7A["Phase 7A: Daily Calorie & Macro Intake Tracking (E10)"]
  P5 --> P7B["Phase 7B: Installable PWA & Offline Grocery Mode (E11)"]
  P7A --> P7C["Phase 7C: Single-Container Docker, Backups & Release (E12)"]
  P7B --> P7C
```

---

## 3. Operating Protocol for Qwen4 35B & AI Agents

To execute this roadmap cleanly with a 35B model:

1. **Feed 1 Issue at a time** alongside `AGENTS.md` / `AGENT.md` (with **Ponytail** lazy-senior-dev ruleset active by default, or run `/ponytail-task-to-pr #<issue>` to implement and self-review the PR in rounds).
2. **Respect `Depends on` links**: Only pick a task whose listed dependencies are merged.
3. **Follow the 4-step micro-loop per task**:
   - Read `AGENTS.md` / `AGENT.md` + the issue's **Files to Create / Modify** and direct dependencies.
   - Implement strictly the smallest complete change listed in the issue (keep each file `< 250` LOC; tag any deliberate limit with `// shortcut: <the limit>, <when to upgrade>`).
   - Run the exact **Verification Command** at the bottom of the issue (`pnpm --filter ...`) and optionally `/ponytail-review`.
   - Open a focused PR (`Closes #<issue>`) against protected `main` and verify GitHub Actions CI passes.

---

## 4. Epic Index

| Epic ID | GitHub Issue | Execution Phase | Tasks |
| :--- | :--- | :--- | :---: |
| `E01` | [#1 [EPIC] E01: Repository & Monorepo Foundation](https://github.com/Sethlans/saporio/issues/1) | Phase 0: Repository & Monorepo Foundation | 14 |
| `E02` | [#2 [EPIC] E02: Auth, Household Onboarding & Adult/Kid RBAC](https://github.com/Sethlans/saporio/issues/2) | Phase 1: Auth, Household & Adult/Kid RBAC | 8 |
| `E03` | [#3 [EPIC] E03: Nutritional Profiles, Calorie Targets & Dietary Restrictions](https://github.com/Sethlans/saporio/issues/3) | Phase 2: Dietary Profiles, Calories & Fasting | 6 |
| `E04` | [#4 [EPIC] E04: Intermittent Fasting Schedules & Meal-Slot Engine](https://github.com/Sethlans/saporio/issues/4) | Phase 2: Dietary Profiles, Calories & Fasting | 5 |
| `E05` | [#5 [EPIC] E05: Ingredient Catalog, OpenFoodFacts & Barcode/Label Scanners](https://github.com/Sethlans/saporio/issues/5) | Phase 3: Ingredients, Scanners & Recipe Library | 8 |
| `E06` | [#6 [EPIC] E06: Recipe Library, Auto-Macros & URL/Markdown Importers](https://github.com/Sethlans/saporio/issues/6) | Phase 3: Ingredients, Scanners & Recipe Library | 7 |
| `E07` | [#7 [EPIC] E07: Pantry Inventory & Smart Shopping List](https://github.com/Sethlans/saporio/issues/7) | Phase 4: Pantry & Smart Shopping List | 6 |
| `E08` | [#8 [EPIC] E08: Multi-Member Calorie-Scaled Meal Planner & Meal Prep](https://github.com/Sethlans/saporio/issues/8) | Phase 5: Smart Meal Prep & Calorie-Scaled Planner | 9 |
| `E09` | [#9 [EPIC] E09: Configurable AI Models (BYOK & Local Self-Hosted LLMs)](https://github.com/Sethlans/saporio/issues/9) | Phase 6: Configurable AI Assistant (BYOK & Local) | 8 |
| `E10` | [#10 [EPIC] E10: Daily Calorie & Macro Intake Tracking](https://github.com/Sethlans/saporio/issues/10) | Phase 7: Intake Tracking, PWA & Self-Hosting | 4 |
| `E11` | [#11 [EPIC] E11: Installable PWA & Offline Kitchen/Grocery Experience](https://github.com/Sethlans/saporio/issues/11) | Phase 7: Intake Tracking, PWA & Self-Hosting | 4 |
| `E12` | [#12 [EPIC] E12: Self-Hosting Docker Packaging, Backups & Release](https://github.com/Sethlans/saporio/issues/12) | Phase 7: Intake Tracking, PWA & Self-Hosting | 6 |

---

## 5. Detailed Phase-by-Phase Execution Plan

### Phase 0: Repository & Monorepo Foundation

- **Objective:** Establish a rock-solid, zero-ambiguity monorepo foundation (`@saporio/shared`, `@saporio/api`, `@saporio/web`) where linting, strict TypeScript checks, in-memory SQLite tests, and CI work out of the box before feature code begins.
- **Parallelism Tip:** Once `T05` (`@saporio/shared` schemas & units) completes, Backend foundation (`T06`–`T09`) and Frontend SPA foundation (`T10`–`T12`) can be executed in parallel by two separate agent sessions before converging at `T13` (CI).
- **Phase Exit Gate:** `pnpm lint && pnpm format:check && pnpm typecheck && pnpm test && pnpm build` exits `0`, `GET /api/health` passes `app.inject()` against `:memory:` SQLite, and Vite builds `apps/web/dist`.

#### [#1 — [EPIC] E01: Repository & Monorepo Foundation](https://github.com/Sethlans/saporio/issues/1)

| Step | Issue | Area | Size | Depends On | Task Summary |
| :---: | :---: | :---: | :---: | :--- | :--- |
| `T00` | [#97](https://github.com/Sethlans/saporio/issues/97) | `infra` | `XS` | — | Add Ponytail ruleset, workspace skills, AGENT.md, and EXECUTION_PLAN.md |
| `T01` | [#13](https://github.com/Sethlans/saporio/issues/13) | `infra` | `XS` | [#97](https://github.com/Sethlans/saporio/issues/97) | Initialize root pnpm workspace, Node version pins, and gitignore updates |
| `T02` | [#14](https://github.com/Sethlans/saporio/issues/14) | `infra` | `XS` | [#13](https://github.com/Sethlans/saporio/issues/13) | Add shared strict TypeScript base configuration (tsconfig.base.json) |
| `T03` | [#15](https://github.com/Sethlans/saporio/issues/15) | `infra` | `XS` | [#14](https://github.com/Sethlans/saporio/issues/14) | Configure ESLint v9 flat config, Prettier, and EditorConfig |
| `T04` | [#16](https://github.com/Sethlans/saporio/issues/16) | `shared` | `S` | [#14](https://github.com/Sethlans/saporio/issues/14) | Scaffold @saporio/shared package with Zod, Vitest, and core domain constants |
| `T05` | [#17](https://github.com/Sethlans/saporio/issues/17) | `shared` | `S` | [#16](https://github.com/Sethlans/saporio/issues/16) | Add shared API error envelope schemas and kitchen unit conversion utilities |
| `T06` | [#18](https://github.com/Sethlans/saporio/issues/18) | `be`, `infra` | `S` | [#17](https://github.com/Sethlans/saporio/issues/17) | Scaffold @saporio/api package with Fastify v5 and Zod environment config |
| `T07` | [#19](https://github.com/Sethlans/saporio/issues/19) | `be` | `S` | [#18](https://github.com/Sethlans/saporio/issues/18) | Build Fastify buildApp() factory, error handler, and /api/health endpoint |
| `T08` | [#20](https://github.com/Sethlans/saporio/issues/20) | `be` | `S` | [#19](https://github.com/Sethlans/saporio/issues/19) | Configure Drizzle ORM + better-sqlite3 client (WAL & FK pragmas) and migrator |
| `T09` | [#21](https://github.com/Sethlans/saporio/issues/21) | `be` | `XS` | [#20](https://github.com/Sethlans/saporio/issues/20) | Add @saporio/api Vitest harness with in-memory SQLite helper and health route test |
| `T10` | [#22](https://github.com/Sethlans/saporio/issues/22) | `fe`, `infra` | `S` | [#17](https://github.com/Sethlans/saporio/issues/17) | Scaffold @saporio/web React 19 + Vite + TypeScript SPA with /api dev proxy |
| `T11` | [#23](https://github.com/Sethlans/saporio/issues/23) | `fe` | `S` | [#22](https://github.com/Sethlans/saporio/issues/22) | Configure Tailwind CSS, design tokens, and core shadcn/ui primitives in @saporio/web |
| `T12` | [#24](https://github.com/Sethlans/saporio/issues/24) | `fe` | `S` | [#23](https://github.com/Sethlans/saporio/issues/23) | Configure TanStack Router, TanStack Query, typed API client, and Web Vitest setup |
| `T13` | [#25](https://github.com/Sethlans/saporio/issues/25) | `infra` | `XS` | [#15](https://github.com/Sethlans/saporio/issues/15), [#21](https://github.com/Sethlans/saporio/issues/21), [#24](https://github.com/Sethlans/saporio/issues/24) | Add GitHub Actions CI workflow for lint, typecheck, test, and build |

### Phase 1: Auth, Household & Adult/Kid RBAC

- **Objective:** Deliver first-run household onboarding, HTTP-only cookie sessions, Adult accounts, and Kid accounts/profiles (optional PIN/password login, strictly locked from modifying profiles or configurations via `requireAdult`).
- **Parallelism Tip:** `T14` (shared auth/family schemas) and `T15` (crypto utilities) can run in parallel. Once `T18` (auth routes) finishes, `T19` (Family CRUD API) and `T20` (Setup/Login UI) can run in parallel.
- **Phase Exit Gate:** First-run setup creates the household once (`409` thereafter); integration tests prove `role: 'kid'` receives `403 FORBIDDEN_KID_ACCOUNT` on every profile/config mutation.

#### [#2 — [EPIC] E02: Auth, Household Onboarding & Adult/Kid RBAC](https://github.com/Sethlans/saporio/issues/2)

| Step | Issue | Area | Size | Depends On | Task Summary |
| :---: | :---: | :---: | :---: | :--- | :--- |
| `T14` | [#26](https://github.com/Sethlans/saporio/issues/26) | `shared` | `S` | [#17](https://github.com/Sethlans/saporio/issues/17) | Define shared Zod schemas for household setup, auth sessions, and Adult/Kid accounts |
| `T15` | [#27](https://github.com/Sethlans/saporio/issues/27) | `be` | `XS` | [#21](https://github.com/Sethlans/saporio/issues/21) | Implement password/PIN scrypt hashing and AES-256-GCM secret encryption utilities |
| `T16` | [#28](https://github.com/Sethlans/saporio/issues/28) | `be` | `S` | [#20](https://github.com/Sethlans/saporio/issues/20), [#26](https://github.com/Sethlans/saporio/issues/26) | Create Drizzle SQLite tables and migration for households, family_members, and sessions |
| `T17` | [#29](https://github.com/Sethlans/saporio/issues/29) | `be` | `S` | [#27](https://github.com/Sethlans/saporio/issues/27), [#28](https://github.com/Sethlans/saporio/issues/28) | Implement Fastify session cookie plugin and requireAuth / requireAdult RBAC guards |
| `T18` | [#30](https://github.com/Sethlans/saporio/issues/30) | `be` | `S` | [#29](https://github.com/Sethlans/saporio/issues/29) | Build first-run household onboarding and login/logout/me API routes |
| `T19` | [#31](https://github.com/Sethlans/saporio/issues/31) | `be` | `S` | [#30](https://github.com/Sethlans/saporio/issues/30) | Build Family Member CRUD API enforcing Adult-only creation, updates, and credential resets |
| `T20` | [#32](https://github.com/Sethlans/saporio/issues/32) | `fe` | `S` | [#24](https://github.com/Sethlans/saporio/issues/24), [#26](https://github.com/Sethlans/saporio/issues/26), [#30](https://github.com/Sethlans/saporio/issues/30) | Build Frontend useAuth hook, First-Run Household Setup Wizard, and Login page |
| `T21` | [#33](https://github.com/Sethlans/saporio/issues/33) | `fe` | `S` | [#32](https://github.com/Sethlans/saporio/issues/32) | Build authenticated AppShell layout, navigation sidebar, and AdultOnlyGuard UI wrapper |

### Phase 2: Dietary Profiles, Calories & Fasting

- **Objective:** Configure each family member's calorie/macro targets (auto BMR/TDEE + pediatric safeguards + manual override), allergies/dietary restrictions, and per-weekday (`Sun–Sat`) hourly (`HH:mm`) Intermittent Fasting schedules.
- **Parallelism Tip:** Pure domain engines `T23` (TDEE calculator) and `T29` (Fasting window & slot calorie redistributor) have zero DB/UI dependencies beyond their shared Zod schemas (`T22`, `T28`) and can be built and unit-tested independently.
- **Phase Exit Gate:** Every member has daily kcal/macro targets, structured restrictions (`vegan`, `vegetarian`, `gluten_free`, `lactose_free`, allergies), and weekday-specific eating windows redistributing calories across active meal slots.

#### [#3 — [EPIC] E03: Nutritional Profiles, Calorie Targets & Dietary Restrictions](https://github.com/Sethlans/saporio/issues/3)

| Step | Issue | Area | Size | Depends On | Task Summary |
| :---: | :---: | :---: | :---: | :--- | :--- |
| `T22` | [#34](https://github.com/Sethlans/saporio/issues/34) | `shared` | `XS` | [#26](https://github.com/Sethlans/saporio/issues/26) | Define shared Zod schemas for member physical metrics, calorie targets, and dietary restrictions |
| `T23` | [#35](https://github.com/Sethlans/saporio/issues/35) | `shared` | `S` | [#34](https://github.com/Sethlans/saporio/issues/34) | Implement pure BMR, TDEE, and macro distribution calculator for Adults and Kids |
| `T24` | [#36](https://github.com/Sethlans/saporio/issues/36) | `be` | `XS` | [#28](https://github.com/Sethlans/saporio/issues/28), [#34](https://github.com/Sethlans/saporio/issues/34) | Create Drizzle tables for member_nutrition_profiles and member_dietary_restrictions |
| `T25` | [#37](https://github.com/Sethlans/saporio/issues/37) | `be` | `S` | [#31](https://github.com/Sethlans/saporio/issues/31), [#35](https://github.com/Sethlans/saporio/issues/35), [#36](https://github.com/Sethlans/saporio/issues/36) | Build Member Nutrition Profile & Dietary Restrictions API routes with requireAdult guard |
| `T26` | [#38](https://github.com/Sethlans/saporio/issues/38) | `fe` | `S` | [#31](https://github.com/Sethlans/saporio/issues/31), [#33](https://github.com/Sethlans/saporio/issues/33) | Build Frontend Family Management screen and Adult/Kid Member dialog |
| `T27` | [#39](https://github.com/Sethlans/saporio/issues/39) | `fe` | `S` | [#37](https://github.com/Sethlans/saporio/issues/37), [#38](https://github.com/Sethlans/saporio/issues/38) | Build Frontend Calorie/Macro Calculator & Dietary Restrictions editor |

#### [#4 — [EPIC] E04: Intermittent Fasting Schedules & Meal-Slot Engine](https://github.com/Sethlans/saporio/issues/4)

| Step | Issue | Area | Size | Depends On | Task Summary |
| :---: | :---: | :---: | :---: | :--- | :--- |
| `T28` | [#40](https://github.com/Sethlans/saporio/issues/40) | `shared` | `XS` | [#34](https://github.com/Sethlans/saporio/issues/34) | Define shared Zod schemas for household meal slots and per-weekday hourly Intermittent Fasting |
| `T29` | [#41](https://github.com/Sethlans/saporio/issues/41) | `shared` | `S` | [#40](https://github.com/Sethlans/saporio/issues/40) | Implement pure Fasting Window Resolver and per-slot calorie redistribution engine |
| `T30` | [#42](https://github.com/Sethlans/saporio/issues/42) | `be` | `S` | [#37](https://github.com/Sethlans/saporio/issues/37), [#41](https://github.com/Sethlans/saporio/issues/41) | Create Drizzle tables and API endpoints for household meal slots and member fasting schedules |
| `T31` | [#43](https://github.com/Sethlans/saporio/issues/43) | `fe` | `S` | [#39](https://github.com/Sethlans/saporio/issues/39), [#42](https://github.com/Sethlans/saporio/issues/42) | Build interactive 7-day × 24-hour Intermittent Fasting schedule configurator UI |
| `T32` | [#44](https://github.com/Sethlans/saporio/issues/44) | `fe` | `XS` | [#41](https://github.com/Sethlans/saporio/issues/41), [#43](https://github.com/Sethlans/saporio/issues/43) | Build live Fasting / Eating Window countdown status badge component |

### Phase 3: Ingredients, Scanners & Recipe Library

- **Objective:** Ship the offline USDA core foods seed, OpenFoodFacts lookup cache, camera Barcode & Nutritional Label scanners, and the Recipe Library with automatic macro/allergen derivation plus Website URL (`schema.org/Recipe`) and Markdown importers.
- **Parallelism Tip:** After `T35` (Products CRUD API), three streams unlock in parallel: (1) OpenFoodFacts & Barcode Scanner (`T36`, `T39`), (2) OCR Label Parser & Label Scanner (`T37`, `T40`), and (3) Recipe Engine, CRUD & Importers (`T41`–`T47`).
- **Phase Exit Gate:** Products can be searched offline, scanned via barcode or nutrition label photo, and assembled into recipes that automatically compute `kcalPer100g`, `derivedDietaryTags`, and `derivedAllergens`.

#### [#5 — [EPIC] E05: Ingredient Catalog, OpenFoodFacts & Barcode/Label Scanners](https://github.com/Sethlans/saporio/issues/5)

| Step | Issue | Area | Size | Depends On | Task Summary |
| :---: | :---: | :---: | :---: | :--- | :--- |
| `T33` | [#45](https://github.com/Sethlans/saporio/issues/45) | `shared` | `S` | [#17](https://github.com/Sethlans/saporio/issues/17) | Define shared Zod schemas for products/ingredients, barcode lookups, and nutrition label parsing |
| `T34` | [#46](https://github.com/Sethlans/saporio/issues/46) | `be` | `S` | [#20](https://github.com/Sethlans/saporio/issues/20), [#45](https://github.com/Sethlans/saporio/issues/45) | Create Drizzle products table, migration, and offline USDA core ingredients seed |
| `T35` | [#47](https://github.com/Sethlans/saporio/issues/47) | `be` | `S` | [#29](https://github.com/Sethlans/saporio/issues/29), [#46](https://github.com/Sethlans/saporio/issues/46) | Build Product & Ingredient catalog search, filter, and CRUD API endpoints |
| `T36` | [#48](https://github.com/Sethlans/saporio/issues/48) | `be` | `S` | [#47](https://github.com/Sethlans/saporio/issues/47) | Implement OpenFoodFacts barcode & text lookup client with SQLite cache |
| `T37` | [#49](https://github.com/Sethlans/saporio/issues/49) | `be` | `S` | [#47](https://github.com/Sethlans/saporio/issues/47) | Implement deterministic OCR Nutritional Label text parser and /parse-label API route |
| `T38` | [#50](https://github.com/Sethlans/saporio/issues/50) | `fe` | `S` | [#33](https://github.com/Sethlans/saporio/issues/33), [#47](https://github.com/Sethlans/saporio/issues/47) | Build Frontend Product & Ingredient Catalog browser and Create/Edit Product modal |
| `T39` | [#51](https://github.com/Sethlans/saporio/issues/51) | `fe` | `S` | [#48](https://github.com/Sethlans/saporio/issues/48), [#50](https://github.com/Sethlans/saporio/issues/50) | Build Camera Barcode Scanner modal (@zxing/browser) with OpenFoodFacts auto-fill |
| `T40` | [#52](https://github.com/Sethlans/saporio/issues/52) | `fe` | `S` | [#49](https://github.com/Sethlans/saporio/issues/49), [#50](https://github.com/Sethlans/saporio/issues/50) | Build Camera Nutritional Label Scanner modal with client OCR / AI parse and review flow |

#### [#6 — [EPIC] E06: Recipe Library, Auto-Macros & URL/Markdown Importers](https://github.com/Sethlans/saporio/issues/6)

| Step | Issue | Area | Size | Depends On | Task Summary |
| :---: | :---: | :---: | :---: | :--- | :--- |
| `T41` | [#53](https://github.com/Sethlans/saporio/issues/53) | `shared` | `S` | [#45](https://github.com/Sethlans/saporio/issues/45) | Define shared Zod schemas for Recipes, structured ingredients, substitutions, and importers |
| `T42` | [#54](https://github.com/Sethlans/saporio/issues/54) | `shared` | `S` | [#17](https://github.com/Sethlans/saporio/issues/17), [#53](https://github.com/Sethlans/saporio/issues/53) | Implement pure Recipe Nutrition Aggregator and automatic Dietary/Allergen derivation engine |
| `T43` | [#55](https://github.com/Sethlans/saporio/issues/55) | `be` | `S` | [#47](https://github.com/Sethlans/saporio/issues/47), [#54](https://github.com/Sethlans/saporio/issues/54) | Create Drizzle recipe tables and build Recipe CRUD & multi-filter API endpoints |
| `T44` | [#56](https://github.com/Sethlans/saporio/issues/56) | `be` | `S` | [#55](https://github.com/Sethlans/saporio/issues/55) | Build Recipe Website URL (schema.org/Recipe JSON-LD) importer service and API route |
| `T45` | [#57](https://github.com/Sethlans/saporio/issues/57) | `be` | `XS` | [#55](https://github.com/Sethlans/saporio/issues/55) | Build Markdown Recipe parser and /import/markdown preview endpoint |
| `T46` | [#58](https://github.com/Sethlans/saporio/issues/58) | `fe` | `S` | [#50](https://github.com/Sethlans/saporio/issues/50), [#55](https://github.com/Sethlans/saporio/issues/55) | Build Frontend Recipe Library grid/filters and Recipe Detail page with live serving & gram scaler |
| `T47` | [#59](https://github.com/Sethlans/saporio/issues/59) | `fe` | `S` | [#56](https://github.com/Sethlans/saporio/issues/56), [#57](https://github.com/Sethlans/saporio/issues/57), [#58](https://github.com/Sethlans/saporio/issues/58) | Build Frontend Recipe Editor with live macro preview and URL/Markdown Import dialog |

### Phase 4: Pantry & Smart Shopping List

- **Objective:** Track household inventory across storage locations (`Pantry`, `Fridge`, `Freezer`, `Spice Rack`) with expiry alerts, FEFO (First-Expired-First-Out) stock consumption, barcode scan-to-pantry, and category-grouped Shopping Lists.
- **Parallelism Tip:** Pure FEFO & net-shopping math (`T49`) is isolated in `@saporio/shared` first; once `T50`–`T51` APIs land, `T52` (Pantry UI) and `T53` (Shopping List UI) follow swiftly.
- **Phase Exit Gate:** Expiring items surface automatically, FEFO consumes oldest non-expired stock first, and checked groceries transfer into Pantry in 1 click.

#### [#7 — [EPIC] E07: Pantry Inventory & Smart Shopping List](https://github.com/Sethlans/saporio/issues/7)

| Step | Issue | Area | Size | Depends On | Task Summary |
| :---: | :---: | :---: | :---: | :--- | :--- |
| `T48` | [#60](https://github.com/Sethlans/saporio/issues/60) | `shared` | `XS` | [#45](https://github.com/Sethlans/saporio/issues/45) | Define shared Zod schemas for Pantry inventory batches and Shopping List items |
| `T49` | [#61](https://github.com/Sethlans/saporio/issues/61) | `shared` | `S` | [#17](https://github.com/Sethlans/saporio/issues/17), [#60](https://github.com/Sethlans/saporio/issues/60) | Implement pure FEFO Pantry deduction and net-missing-ingredient shopping calculator |
| `T50` | [#62](https://github.com/Sethlans/saporio/issues/62) | `be` | `S` | [#48](https://github.com/Sethlans/saporio/issues/48), [#61](https://github.com/Sethlans/saporio/issues/61) | Create Drizzle pantry_items table and Pantry CRUD, barcode quick-add, and consume API |
| `T51` | [#63](https://github.com/Sethlans/saporio/issues/63) | `be` | `S` | [#62](https://github.com/Sethlans/saporio/issues/62) | Create Drizzle shopping_list_items table and Shopping List + Purchase-to-Pantry API |
| `T52` | [#64](https://github.com/Sethlans/saporio/issues/64) | `fe` | `S` | [#51](https://github.com/Sethlans/saporio/issues/51), [#62](https://github.com/Sethlans/saporio/issues/62) | Build Frontend Pantry Inventory page with storage tabs, expiry alerts, and Scan-to-Pantry |
| `T53` | [#65](https://github.com/Sethlans/saporio/issues/65) | `fe` | `S` | [#63](https://github.com/Sethlans/saporio/issues/63), [#64](https://github.com/Sethlans/saporio/issues/64) | Build Frontend Shopping List page with category grouping and Move-to-Pantry flow |

### Phase 5: Smart Meal Prep & Calorie-Scaled Planner

- **Objective:** Unify family profiles, Intermittent Fasting schedules, dietary restrictions, recipes, and pantry stock into Saporio's core Meal Planner & Batch Meal-Prep Guide—computing exact cooked gram & kcal portions per person.
- **Parallelism Tip:** Pure domain solvers `T55` (Dietary & substitution matcher) and `T56` (Multi-member portion & calorie solver) can be implemented in parallel after `T54`, feeding `T57` (Recipe ranker) and `T58`–`T62`.
- **Phase Exit Gate:** For any meal slot, fasting members are skipped automatically, incompatible allergies are excluded (or safely substituted), and each eating member gets exact gram & calorie portions summing to the batch recipe total.

#### [#8 — [EPIC] E08: Multi-Member Calorie-Scaled Meal Planner & Meal Prep](https://github.com/Sethlans/saporio/issues/8)

| Step | Issue | Area | Size | Depends On | Task Summary |
| :---: | :---: | :---: | :---: | :--- | :--- |
| `T54` | [#66](https://github.com/Sethlans/saporio/issues/66) | `shared` | `S` | [#40](https://github.com/Sethlans/saporio/issues/40), [#53](https://github.com/Sethlans/saporio/issues/53), [#60](https://github.com/Sethlans/saporio/issues/60) | Define shared Zod schemas for Weekly Meal Plans, Per-Person Portions, and Meal-Prep Batches |
| `T55` | [#67](https://github.com/Sethlans/saporio/issues/67) | `shared` | `S` | [#34](https://github.com/Sethlans/saporio/issues/34), [#66](https://github.com/Sethlans/saporio/issues/66) | Implement pure Multi-Member Dietary Compatibility & Safe Substitution Matcher |
| `T56` | [#68](https://github.com/Sethlans/saporio/issues/68) | `shared` | `S` | [#41](https://github.com/Sethlans/saporio/issues/41), [#54](https://github.com/Sethlans/saporio/issues/54), [#66](https://github.com/Sethlans/saporio/issues/66) | Implement pure Multi-Member Calorie-Scaled Portion Solver |
| `T57` | [#69](https://github.com/Sethlans/saporio/issues/69) | `shared` | `S` | [#61](https://github.com/Sethlans/saporio/issues/61), [#67](https://github.com/Sethlans/saporio/issues/67), [#68](https://github.com/Sethlans/saporio/issues/68) | Implement pure Family Recipe Ranking & Auto-Suggestion Engine |
| `T58` | [#70](https://github.com/Sethlans/saporio/issues/70) | `be` | `S` | [#42](https://github.com/Sethlans/saporio/issues/42), [#55](https://github.com/Sethlans/saporio/issues/55), [#62](https://github.com/Sethlans/saporio/issues/62), [#69](https://github.com/Sethlans/saporio/issues/69) | Create Drizzle planner tables and build Meal Plan CRUD & Auto-Suggest API routes |
| `T59` | [#71](https://github.com/Sethlans/saporio/issues/71) | `be` | `S` | [#63](https://github.com/Sethlans/saporio/issues/63), [#70](https://github.com/Sethlans/saporio/issues/70) | Build Planner-to-Shopping-List generator and Mark-Meal-Prepped Pantry deduction API |
| `T60` | [#72](https://github.com/Sethlans/saporio/issues/72) | `be` | `XS` | [#70](https://github.com/Sethlans/saporio/issues/70) | Build Meal-Prep Batch Session aggregator API for multi-day container prepping |
| `T61` | [#73](https://github.com/Sethlans/saporio/issues/73) | `fe` | `S` | [#43](https://github.com/Sethlans/saporio/issues/43), [#58](https://github.com/Sethlans/saporio/issues/58), [#70](https://github.com/Sethlans/saporio/issues/70) | Build Frontend Weekly Family Meal Planner calendar and Smart Recipe Suggestion drawer |
| `T62` | [#74](https://github.com/Sethlans/saporio/issues/74) | `fe` | `S` | [#71](https://github.com/Sethlans/saporio/issues/71), [#72](https://github.com/Sethlans/saporio/issues/72), [#73](https://github.com/Sethlans/saporio/issues/73) | Build Frontend Meal Prep Batch Cooking Mode UI and Container Portion Cards |

### Phase 6: Configurable AI Assistant (BYOK & Local)

- **Objective:** Allow each Adult user to connect their own local LLM (`Ollama`, `LM Studio`, `llama.cpp`, OpenAI-compatible) or cloud provider (`OpenAI`, `Anthropic`, `Gemini`) for pantry-aware recipe generation, split-diet cooking instructions, and Vision nutrition label parsing.
- **Parallelism Tip:** Once `T65` (Unified AI Provider Adapter) is tested, `T66` (AI Recipe Suggester), `T67` (AI Split-Prep Coach), `T68` (Vision Label Extractor), and `T69` (AI Settings UI) can all proceed in parallel!
- **Phase Exit Gate:** API keys are `AES-256-GCM` encrypted at rest, local Ollama works keyless, and AI-suggested recipes pass deterministic TypeScript allergen & calorie verification before reaching the user.

#### [#9 — [EPIC] E09: Configurable AI Models (BYOK & Local Self-Hosted LLMs)](https://github.com/Sethlans/saporio/issues/9)

| Step | Issue | Area | Size | Depends On | Task Summary |
| :---: | :---: | :---: | :---: | :--- | :--- |
| `T63` | [#75](https://github.com/Sethlans/saporio/issues/75) | `shared` | `S` | [#66](https://github.com/Sethlans/saporio/issues/66) | Define shared Zod schemas for per-user AI Provider configs and structured AI responses |
| `T64` | [#76](https://github.com/Sethlans/saporio/issues/76) | `be` | `S` | [#27](https://github.com/Sethlans/saporio/issues/27), [#29](https://github.com/Sethlans/saporio/issues/29), [#75](https://github.com/Sethlans/saporio/issues/75) | Create Drizzle user_ai_configs table and encrypted AI Provider settings API |
| `T65` | [#77](https://github.com/Sethlans/saporio/issues/77) | `be` | `S` | [#76](https://github.com/Sethlans/saporio/issues/76) | Implement unified AI Provider Adapter layer (Ollama/OpenAI-compatible, OpenAI, Anthropic, Gemini) |
| `T66` | [#78](https://github.com/Sethlans/saporio/issues/78) | `be` | `S` | [#68](https://github.com/Sethlans/saporio/issues/68), [#77](https://github.com/Sethlans/saporio/issues/77) | Build AI Pantry- & Calorie-Aware Recipe Suggestion service with deterministic safety verification |
| `T67` | [#79](https://github.com/Sethlans/saporio/issues/79) | `be` | `XS` | [#70](https://github.com/Sethlans/saporio/issues/70), [#77](https://github.com/Sethlans/saporio/issues/77) | Build AI Step-by-Step Multi-Portion Cooking & Split-Prep Coach endpoint |
| `T68` | [#80](https://github.com/Sethlans/saporio/issues/80) | `be` | `XS` | [#49](https://github.com/Sethlans/saporio/issues/49), [#77](https://github.com/Sethlans/saporio/issues/77) | Integrate user Vision AI model into /api/v1/products/parse-label with OCR fallback |
| `T69` | [#81](https://github.com/Sethlans/saporio/issues/81) | `fe` | `S` | [#33](https://github.com/Sethlans/saporio/issues/33), [#76](https://github.com/Sethlans/saporio/issues/76), [#77](https://github.com/Sethlans/saporio/issues/77) | Build Frontend Per-User AI Provider Settings screen (Cloud & Local Ollama/LM Studio) |
| `T70` | [#82](https://github.com/Sethlans/saporio/issues/82) | `fe` | `S` | [#73](https://github.com/Sethlans/saporio/issues/73), [#78](https://github.com/Sethlans/saporio/issues/78), [#79](https://github.com/Sethlans/saporio/issues/79), [#81](https://github.com/Sethlans/saporio/issues/81) | Build Frontend AI Chef Assistant drawer for Pantry Recipe Generation & Split-Prep Coaching |

### Phase 7: Intake Tracking, PWA & Self-Hosting

- **Objective:** Complete the daily loop with 1-tap calorie/macro intake logging, family progress dashboard, installable PWA with offline grocery-store sync, online SQLite hot backups (`VACUUM INTO`), and single-container Docker deployment.
- **Parallelism Tip:** All three Epics (`E10` Intake Tracking, `E11` PWA & Mobile Offline, `E12` Docker & Self-Hosting Backups) can run largely in parallel across separate branches.
- **Phase Exit Gate:** `docker compose up -d` starts Saporio in a single non-root container serving API + PWA against `/data/saporio.db` with automated migrations, USDA seed, healthchecks, and hot backups.

#### [#10 — [EPIC] E10: Daily Calorie & Macro Intake Tracking](https://github.com/Sethlans/saporio/issues/10)

| Step | Issue | Area | Size | Depends On | Task Summary |
| :---: | :---: | :---: | :---: | :--- | :--- |
| `T71` | [#83](https://github.com/Sethlans/saporio/issues/83) | `shared` | `XS` | [#66](https://github.com/Sethlans/saporio/issues/66) | Define shared Zod schemas for Daily Calorie/Macro Intake Logs and Adherence Summaries |
| `T72` | [#84](https://github.com/Sethlans/saporio/issues/84) | `be` | `S` | [#42](https://github.com/Sethlans/saporio/issues/42), [#70](https://github.com/Sethlans/saporio/issues/70), [#83](https://github.com/Sethlans/saporio/issues/83) | Create Drizzle intake_logs table and Intake Logging + Family Daily/Weekly Summary API |
| `T73` | [#85](https://github.com/Sethlans/saporio/issues/85) | `fe` | `S` | [#44](https://github.com/Sethlans/saporio/issues/44), [#51](https://github.com/Sethlans/saporio/issues/51), [#73](https://github.com/Sethlans/saporio/issues/73), [#84](https://github.com/Sethlans/saporio/issues/84) | Build Frontend Daily Family Dashboard, Macro Progress Rings, and Quick Planned-Meal Logger |
| `T74` | [#86](https://github.com/Sethlans/saporio/issues/86) | `fe` | `S` | [#85](https://github.com/Sethlans/saporio/issues/85) | Build Frontend Intake History & Weekly Calorie/Fasting Adherence Trends page |

#### [#11 — [EPIC] E11: Installable PWA & Offline Kitchen/Grocery Experience](https://github.com/Sethlans/saporio/issues/11)

| Step | Issue | Area | Size | Depends On | Task Summary |
| :---: | :---: | :---: | :---: | :--- | :--- |
| `T75` | [#87](https://github.com/Sethlans/saporio/issues/87) | `fe`, `infra` | `S` | [#33](https://github.com/Sethlans/saporio/issues/33) | Configure vite-plugin-pwa Web App Manifest, app icons, and install prompt banner |
| `T76` | [#88](https://github.com/Sethlans/saporio/issues/88) | `fe` | `XS` | [#73](https://github.com/Sethlans/saporio/issues/73), [#87](https://github.com/Sethlans/saporio/issues/87) | Configure Service Worker runtime caching for offline Meal Plan and Recipe viewing |
| `T77` | [#89](https://github.com/Sethlans/saporio/issues/89) | `fe` | `S` | [#65](https://github.com/Sethlans/saporio/issues/65), [#88](https://github.com/Sethlans/saporio/issues/88) | Implement offline Shopping List check-off mutation queue with reconnect auto-sync |
| `T78` | [#90](https://github.com/Sethlans/saporio/issues/90) | `fe` | `XS` | [#58](https://github.com/Sethlans/saporio/issues/58), [#74](https://github.com/Sethlans/saporio/issues/74), [#87](https://github.com/Sethlans/saporio/issues/87) | Add Mobile Bottom Navigation bar and Kitchen Screen Wake Lock in Cooking/Meal-Prep views |

#### [#12 — [EPIC] E12: Self-Hosting Docker Packaging, Backups & Release](https://github.com/Sethlans/saporio/issues/12)

| Step | Issue | Area | Size | Depends On | Task Summary |
| :---: | :---: | :---: | :---: | :--- | :--- |
| `T79` | [#91](https://github.com/Sethlans/saporio/issues/91) | `be`, `infra` | `XS` | [#19](https://github.com/Sethlans/saporio/issues/19), [#24](https://github.com/Sethlans/saporio/issues/24) | Configure Fastify production static SPA serving and client-route fallback |
| `T80` | [#92](https://github.com/Sethlans/saporio/issues/92) | `be` | `S` | [#70](https://github.com/Sethlans/saporio/issues/70), [#84](https://github.com/Sethlans/saporio/issues/84) | Implement online SQLite hot backup (VACUUM INTO) and Household JSON Export/Import API |
| `T81` | [#93](https://github.com/Sethlans/saporio/issues/93) | `fe` | `XS` | [#33](https://github.com/Sethlans/saporio/issues/33), [#92](https://github.com/Sethlans/saporio/issues/92) | Build Frontend System & Self-Hosting Administration screen (/settings/system) |
| `T82` | [#94](https://github.com/Sethlans/saporio/issues/94) | `infra` | `S` | [#46](https://github.com/Sethlans/saporio/issues/46), [#91](https://github.com/Sethlans/saporio/issues/91), [#92](https://github.com/Sethlans/saporio/issues/92) | Create multi-stage production Dockerfile, .dockerignore, and docker-compose.yml |
| `T83` | [#95](https://github.com/Sethlans/saporio/issues/95) | `infra` | `XS` | [#25](https://github.com/Sethlans/saporio/issues/25), [#94](https://github.com/Sethlans/saporio/issues/94) | Add GitHub Actions Docker build check & GHCR release publishing workflow |
| `T84` | [#96](https://github.com/Sethlans/saporio/issues/96) | `infra` | `XS` | [#81](https://github.com/Sethlans/saporio/issues/81), [#94](https://github.com/Sethlans/saporio/issues/94) | Write comprehensive Self-Hosting & Architecture Guide in README.md |

