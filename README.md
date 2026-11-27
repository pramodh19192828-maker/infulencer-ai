# ReleaseBrain

> **Don't just ship. Prove.**  
> *Understand. Repair. Verify. Release.*

ReleaseBrain is autonomous software repair, verification and experimental release infrastructure operating between coding agents and production software. When AI agents write or refactor code, ReleaseBrain determines whether the software preserves existing functionality, introduces regressions, satisfies new requirements, and produces measurable improvements through real Flagsmith experiments.

---

## Key Capabilities

1. **Version Intelligence Engine (Gemini)**: Reads Git diffs between immutable commits to synthesize change summaries, identify regression risks, and formulate Flagsmith experiment hypotheses.
2. **Locked Test Manifests**: Cryptographically computes SHA-256 hashes of test suites to prevent autonomous agents from silently deleting tests or weakening assertions.
3. **Bounded Neural Repair Loop**: A resilient state machine (`QUEUED` → `ANALYSING` → `DIAGNOSING` → `GENERATING_PATCH` → `VALIDATING_PATCH` → `APPLYING_PATCH` → `RETESTING` → `VERIFIED`) that repairs regressions within strict token and attempt budgets.
4. **Independent Deterministic Verification**: The AI model never grades its own homework. Pure deterministic checks enforce baseline preservation, feature pass rates, and path security.
5. **Flagsmith Experimentation Infrastructure**: Natively creates and evaluates multivariate feature flags, tracks primary and guardrail metrics, and computes win probabilities before full rollout.
6. **Release Control & Rollback**: Human approval gate with instantaneous 100% rollout or one-click version-checked rollback.

---

## Technology Stack

- **Frontend & App**: Next.js 15 (App Router), React 19, Tailwind CSS, Lucide React, Recharts
- **Database & Storage**: Supabase PostgreSQL with 22 relational tables, Row-Level Security (RLS)
- **Authentication**: Supabase Auth with GitHub OAuth exclusively
- **AI Intelligence**: Official Google Gemini SDK (`@google/generative-ai`)
- **Experimentation**: Official Flagsmith SDK (`flagsmith-nodejs`, `flagsmith`) and Management API
- **Execution Runner**: Standalone Node.js worker daemon running Vitest inside isolated environments
- **Integrity & Validation**: Zod schema validation & SHA-256 locked manifests

---

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
Copy `.env.example` to `.env.local` and supply your keys:
```bash
cp .env.example .env.local
```

Key environment variables:
- `NEXT_PUBLIC_SUPABASE_URL` & `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `GITHUB_CLIENT_ID` & `GITHUB_CLIENT_SECRET`
- `GEMINI_API_KEY`
- `FLAGSMITH_ENVIRONMENT_KEY` & `FLAGSMITH_API_URL`
- `RUNNER_SECRET_TOKEN`

### 3. Run Automated Tests
Execute the Vitest test suite verifying locked manifests, deterministic verification rules, Flagsmith evaluation, and the neural repair loop:
```bash
npm test
```

### 4. Start Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Launch the Execution Runner
```bash
npm run runner
```

---

## Original Calculator Demonstration

ReleaseBrain includes a complete reference project in `examples/calculator`:
- **Baseline v1.0**: Stable arithmetic operations (+, -, *, /) passing all unit tests.
- **Candidate v1.1**: Adds the *Restore History* requirement, but includes an intentional regression fixture (`return a + b + 1`).
- **Autonomous Repair**: ReleaseBrain diagnoses the failure, isolates the candidate workspace, synthesizes a corrective patch restoring arithmetic invariants without deleting Restore History, and independently verifies all locked tests.
- **Flagsmith Rollout**: Configures multivariate flag `calculator_restore_history` with 50/50 traffic split and evaluates primary metrics before 100% rollout.

You can trigger the entire end-to-end flow with one click in the Dashboard or via:
```bash
curl -X POST http://localhost:3000/api/demo/run-full-flow
```

---

## License
MIT
