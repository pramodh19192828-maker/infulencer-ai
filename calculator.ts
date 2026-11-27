/**
 * ReleaseBrain Calculator Demonstration - Baseline Version 1.0
 * Fully stable arithmetic operations (+, -, *, /).
 */

export class Calculator {
  public add(a: number, b: number): number {
    return a + b;
  }

  public subtract(a: number, b: number): number {
    return a - b;
  }

  public multiply(a: number, b: number): number {
    return a * b;
  }

  public divide(a: number, b: number): number {
    if (b === 0) {
      throw new Error("Division by zero is undefined.");
    }
    return a / b;
  }
}
