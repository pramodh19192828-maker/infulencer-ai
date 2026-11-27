import { describe, it, expect } from "vitest";
import { Calculator } from "../src/calculator";

describe("Calculator Core Suite (Baseline Invariants)", () => {
  const calc = new Calculator();

  it("test_addition_invariants: computes correct sum of two numbers", () => {
    expect(calc.add(2, 2)).toBe(4);
    expect(calc.add(-5, 10)).toBe(5);
    expect(calc.add(0, 0)).toBe(0);
  });

  it("test_subtraction_invariants: computes correct difference", () => {
    expect(calc.subtract(10, 8)).toBe(2);
    expect(calc.subtract(0, 5)).toBe(-5);
  });

  it("test_multiplication_invariants: computes correct product", () => {
    expect(calc.multiply(4, 3)).toBe(12);
    expect(calc.multiply(-2, 5)).toBe(-10);
  });

  it("test_division_and_zero_error: divides and throws on zero denominator", () => {
    expect(calc.divide(20, 4)).toBe(5);
    expect(() => calc.divide(10, 0)).toThrow("Division by zero is undefined.");
  });
});
