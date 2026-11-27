import { describe, it, expect } from "vitest";
import { IndependentVerificationEngine } from "../packages/verification/engine";

describe("IndependentVerificationEngine (Deterministic Verification Rules)", () => {
  it("approves clean verified candidate as VERIFIED_FOR_EXPERIMENT", () => {
    const report = IndependentVerificationEngine.verify({
      baselinePassed: true,
      candidatePassed: false,
      repairedPassed: true,
      hasRegressions: false,
      lockedManifestUnchanged: true,
      modifiedFiles: ["src/calculator.ts"],
      approvedPaths: ["src/**"],
      restrictedPaths: ["package.json", ".github/**"],
      executionTimeMs: 1500,
      maxExecutionTimeMs: 120000,
      tokensUsed: 2500,
      tokenBudget: 50000,
    });

    expect(report.outcome).toBe("VERIFIED_FOR_EXPERIMENT");
    expect(report.recommendation).toBe("ELIGIBLE_FOR_REVIEW");
    expect(report.violations).toHaveLength(0);
  });

  it("blocks candidate when a restricted configuration file was touched", () => {
    const report = IndependentVerificationEngine.verify({
      baselinePassed: true,
      candidatePassed: true,
      repairedPassed: true,
      hasRegressions: false,
      lockedManifestUnchanged: true,
      modifiedFiles: ["package.json"],
      approvedPaths: ["src/**"],
      restrictedPaths: ["package.json"],
      executionTimeMs: 1500,
      maxExecutionTimeMs: 120000,
      tokensUsed: 2500,
      tokenBudget: 50000,
    });

    expect(report.outcome).toBe("BLOCKED");
    expect(report.recommendation).toBe("REJECT_CANDIDATE");
    expect(report.violations[0]).toContain("Modified restricted file");
  });

  it("blocks candidate when path traversal attack is detected", () => {
    const report = IndependentVerificationEngine.verify({
      baselinePassed: true,
      candidatePassed: true,
      repairedPassed: true,
      hasRegressions: false,
      lockedManifestUnchanged: true,
      modifiedFiles: ["../sensitive.env"],
      approvedPaths: ["src/**"],
      restrictedPaths: ["package.json"],
      executionTimeMs: 1500,
      maxExecutionTimeMs: 120000,
      tokensUsed: 2500,
      tokenBudget: 50000,
    });

    expect(report.outcome).toBe("BLOCKED");
    expect(report.violations[0]).toContain("Invalid path traversal");
  });

  it("requires repair when candidate has uncorrected regressions", () => {
    const report = IndependentVerificationEngine.verify({
      baselinePassed: true,
      candidatePassed: false,
      repairedPassed: false,
      hasRegressions: true,
      lockedManifestUnchanged: true,
      modifiedFiles: ["src/calculator.ts"],
      approvedPaths: ["src/**"],
      restrictedPaths: ["package.json"],
      executionTimeMs: 1500,
      maxExecutionTimeMs: 120000,
      tokensUsed: 2500,
      tokenBudget: 50000,
    });

    expect(report.outcome).toBe("NEEDS_REPAIR");
    expect(report.recommendation).toBe("BLOCKED_BY_REGRESSION");
  });
});
