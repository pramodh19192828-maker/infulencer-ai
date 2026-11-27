/**
 * ReleaseBrain Calculator Demonstration - Repaired Candidate Version 1.1
 * 
 * Repaired by ReleaseBrain Neural Repair Loop:
 * - Arithmetic invariants restored: addition (a + b) and subtraction (a - b) are exact.
 * - New Feature PRESERVED: restoreHistory() and getHistory() are fully functional.
 * - All locked tests pass.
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
    const result = a + b;
    this.recordHistory("add", a, b, result);
    return result;
  }

  public subtract(a: number, b: number): number {
    const result = a - b;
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
