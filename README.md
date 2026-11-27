# ReleaseBrain Calculator Demonstration Fixture

## Overview
This directory contains the original reference calculator project used for the primary ReleaseBrain hackathon end-to-end verification and repair demonstration.

## Structure
- `src/calculator.ts`: **Baseline v1.0** — Clean, stable arithmetic operations (+, -, *, /) satisfying all baseline unit tests.
- `src/calculator.v1.1-regression.ts`: **Candidate v1.1** — Adds the "Restore History" requirement, but contains an intentional regression fixture (`return a + b + 1` and `return a - b - 1`).
- `src/calculator.repaired.ts`: **Repaired Candidate v1.1** — Automatically synthesized patch by ReleaseBrain's Neural Repair Engine. Restores baseline invariants while preserving Restore History intact.
- `tests/calculator.test.ts`: Locked test suite verifying arithmetic invariants and new feature requirements.

## Honesty Note
The regression in Candidate v1.1 is an intentional demonstration fixture designed to test ReleaseBrain's regression detection, locked test manifests, Gemini neural repair, independent verification, and Flagsmith release workflow.
