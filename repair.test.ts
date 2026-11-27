import { describe, it, expect } from "vitest";
import { NeuralRepairEngine } from "../packages/repair/engine";
import { Regression, ProjectSettings } from "../packages/shared/types";

describe("NeuralRepairEngine V2 (Strict Auth, Gemini & Isolation Enforcement)", () => {
  const regression: Regression = {
    id: crypto.randomUUID(),
    project_id: "proj-1",
    baseline_run_id: crypto.randomUUID(),
    candidate_run_id: crypto.randomUUID(),
    suite_name: "CalculatorCoreSuite",
    test_name: "test_addition_invariants",
    severity: "CRITICAL",
    failure_log: "AssertionError: expected 5 to equal 4",
    status: "DETECTED",
    created_at: new Date().toISOString(),
  };

  const settings: ProjectSettings = {
    max_repair_attempts: 3,
    token_budget: 50000,
    approved_repair_paths: ["src/**"],
    restricted_paths: ["package.json", ".github/**"],
  };

  it("blocks repair when developer authorisation is not granted", async () => {
    const engine = new NeuralRepairEngine("fake-key-for-auth-check");
    const result = await engine.runRepairLoop({
      projectId: "proj-1",
      regression,
      settings,
      candidateSource: { "src/calculator.ts": "export const x = 1;" },
      testFiles: {},
      featureObjective: "Fix bug",
      developerAuthorised: false,
      isolationVerified: true,
    });
    expect(result.state).toBe("BLOCKED");
    expect(result.blockedReason).toContain("authorisation");
  });

  it("blocks repair when GEMINI_API_KEY is missing (never substitutes hardcoded patches)", async () => {
    const engine = new NeuralRepairEngine("");
    const result = await engine.runRepairLoop({
      projectId: "proj-1",
      regression,
      settings,
      candidateSource: { "src/calculator.ts": "export const x = 1;" },
      testFiles: {},
      featureObjective: "Fix bug",
      developerAuthorised: true,
      isolationVerified: true,
    });
    expect(result.state).toBe("BLOCKED");
    expect(result.blockedReason).toContain("BLOCKED_BY_CONFIGURATION");
    expect(result.finalPatch).toBeNull();
  });

  it("blocks repair when execution isolation is unavailable", async () => {
    const engine = new NeuralRepairEngine("AIzaSyFakeKeyForIsolationCheck12345");
    const result = await engine.runRepairLoop({
      projectId: "proj-1",
      regression,
      settings,
      candidateSource: { "src/calculator.ts": "export const x = 1;" },
      testFiles: {},
      featureObjective: "Fix bug",
      developerAuthorised: true,
      isolationVerified: false,
    });
    expect(result.state).toBe("BLOCKED");
    expect(result.blockedReason).toContain("isolation");
  });
});
