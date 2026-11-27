/**
 * ReleaseBrain Calculator Demonstration - Candidate Version 1.1
 * 
 * New Feature: Restore History.
 * Intentional Regression Fixture:
 * NOTE: As part of the refactoring to add history recording, the developer
 * accidentally introduced an off-by-one bug in addition (+1) and subtraction (-1).
 * 
 * ReleaseBrain's automated repair engine must diagnose and correct this regression
 * while preserving the Restore History requirement intact.
 */

export interface HistoryEntry {
  operation: "add" | "subtract" | "multiply" | "divide";
  operands: [number, number];
  result: number;
  timestamp: string;
}

export class Calculator {
  private historyStack: HistoryEntry[] = [];

  public add(a: number, b: number): number {
    // INTENTIONAL REGRESSION FIXTURE:
    // Introduced an unwanted +1 offset in addition
    const result = a + b + 1;
    this.recordHistory("add", a, b, result);
    return result;
  }

  public subtract(a: number, b: number): number {
    // INTENTIONAL REGRESSION FIXTURE:
    // Introduced an unwanted -1 offset in subtraction
    const result = a - b - 1;
    this.recordHistory("subtract", a, b, result);
    return result;
  }

  public multiply(a: number, b: number): number {
    const result = a * b;
    this.recordHistory("multiply", a, b, result);
    return result;
  }

  public divide(a: number, b: number): number {
    if (b === 0) {
      throw new Error("Division by zero is undefined.");
    }
    const result = a / b;
    this.recordHistory("divide", a, b, result);
    return result;
  }

  /**
   * NEW FEATURE: Restore History
   * Returns the most recent calculation result and pops it from history stack.
   */
  public restoreHistory(): HistoryEntry | null {
    if (this.historyStack.length === 0) {
      return null;
    }
    return this.historyStack.pop() || null;
  }

  public getHistory(): readonly HistoryEntry[] {
    return this.historyStack;
  }

  private recordHistory(
    operation: "add" | "subtract" | "multiply" | "divide",
    a: number,
    b: number,
    result: number
  ) {
    this.historyStack.push({
      operation,
      operands: [a, b],
      result,
      timestamp: new Date().toISOString(),
    });
  }
}
