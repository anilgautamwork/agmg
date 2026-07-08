import type { EntryView } from "@/types";

function escapeCell(value: string): string {
  if (/[,"\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }

  return value;
}

export function entriesToCsv(entries: EntryView[]): string {
  const headers = [
    "Date",
    "Type",
    "Description",
    "Category",
    "Total amount",
    "Paid by Anil",
    "Paid by Manish",
    "Anil share",
    "Manish share",
    "Entry settlement",
    "Created by",
    "Notes",
  ];

  const rows = entries.map((entry) => [
    entry.date,
    entry.type,
    entry.description,
    entry.category,
    String(entry.totalAmount),
    String(entry.paidByAnil),
    String(entry.paidByManish),
    String(entry.anilShare),
    String(entry.manishShare),
    String(entry.settlementDelta),
    entry.createdBy,
    entry.notes,
  ]);

  return [headers, ...rows]
    .map((row) => row.map((cell) => escapeCell(cell)).join(","))
    .join("\n");
}
