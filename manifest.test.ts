import { describe, it, expect } from "vitest";
import { TestManifestService, DiscoveredTestCase } from "../packages/testing/manifest";

describe("TestManifestService (Locked Manifest Protection)", () => {
  const sampleTests: DiscoveredTestCase[] = [
    {
      id: "1",
      suite_name: "CalculatorCoreSuite",
      test_name: "test_addition_invariants",
      category: "EXISTING_FUNCTIONALITY",
      code_hash: "hash_add_123",
    },
    {
      id: "2",
      suite_name: "CalculatorCoreSuite",
      test_name: "test_subtraction_invariants",
      category: "EXISTING_FUNCTIONALITY",
      code_hash: "hash_sub_456",
    },
    {
      id: "3",
      suite_name: "CalculatorHistorySuite",
      test_name: "test_restore_history_requirement",
      category: "NEW_FEATURE",
      code_hash: "hash_hist_789",
    },
  ];

  it("creates a cryptographically locked manifest with deterministic SHA-256 hash", () => {
    const locked = TestManifestService.createLockedManifest("proj-1", sampleTests);
    expect(locked.manifest_version).toBe("1.0.0");
    expect(locked.tests).toHaveLength(3);
    expect(locked.overall_hash).toMatch(/^[a-f0-9]{64}$/);
  });

  it("passes integrity check when all locked tests are present and untampered", () => {
    const locked = TestManifestService.createLockedManifest("proj-1", sampleTests);
    const result = TestManifestService.verifyManifestIntegrity(locked, sampleTests);
    expect(result.isValid).toBe(true);
    expect(result.violations).toHaveLength(0);
  });

  it("detects when a test is silently deleted or removed from execution", () => {
    const locked = TestManifestService.createLockedManifest("proj-1", sampleTests);
    // Deleted test 2
    const tampered = [sampleTests[0], sampleTests[2]];
    const result = TestManifestService.verifyManifestIntegrity(locked, tampered);
    expect(result.isValid).toBe(false);
    expect(result.violations[0]).toContain("deleted or skipped");
  });

  it("detects when a test code hash is altered to weaken assertions", () => {
    const locked = TestManifestService.createLockedManifest("proj-1", sampleTests);
    const tampered = [
      sampleTests[0],
      { ...sampleTests[1], code_hash: "tampered_weakened_hash" },
      sampleTests[2],
    ];
    const result = TestManifestService.verifyManifestIntegrity(locked, tampered);
    expect(result.isValid).toBe(false);
    expect(result.violations[0]).toContain("altered to weaken assertions");
  });
});
