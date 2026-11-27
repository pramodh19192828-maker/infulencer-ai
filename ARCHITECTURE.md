# ReleaseBrain Architecture & System Design

## 1. System Overview

ReleaseBrain operates as the verification and experimental release bridge between AI coding agents and production software.

```
                    ┌─────────────────────────┐
                    │   Coding Agent / Dev    │
                    └───────────┬─────────────┘
                                │ Commit
                                ▼
                    ┌─────────────────────────┐
                    │  GitHub App Repository  │
                    │   (Baseline vs Cand.)   │
                    └───────────┬─────────────┘
                                │
        ┌───────────────────────┼────────────────────────┐
        ▼                       ▼                        ▼
┌───────────────┐       ┌───────────────┐        ┌───────────────┐
│    Gemini     │       │ Execution     │        │ Locked Test   │
│  Diff Engine  │       │ Runner Daemon │        │   Manifest    │
└───────┬───────┘       └───────┬───────┘        └───────┬───────┘
        │                       │                        │
        └───────────────────────┼────────────────────────┘
                                ▼
                    ┌─────────────────────────┐
                    │  Neural Repair Loop     │
                    │  (Bounded Max 3 Tries)  │
                    └───────────┬─────────────┘
                                │ Patch & Retest
                                ▼
                    ┌─────────────────────────┐
                    │ Deterministic Engine    │
                    │ (Independent Verifier)  │
                    └───────────┬─────────────┘
                                │ Outcome: VERIFIED_FOR_EXPERIMENT
                                ▼
                    ┌─────────────────────────┐
                    │  Flagsmith Experiments  │
                    │ (Multivariate 50/50)    │
                    └───────────┬─────────────┘
                                │ Telemetry & Win Probability
                                ▼
                    ┌─────────────────────────┐
                    │ Human Release Gate      │
                    │ (100% Rollout/Rollback) │
                    └─────────────────────────┘
```

---

## 2. Neural Repair State Machine

The repair loop follows an explicit, auditable finite state machine:

1. **QUEUED**: A candidate test run has detected a regression against the locked manifest.
2. **ANALYSING**: Reads failure logs and inspects candidate source files within approved paths.
3. **DIAGNOSING**: Invokes Google Gemini 2.5 Flash with failure logs and source context.
4. **GENERATING_PATCH**: Synthesizes a structured JSON patch instruction.
5. **VALIDATING_PATCH**: Strict policy enforcement:
   - Rejects edits to protected paths (`package.json`, `.github/**`, config files).
   - Rejects path traversal attacks (`..`).
   - Ensures no test files are weakened or removed.
6. **APPLYING_PATCH**: Applies the patch inside the isolated candidate workspace.
7. **RETESTING**: Re-runs the locked test suite with Vitest.
8. **VERIFIED**: Invariants intact, feature requirement satisfied, all tests pass.
9. **UNRESOLVED / FAILED**: Preserves evidence if attempt budget (default 3) or token budget (default 50k) is exhausted.

---

## 3. Independent Verification Engine

The AI model is never allowed to grade its own work. The `IndependentVerificationEngine` applies deterministic boolean rules:
- `baseline_tests_intact`: Must equal `true`
- `new_feature_tests_passed`: Must equal `true`
- `zero_critical_regressions`: Must equal `true`
- `locked_manifest_unchanged`: Must equal `true`
- `paths_within_approved_scope`: Must equal `true`
- `performance_within_constraints`: Must equal `true`
- `execution_completed_successfully`: Must equal `true`

---

## 4. Flagsmith Experimentation Lifecycle

1. **Multivariate Flag Creation**: Creates or associates a feature flag with baseline and candidate variants.
2. **Traffic Allocation**: Splits user traffic (e.g., 50% baseline / 50% candidate).
3. **Event Recording**: Collects telemetry events keyed to consistent pseudonymous participant identities.
4. **Win Probability Calculation**: Tracks primary success metrics (e.g., completion rate) while ensuring guardrails (error rates) remain stable.
5. **Controlled Rollout / Rollback**: 100% flag switch upon human approval, with version-checked instant rollback.
