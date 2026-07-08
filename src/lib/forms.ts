import { normalizeMoneyInput } from "@/lib/calculations";
import { createId } from "@/lib/id";
import type { EntryFormState, EntryRecord, EntryType, Person } from "@/types";

const TYPE_DEFAULT_CATEGORY: Record<EntryType, string> = {
  shared_purchase: "Shared",
  home_expense: "Home",
  loan: "Loan",
  transfer: "Settlement",
};

export function getTodayDateInput(): string {
  return new Date().toISOString().slice(0, 10);
}

export function createEmptyEntryForm(createdBy: Person): EntryFormState {
  return {
    type: "shared_purchase",
    date: getTodayDateInput(),
    description: "",
    category: TYPE_DEFAULT_CATEGORY.shared_purchase,
    notes: "",
    createdBy,
    totalAmount: "",
    paidByAnil: "",
    paidByManish: "",
    homePaidBy: "anil",
    loanPrincipal: "",
    emiAmount: "",
    transferFrom: "",
    transferTo: "",
  };
}

export function entryToFormState(entry: EntryRecord): EntryFormState {
  return {
    id: entry.id,
    type: entry.type,
    date: entry.date,
    description: entry.description,
    category: entry.category,
    notes: entry.notes,
    createdBy: entry.createdBy,
    totalAmount:
      entry.type === "loan" ? "" : entry.totalAmount > 0 ? String(entry.totalAmount) : "",
    paidByAnil: entry.paidByAnil > 0 ? String(entry.paidByAnil) : "",
    paidByManish: entry.paidByManish > 0 ? String(entry.paidByManish) : "",
    homePaidBy: entry.type === "home_expense" ? (entry.paidByAnil > 0 ? "anil" : "manish") : "anil",
    loanPrincipal:
      entry.type === "loan" ? String(entry.loanPrincipal || entry.totalAmount || 0) : "",
    emiAmount: entry.emiAmount > 0 ? String(entry.emiAmount) : "",
    transferFrom: entry.transferFrom || "",
    transferTo: entry.transferTo || "",
  };
}

export function getDefaultCategory(type: EntryType): string {
  return TYPE_DEFAULT_CATEGORY[type];
}

export function applyTypeDefaults(
  current: EntryFormState,
  nextType: EntryType,
): EntryFormState {
  const base = {
    ...current,
    type: nextType,
    category: current.category || getDefaultCategory(nextType),
  };

  if (nextType === "shared_purchase") {
    return {
      ...base,
      paidByAnil: current.paidByAnil,
      paidByManish: current.paidByManish,
      totalAmount: current.totalAmount,
      loanPrincipal: "",
      emiAmount: "",
      transferFrom: "",
      transferTo: "",
      homePaidBy: "anil",
    };
  }

  if (nextType === "home_expense") {
    return {
      ...base,
      totalAmount: current.totalAmount,
      paidByAnil: "",
      paidByManish: "",
      loanPrincipal: "",
      emiAmount: "",
      transferFrom: "",
      transferTo: "",
      homePaidBy: current.homePaidBy || "anil",
    };
  }

  if (nextType === "loan") {
    return {
      ...base,
      totalAmount: "",
      paidByAnil: current.paidByAnil,
      paidByManish: current.paidByManish,
      loanPrincipal: current.loanPrincipal,
      emiAmount: current.emiAmount,
      transferFrom: "",
      transferTo: "",
      homePaidBy: "anil",
    };
  }

  return {
    ...base,
    totalAmount: current.totalAmount,
    paidByAnil: "",
    paidByManish: "",
    loanPrincipal: "",
    emiAmount: "",
    transferFrom: current.transferFrom || "anil",
    transferTo: current.transferTo || "manish",
    homePaidBy: "anil",
  };
}

export function formToEntry(
  form: EntryFormState,
  existing?: EntryRecord | null,
): EntryRecord {
  const now = new Date().toISOString();
  const createdAt = existing?.createdAt ?? now;
  const base = {
    id: existing?.id ?? form.id ?? createId(),
    type: form.type,
    date: form.date,
    description: form.description.trim(),
    category: form.category.trim() || getDefaultCategory(form.type),
    notes: form.notes.trim(),
    createdBy: form.createdBy,
    createdAt,
    updatedAt: now,
  };

  if (form.type === "shared_purchase") {
    const paidByAnil = normalizeMoneyInput(form.paidByAnil);
    const paidByManish = normalizeMoneyInput(form.paidByManish);
    const totalAmount =
      normalizeMoneyInput(form.totalAmount) || paidByAnil + paidByManish;

    return {
      ...base,
      totalAmount,
      paidByAnil,
      paidByManish,
      loanPrincipal: 0,
      emiAmount: 0,
      transferFrom: "",
      transferTo: "",
    };
  }

  if (form.type === "home_expense") {
    const totalAmount = normalizeMoneyInput(form.totalAmount);
    const paidByAnil = form.homePaidBy === "anil" ? totalAmount : 0;
    const paidByManish = form.homePaidBy === "manish" ? totalAmount : 0;

    return {
      ...base,
      totalAmount,
      paidByAnil,
      paidByManish,
      loanPrincipal: 0,
      emiAmount: 0,
      transferFrom: "",
      transferTo: "",
    };
  }

  if (form.type === "loan") {
    const loanPrincipal = normalizeMoneyInput(form.loanPrincipal);
    const emiAmount = normalizeMoneyInput(form.emiAmount);

    return {
      ...base,
      totalAmount: loanPrincipal,
      paidByAnil: normalizeMoneyInput(form.paidByAnil),
      paidByManish: normalizeMoneyInput(form.paidByManish),
      loanPrincipal,
      emiAmount,
      transferFrom: "",
      transferTo: "",
    };
  }

  const totalAmount = normalizeMoneyInput(form.totalAmount);

  return {
    ...base,
    totalAmount,
    paidByAnil: 0,
    paidByManish: 0,
    loanPrincipal: 0,
    emiAmount: 0,
    transferFrom: form.transferFrom,
    transferTo: form.transferTo,
  };
}
