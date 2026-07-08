import { Edit3, Trash2 } from "lucide-react";
import { formatDateLabel, formatINRCompact } from "@/lib/currency";
import {
  getEntryTypeLabel,
  personColor,
  personLabel,
} from "@/lib/calculations";
import type { EntryView } from "@/types";

interface EntryTableProps {
  entries: EntryView[];
  onEdit: (entry: EntryView) => void;
  onDelete: (entry: EntryView) => void;
}

function settlementTone(delta: number): string {
  if (Math.abs(delta) < 0.5) {
    return "text-emerald-200";
  }

  return delta > 0 ? "text-cyan-200" : "text-amber-200";
}

function transferSummary(entry: EntryView): string {
  if (entry.transferFrom && entry.transferTo) {
    return `${personLabel(entry.transferFrom)} → ${personLabel(entry.transferTo)}`;
  }

  return "Transfer";
}

export default function EntryTable({ entries, onEdit, onDelete }: EntryTableProps) {
  if (entries.length === 0) {
    return (
      <section className="glass-panel rounded-[2rem] p-8 text-center">
        <p className="text-lg font-semibold text-white">No entries match the current filters.</p>
        <p className="mt-2 text-sm text-slate-400">
          Add a new entry or reset the filters to see the seeded sample data.
        </p>
      </section>
    );
  }

  return (
    <section className="space-y-4">
      <div className="glass-panel overflow-hidden rounded-[2rem]">
        <div className="hidden overflow-x-auto md:block">
          <table className="min-w-[1380px] w-full border-collapse text-left text-sm">
            <thead className="bg-white/5 text-xs uppercase tracking-[0.18em] text-slate-400">
              <tr>
                {[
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
                  "Actions",
                ].map((header) => (
                  <th key={header} className="px-4 py-4 font-semibold">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {entries.map((entry) => (
                <tr key={entry.id} className="border-t border-white/10 align-top transition hover:bg-white/[0.04]">
                  <td className="px-4 py-4 text-slate-300">{formatDateLabel(entry.date)}</td>
                  <td className="px-4 py-4">
                    <span className="chip">{getEntryTypeLabel(entry.type)}</span>
                  </td>
                  <td className="px-4 py-4 text-white">
                    <div className="font-medium">{entry.description}</div>
                    {entry.notes ? <div className="mt-1 max-w-xs text-xs text-slate-400">{entry.notes}</div> : null}
                  </td>
                  <td className="px-4 py-4 text-slate-300">{entry.category}</td>
                  <td className="px-4 py-4 text-white">
                    <div>{formatINRCompact(entry.totalAmount)}</div>
                    {entry.type === "loan" ? (
                      <div className="mt-1 text-xs text-slate-400">
                        Principal {formatINRCompact(entry.loanPrincipal)}
                        {entry.emiAmount > 0 ? ` • EMI ${formatINRCompact(entry.emiAmount)}` : ""}
                      </div>
                    ) : entry.type === "transfer" ? (
                      <div className="mt-1 text-xs text-slate-400">{transferSummary(entry)}</div>
                    ) : null}
                  </td>
                  <td className="px-4 py-4 text-cyan-100">{formatINRCompact(entry.paidByAnil)}</td>
                  <td className="px-4 py-4 text-amber-100">{formatINRCompact(entry.paidByManish)}</td>
                  <td className="px-4 py-4 text-slate-200">{formatINRCompact(entry.anilShare)}</td>
                  <td className="px-4 py-4 text-slate-200">{formatINRCompact(entry.manishShare)}</td>
                  <td className={`px-4 py-4 font-semibold ${settlementTone(entry.settlementDelta)}`}>
                    {entry.settlementLabel}
                  </td>
                  <td className="px-4 py-4">
                    <span className={`chip ${personColor(entry.createdBy)}`}>{personLabel(entry.createdBy)}</span>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onEdit(entry)}
                        className="secondary-button px-3 py-2 text-xs"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(entry)}
                        className="rounded-2xl border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/15"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="grid gap-4 p-4 md:hidden">
          {entries.map((entry) => (
            <article key={entry.id} className="rounded-[1.5rem] border border-white/10 bg-slate-950/40 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="chip">{getEntryTypeLabel(entry.type)}</span>
                    <span className={`chip ${personColor(entry.createdBy)}`}>{personLabel(entry.createdBy)}</span>
                  </div>
                  <h3 className="text-lg font-semibold text-white">{entry.description}</h3>
                  <p className="text-xs text-slate-400">
                    {formatDateLabel(entry.date)} • {entry.category}
                  </p>
                </div>
                <p className="text-right text-lg font-semibold text-white">{formatINRCompact(entry.totalAmount)}</p>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Paid by Anil</p>
                  <p className="mt-1 font-semibold text-cyan-100">{formatINRCompact(entry.paidByAnil)}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Paid by Manish</p>
                  <p className="mt-1 font-semibold text-amber-100">{formatINRCompact(entry.paidByManish)}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Anil share</p>
                  <p className="mt-1 font-semibold text-slate-100">{formatINRCompact(entry.anilShare)}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Manish share</p>
                  <p className="mt-1 font-semibold text-slate-100">{formatINRCompact(entry.manishShare)}</p>
                </div>
              </div>

              <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-3">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Entry settlement</p>
                <p className={`mt-1 font-semibold ${settlementTone(entry.settlementDelta)}`}>
                  {entry.settlementLabel}
                </p>
                {entry.type === "transfer" ? (
                  <p className="mt-1 text-xs text-slate-400">{transferSummary(entry)}</p>
                ) : null}
              </div>

              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => onEdit(entry)}
                  className="secondary-button flex-1 px-3 py-2 text-xs"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(entry)}
                  className="flex-1 rounded-2xl border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/15"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
