import { describe, expect, it } from "vitest";
import { calculateEntryView, createEntrySummary } from "@/lib/calculations";
import type { EntryRecord } from "@/types";

const baseDate = "2026-07-08";

function makeEntry(overrides: Partial<EntryRecord>): EntryRecord {
  return {
    id: "test",
    type: "shared_purchase",
    date: baseDate,
    description: "Test",
    category: "Test",
    notes: "",
    createdBy: "anil",
    totalAmount: 0,
    paidByAnil: 0,
    paidByManish: 0,
    loanPrincipal: 0,
    emiAmount: 0,
    transferFrom: "",
    transferTo: "",
    createdAt: baseDate,
    updatedAt: baseDate,
    ...overrides,
  };
}

describe("settlement calculations", () => {
  it("calculates the shared purchase sample correctly", () => {
    const view = calculateEntryView(
      makeEntry({
        type: "shared_purchase",
        totalAmount: 1900000,
        paidByAnil: 1300000,
        paidByManish: 600000,
      }),
    );

    expect(view.settlementDelta).toBe(350000);
    expect(view.settlementLabel).toContain("Manish should pay Anil");
  });

  it("calculates loan EMI settlement using the half-difference rule", () => {
    const view = calculateEntryView(
      makeEntry({
        type: "loan",
        totalAmount: 500000,
        loanPrincipal: 500000,
        paidByAnil: 30000,
        paidByManish: 20000,
        emiAmount: 50000,
      }),
    );

    expect(view.settlementDelta).toBe(5000);
  });

  it("aggregates totals from the sample entries", () => {
    const summary = createEntrySummary([
      calculateEntryView(
        makeEntry({
          id: "1",
          type: "shared_purchase",
          totalAmount: 1900000,
          paidByAnil: 1300000,
          paidByManish: 600000,
        }),
      ),
      calculateEntryView(
        makeEntry({
          id: "2",
          type: "home_expense",
          totalAmount: 80000,
          paidByAnil: 80000,
        }),
      ),
      calculateEntryView(
        makeEntry({
          id: "3",
          type: "transfer",
          totalAmount: 40000,
          transferFrom: "anil",
          transferTo: "manish",
        }),
      ),
    ]);

    expect(summary.sharedPurchase).toBe(1900000);
    expect(summary.homeExpense).toBe(80000);
    expect(summary.transfer).toBe(40000);
    expect(summary.netBalance).toBe(350000);
  });
});
