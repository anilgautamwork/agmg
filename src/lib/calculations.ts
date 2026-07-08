import { formatINRCompact } from "@/lib/currency";
import type { EntryRecord, EntryType, EntryView, FilterState, Person } from "@/types";

const ENTRY_LABELS: Record<EntryType, string> = {
  shared_purchase: "Shared Purchase",
  home_expense: "Home/Common Expense",
  loan: "Loan",
  transfer: "Direct Transfer",
};

export function getEntryTypeLabel(type: EntryType): string {
  return ENTRY_LABELS[type];
}

export function calculateEntryView(entry: EntryRecord): EntryView {
  const shareBase =
    entry.type === "loan" ? entry.loanPrincipal : entry.totalAmount;
  const anilShare = entry.type === "transfer" ? 0 : shareBase / 2;
  const manishShare = entry.type === "transfer" ? 0 : shareBase / 2;

  let settlementDelta = 0;

  if (entry.type === "transfer") {
    if (entry.transferTo === "anil") {
      settlementDelta = Math.max(0, entry.totalAmount);
    } else if (entry.transferTo === "manish") {
      settlementDelta = -Math.max(0, entry.totalAmount);
    }
  } else if (entry.type === "loan") {
    const emiShareBase =
      entry.emiAmount > 0
        ? entry.emiAmount
        : entry.paidByAnil + entry.paidByManish;
    settlementDelta = entry.paidByAnil - emiShareBase / 2;
  } else {
    settlementDelta = entry.paidByAnil - anilShare;
  }

  return {
    ...entry,
    anilShare,
    manishShare,
    settlementDelta,
    settlementLabel: formatSettlementLabel(settlementDelta),
  };
}

export function formatSettlementLabel(delta: number): string {
  if (Math.abs(delta) < 0.5) {
    return "Both are settled";
  }

  if (delta > 0) {
    return `Manish should pay Anil ${formatINRCompact(Math.abs(delta))}`;
  }

  return `Anil should pay Manish ${formatINRCompact(Math.abs(delta))}`;
}

export function normalizeMoneyInput(value: string): number {
  const parsed = Number(value.replace(/,/g, ""));
  return Number.isFinite(parsed) ? Math.max(parsed, 0) : 0;
}

export function createEntrySummary(entries: EntryView[]) {
  const totals = {
    sharedPurchase: 0,
    homeExpense: 0,
    loanPayment: 0,
    transfer: 0,
    paidByAnil: 0,
    paidByManish: 0,
  };

  for (const entry of entries) {
    totals.paidByAnil += entry.paidByAnil;
    totals.paidByManish += entry.paidByManish;

    if (entry.type === "shared_purchase") {
      totals.sharedPurchase += entry.totalAmount;
    }

    if (entry.type === "home_expense") {
      totals.homeExpense += entry.totalAmount;
    }

    if (entry.type === "loan") {
      totals.loanPayment += entry.paidByAnil + entry.paidByManish;
    }

    if (entry.type === "transfer") {
      totals.transfer += entry.totalAmount;
    }
  }

  const netBalance = entries.reduce((sum, entry) => sum + entry.settlementDelta, 0);

  return {
    ...totals,
    netBalance,
    settlementLabel: formatSettlementLabel(netBalance),
  };
}

export function applyFilters(entries: EntryView[], filters: FilterState): EntryView[] {
  return entries.filter((entry) => {
    const matchesType = filters.type === "all" ? true : entry.type === filters.type;
    const matchesCategory = filters.category
      ? entry.category.toLowerCase().includes(filters.category.toLowerCase())
      : true;
    const matchesFrom = filters.fromDate ? entry.date >= filters.fromDate : true;
    const matchesTo = filters.toDate ? entry.date <= filters.toDate : true;

    return matchesType && matchesCategory && matchesFrom && matchesTo;
  });
}

export function personLabel(person: Person): string {
  return person === "anil" ? "Anil" : "Manish";
}

export function personColor(person: Person): string {
  return person === "anil"
    ? "bg-cyan-400/15 text-cyan-200 ring-1 ring-cyan-400/30"
    : "bg-amber-400/15 text-amber-200 ring-1 ring-amber-400/30";
}
