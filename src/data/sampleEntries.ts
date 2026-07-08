import type { EntryRecord } from "@/types";

const now = new Date();
const timestamp = now.toISOString();

function daysAgo(days: number): string {
  const date = new Date(now);
  date.setDate(date.getDate() - days);
  return date.toISOString().slice(0, 10);
}

export const sampleEntries: EntryRecord[] = [
  {
    id: "sample-shared",
    type: "shared_purchase",
    date: daysAgo(7),
    description: "Joint purchase",
    category: "Lifestyle",
    notes: "Sample shared purchase seeded on first launch.",
    createdBy: "anil",
    totalAmount: 1900000,
    paidByAnil: 1300000,
    paidByManish: 600000,
    loanPrincipal: 0,
    emiAmount: 0,
    transferFrom: "",
    transferTo: "",
    createdAt: timestamp,
    updatedAt: timestamp,
  },
  {
    id: "sample-home",
    type: "home_expense",
    date: daysAgo(5),
    description: "Home furniture",
    category: "Home",
    notes: "Sample common expense seeded on first launch.",
    createdBy: "manish",
    totalAmount: 80000,
    paidByAnil: 80000,
    paidByManish: 0,
    loanPrincipal: 0,
    emiAmount: 0,
    transferFrom: "",
    transferTo: "",
    createdAt: timestamp,
    updatedAt: timestamp,
  },
  {
    id: "sample-transfer",
    type: "transfer",
    date: daysAgo(3),
    description: "Settlement transfer",
    category: "Settlement",
    notes: "Direct transfer to reduce the running balance.",
    createdBy: "anil",
    totalAmount: 40000,
    paidByAnil: 0,
    paidByManish: 0,
    loanPrincipal: 0,
    emiAmount: 0,
    transferFrom: "anil",
    transferTo: "manish",
    createdAt: timestamp,
    updatedAt: timestamp,
  },
  {
    id: "sample-loan",
    type: "loan",
    date: daysAgo(1),
    description: "Joint bank loan EMI",
    category: "Loan",
    notes: "Sample EMI entry showing the half-difference rule.",
    createdBy: "manish",
    totalAmount: 500000,
    paidByAnil: 30000,
    paidByManish: 20000,
    loanPrincipal: 500000,
    emiAmount: 50000,
    transferFrom: "",
    transferTo: "",
    createdAt: timestamp,
    updatedAt: timestamp,
  },
];
