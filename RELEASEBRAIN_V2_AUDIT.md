# ReleaseBrain 2.0 — Verification & Restructuring Audit Report

**Audit Date**: 2026-11-27  
**Environment**: Local Workspace (`c:\Users\srira\Downloads\New folder (6)`)  
**Credential State**: No `.env.local` or `.env` file present (Supabase, GitHub App, Gemini, Flagsmith unconfigured).

---

## 1. Root Causes of Original V1 Defects & Fixes Applied

| Original Defect | Root Cause in V1 | V2 Resolution |
|---|---|---|
| **Authentication succeeded without GitHub credentials** | `app/login/page.tsx` used a `setTimeout(() => router.push("/onboarding"), 600)` bypass with no Supabase OAuth call or session guard. | Replaced with real `supabase.auth.signInWithOAuth({ provider: "github" })`, `/auth/callback` code-for-session exchange, `middleware.ts` route protection, and `requireApiAuth()` server-side guard. Displays `CONFIGURATION_REQUIRED` when Supabase is unconfigured. |
| **GitHub, Flagsmith & Gemini appeared CONNECTED without credentials** | `app/app/integrations/page.tsx` and `app/app/page.tsx` rendered hardcoded `status: "CONNECTED"` arrays. | Removed hardcoded statuses. Implemented `packages/integrations/verifier.ts` & `/api/integrations/status` performing real live checks and returning `NOT_CONFIGURED`, `VERIFYING`, `CONNECTED`, `FAILED`, or `REVOKED`. |
| **Dashboard displayed a project despite no repository imported** | `app/app/projects/page.tsx` had a hardcoded `projects = [{ id: "calc-demo-project", ... }]` array and `app/app/page.tsx` read from an in-memory demo store. | Removed hardcoded project arrays and global in-memory demo DB. Dashboard now queries `/api/workspace/summary` backed by authenticated Supabase records (returning `0` when empty). |
| **Repeated clicks on Calculator Demo inflated counters** | `POST /api/demo/run-full-flow` pushed new records into `global.__RELEASEBRAIN_IN_MEMORY_DB__` on every click. | Isolated `/api/demo/run-full-flow` (`410 Gone` for workspace mutations). Workspace mutations now require authenticated project operations with `idempotency_key` constraints. |
| **Deterministic repair patches presented as AI-generated** | `GeminiService.generateRepairPatch()` and `analyzeVersionDiff()` returned hardcoded calculator responses when `GEMINI_API_KEY` was missing. | Removed all deterministic fallbacks. `GeminiService` now throws `GeminiConfigurationError` (`BLOCKED_BY_CONFIGURATION`) and `NeuralRepairEngine` transitions to `BLOCKED` if Gemini or execution isolation is unavailable. |
| **Fake Flagsmith win probabilities & participant counts** | `FlagsmithService.getExperimentResults()` returned `{ baselineCount: 150, candidateCount: 148, winProbability: 0.942 }` when unconfigured. | Removed fake telemetry. Returns `BLOCKED_BY_CONFIGURATION` when unconfigured and `INSUFFICIENT_EVIDENCE` (`winProbability: null`) until real provider telemetry exists. |

---

## 2. Files Changed / Added in V2

- **Database & Auth**:
  - `supabase/migrations/20261127000000_releasebrain_v2_schema.sql` (added `workflow_stage`, `repository_intelligence_reports`, `findings`, `verification_reports`, `idempotency_key` uniqueness, RLS policies)
  - `packages/database/client.ts` (SSR + service-role Supabase clients; removed global in-memory mock DB)
  - `packages/database/auth.ts` (`getAuthenticatedUser()`, `requireApiAuth()`)
  - `packages/database/workspace.ts` (`getUserPrimaryWorkspaceId()`, `getAuthorizedProject()`)
  - `middleware.ts` (protects `/app/*` and `/onboarding/*`)
  - `app/auth/callback/route.ts` (real OAuth code exchange + profile/workspace bootstrap)
  - `app/api/auth/status/route.ts`
  - `app/login/page.tsx`
- **Core Services**:
  - `packages/shared/types.ts`
  - `packages/integrations/verifier.ts`
  - `packages/intelligence/gemini.ts`
  - `packages/flagsmith/service.ts`
  - `packages/github/client.ts`
  - `packages/repair/engine.ts`
  - `packages/testing/runner.ts`
- **Real Backend APIs**:
  - `app/api/integrations/status/route.ts`
  - `app/api/workspace/summary/route.ts`
  - `app/api/github/repositories/route.ts`
  - `app/api/projects/import/route.ts`
  - `app/api/projects/[id]/route.ts`
  - `app/api/projects/[id]/intelligence/route.ts`
  - `app/api/projects/[id]/tests/route.ts`
  - `app/api/projects/[id]/repairs/route.ts`
  - `app/api/projects/[id]/verify/route.ts`
  - `app/api/projects/[id]/experiments/route.ts`
  - `app/api/projects/[id]/pull-request/route.ts`
  - `app/api/demo/run-full-flow/route.ts` (isolated / disabled for workspace mutations)
- **UI & Navigation**:
  - `components/workspace/ProjectProgressStepper.tsx`
  - `components/workspace/ProjectStageSelector.tsx`
  - `app/app/layout.tsx`, `app/app/page.tsx`, `app/app/integrations/page.tsx`, `app/app/projects/page.tsx`
  - `app/app/projects/[id]/page.tsx`, `intelligence/page.tsx`, `tests/page.tsx`, `repairs/page.tsx`, `experiments/page.tsx`, `overview/page.tsx`
  - `app/app/compare/page.tsx`, `tests/page.tsx`, `repairs/page.tsx`, `experiments/page.tsx`, `releases/page.tsx`

---

## 3. Component Verification Classification

| Component | Classification | Evidence / Notes |
|---|---|---|
| **Integration Verifier & Missing-Credential Guards (Test A)** | **LOCALLY VERIFIED** | `tests/acceptance-v2.test.ts` verified all 6 providers return `NOT_CONFIGURED` when `.env.local` is absent. |
| **Auth Guard & Unauthenticated Denial (Test J)** | **LOCALLY VERIFIED** | `requireApiAuth()` and `GET /api/workspace/summary` return `503 CONFIGURATION_REQUIRED` / `401 UNAUTHENTICATED`. |
| **Gemini Missing-Credential Block (Test E)** | **LOCALLY VERIFIED** | `GeminiService` and `NeuralRepairEngine` return `BLOCKED` / throw `GeminiConfigurationError` without `GEMINI_API_KEY`. |
| **Flagsmith Missing-Credential Block (Test G)** | **LOCALLY VERIFIED** | `FlagsmithService` returns `BLOCKED_BY_CONFIGURATION` and `winProbability: null`. |
| **Execution Isolation Guard (Test K)** | **LOCALLY VERIFIED** | `IsolatedTestRunner.executeTests({ isolationVerified: false })` returns `BLOCKED` with `0` passed tests. |
| **Demo Isolation (Test I)** | **LOCALLY VERIFIED** | `POST /api/demo/run-full-flow` returns `410 GONE` and never mutates workspace state. |
| **Locked Test Manifest & Independent Verifier** | **LOCALLY VERIFIED** | `tests/manifest.test.ts` (4 tests) and `tests/verification.test.ts` (4 tests) passed. |
| **Live Supabase GitHub OAuth & RLS (Test B, C)** | **BLOCKED** | Blocked by missing `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and GitHub OAuth app credentials. |
| **Live GitHub App Repository Import & PRs** | **BLOCKED** | Blocked by missing `GITHUB_APP_ID`, `GITHUB_APP_PRIVATE_KEY`, and repository installation token. |
| **Live Gemini Repository Intelligence & Repair (Test F)** | **BLOCKED** | Blocked by missing `GEMINI_API_KEY`. |
| **Live Flagsmith Experimentation (Test H)** | **BLOCKED** | Blocked by missing `FLAGSMITH_ENVIRONMENT_KEY`, `FLAGSMITH_MANAGEMENT_KEY`, and `FLAGSMITH_PROJECT_ID`. |
| **Standalone Runner Worker Job Polling (`apps/runner`)** | **NOT IMPLEMENTED (Queue Polling)** | `apps/runner/src/index.ts` has the heartbeat loop; Supabase `jobs` table atomic leasing (`SKIP LOCKED`) requires live Supabase service-role credentials to test end-to-end. |

---

## 4. Automated Test Results

Executed `npm test` (Vitest v3.2.7):
- `examples/calculator/tests/calculator.test.ts`: **4 passed**
- `tests/verification.test.ts`: **4 passed**
- `tests/manifest.test.ts`: **4 passed**
- `tests/flagsmith.test.ts`: **3 passed**
- `tests/repair.test.ts`: **3 passed**
- `tests/acceptance-v2.test.ts`: **6 passed**
- **Total**: **6 test files passed, 24 tests passed (0 failed)**.

---

## 5. Remaining Configuration Blockers

To enable live end-to-end execution against external providers, create `.env.local` from `.env.example` and configure:
1. **Supabase**: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, plus apply `supabase/migrations/*.sql` and enable GitHub OAuth in Supabase Auth.
2. **GitHub App**: `GITHUB_APP_ID`, `GITHUB_APP_PRIVATE_KEY`, `GITHUB_APP_CLIENT_ID`, `GITHUB_APP_CLIENT_SECRET`.
3. **Google Gemini**: `GEMINI_API_KEY`.
4. **Flagsmith**: `FLAGSMITH_ENVIRONMENT_KEY`, `FLAGSMITH_MANAGEMENT_KEY`, `FLAGSMITH_PROJECT_ID`.
