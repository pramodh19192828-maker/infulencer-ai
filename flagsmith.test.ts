import { describe, it, expect } from "vitest";
import { FlagsmithService, FlagsmithConfigurationError } from "../packages/flagsmith/service";

describe("FlagsmithService V2 (Strict Configuration & Real Experimentation)", () => {
  it("reports NOT_CONFIGURED when environment key is missing", async () => {
    const service = new FlagsmithService({ environmentKey: "" });
    const status = await service.verifyConnection();
    expect(status.state).toBe("NOT_CONFIGURED");
    expect(service.isConfigured()).toBe(false);
  });

  it("blocks feature flag evaluation when Flagsmith is unconfigured", async () => {
    const service = new FlagsmithService({ environmentKey: "" });
    await expect(
      service.evaluateFeature("calculator_restore_history", "user_pseudonym_9823")
    ).rejects.toThrow(FlagsmithConfigurationError);
  });

  it("returns BLOCKED_BY_CONFIGURATION for experiment results when unconfigured", async () => {
    const service = new FlagsmithService({ environmentKey: "" });
    const result = await service.getExperimentResults("calculator_restore_history");
    expect(result.status).toBe("BLOCKED_BY_CONFIGURATION");
    expect(result.winProbability).toBeNull();
  });
});
