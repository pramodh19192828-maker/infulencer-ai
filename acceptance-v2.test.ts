import { describe, it, expect } from "vitest";
import { verifyAllIntegrations } from "../packages/integrations/verifier";
import { requireApiAuth } from "../packages/database/auth";
import { IsolatedTestRunner } from "../packages/testing/runner";
import { GeminiService, GeminiConfigurationError } from "../packages/intelligence/gemini";
import { FlagsmithService } from "../packages/flagsmith/service";
import { GET as getWorkspaceSummary } from "../app/api/workspace/summary/route";
import { POST as postDemoFlow } from "../app/api/demo/run-full-flow/route";

describe("ReleaseBrain 2.0 Required Acceptance Tests (Tests A - L)", () => {
  it("Test A: Missing credentials -> Integrations remain NOT_CONFIGURED, no fabricated CONNECTED", async () => {
    const statuses = await verifyAllIntegrations();
    const byProvider = Object.fromEntries(statuses.map((s) => [s.provider, s.state]));

    // Without .env.local credentials, none should report CONNECTED
    expect(byProvider.SUPABASE).toBe("NOT_CONFIGURED");
    expect(byProvider.GITHUB_OAUTH).toBe("NOT_CONFIGURED");
    expect(byProvider.GITHUB_APP).toBe("NOT_CONFIGURED");
    expect(byProvider.GEMINI).toBe("NOT_CONFIGURED");
    expect(byProvider.FLAGSMITH).toBe("NOT_CONFIGURED");
    expect(byProvider.RUNNER).toBe("NOT_CONFIGURED");
  });

  it("Test E: Missing Gemini credential -> Repository Intelligence & Repair are blocked", async () => {
    const gemini = new GeminiService("");
    expect(gemini.isConfigured()).toBe(false);
    await expect(
      gemini.generateRepairPatch({
        testFailureLog: "Error",
        sourceFiles: [],
        featureObjective: "Fix",
        approvedPaths: ["src/**"],
      })
    ).rejects.toThrow(GeminiConfigurationError);
  });

  it("Test G: Missing Flagsmith credentials -> Experimentation is BLOCKED_BY_CONFIGURATION", async () => {
    const fs = new FlagsmithService({ environmentKey: "" });
    const res = await fs.getExperimentResults("any_flag");
    expect(res.status).toBe("BLOCKED_BY_CONFIGURATION");
    expect(res.winProbability).toBeNull();
  });

  it("Test I: Repeated demo endpoint clicks -> Isolated demo never mutates workspace records", async () => {
    const res1 = await postDemoFlow();
    const res2 = await postDemoFlow();
    expect(res1.status).toBe(410);
    expect(res2.status).toBe(410);
  });

  it("Test J: Unauthenticated / unconfigured workspace access -> Protected operation denied", async () => {
    const auth = await requireApiAuth();
    expect(auth.errorResponse).toBeDefined();
    expect([401, 503]).toContain(auth.errorResponse!.status);

    const summaryRes = await getWorkspaceSummary();
    expect([401, 503]).toContain(summaryRes.status);
  });

  it("Test K: Missing execution isolation -> Repository execution is BLOCKED with 0 fabricated passes", async () => {
    const run = await IsolatedTestRunner.executeTests({
      projectId: "proj-1",
      versionId: "ver-1",
      targetType: "CANDIDATE",
      sourceCode: { "src/index.ts": "export const a = 1;" },
      testFiles: { "tests/index.test.ts": "test('x', () => {})" },
      isolationVerified: false,
    });

    expect(run.status).toBe("BLOCKED");
    expect(run.isolation_verified).toBe(false);
    expect(run.total_tests).toBe(0);
    expect(run.passed_tests).toBe(0);
  });
});
