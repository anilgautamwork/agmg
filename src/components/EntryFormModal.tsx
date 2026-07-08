import { X } from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { calculateEntryView, normalizeMoneyInput } from "@/lib/calculations";
import {
  applyTypeDefaults,
  createEmptyEntryForm,
  entryToFormState,
  formToEntry,
  getDefaultCategory,
} from "@/lib/forms";
import { formatINRCompact } from "@/lib/currency";
import type { EntryFormState, EntryRecord, EntryType, Person } from "@/types";

interface EntryFormModalProps {
  open: boolean;
  entry: EntryRecord | null;
  defaultCreatedBy: Person;
  onClose: () => void;
  onSubmit: (entry: EntryRecord) => Promise<void> | void;
  saving?: boolean;
}

function buildTypeDescription(type: EntryType): string {
  switch (type) {
    case "shared_purchase":
      return "Split a shared purchase 50/50.";
    case "home_expense":
      return "Record a common household expense.";
    case "loan":
      return "Track principal responsibility and EMI payments.";
    case "transfer":
      return "Record a direct transfer that settles part of the balance.";
  }
}

export default function EntryFormModal({
  open,
  entry,
  defaultCreatedBy,
  onClose,
  onSubmit,
  saving,
}: EntryFormModalProps) {
  const [form, setForm] = useState<EntryFormState>(() => createEmptyEntryForm(defaultCreatedBy));
  const [manualSharedTotal, setManualSharedTotal] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    if (entry) {
      const next = entryToFormState(entry);
      setForm(next);
      setManualSharedTotal(
        next.type === "shared_purchase"
          ? normalizeMoneyInput(next.totalAmount) !==
              normalizeMoneyInput(next.paidByAnil) + normalizeMoneyInput(next.paidByManish)
          : false,
      );
    } else {
      setForm(createEmptyEntryForm(defaultCreatedBy));
      setManualSharedTotal(false);
    }

    setError(null);
  }, [open, entry, defaultCreatedBy]);

  useEffect(() => {
    if (form.type !== "shared_purchase" || manualSharedTotal) {
      return;
    }

    const nextTotal = normalizeMoneyInput(form.paidByAnil) + normalizeMoneyInput(form.paidByManish);
    const nextValue = nextTotal ? String(nextTotal) : "";

    setForm((current) => (current.totalAmount === nextValue ? current : { ...current, totalAmount: nextValue }));
  }, [form.paidByAnil, form.paidByManish, form.type, manualSharedTotal]);

  const sharedPreview = useMemo(() => {
    const draft = formToEntry(form, entry);
    return calculateEntryView(draft);
  }, [entry, form]);

  if (!open) {
    return null;
  }

  function update<K extends keyof EntryFormState>(key: K, value: EntryFormState[K]) {
    setForm((current) => {
      const next = { ...current, [key]: value };
      if (key === "type") {
        return applyTypeDefaults(next, value as EntryType);
      }

      return next;
    });
  }

  function handleTypeChange(type: EntryType) {
    setForm((current) => {
      const next = applyTypeDefaults(current, type);
      if (type !== "shared_purchase") {
        setManualSharedTotal(false);
      }
      if (!next.category) {
        next.category = getDefaultCategory(type);
      }
      return next;
    });
  }

  function handleClose() {
    if (saving) {
      return;
    }

    onClose();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!form.description.trim()) {
      setError("Please add a description.");
      return;
    }

    if (!form.category.trim()) {
      setError("Please add a category.");
      return;
    }

    if (!form.date) {
      setError("Please choose a date.");
      return;
    }

    if (form.type === "shared_purchase") {
      if (normalizeMoneyInput(form.paidByAnil) + normalizeMoneyInput(form.paidByManish) <= 0) {
        setError("Add at least one paid amount for the shared purchase.");
        return;
      }
    }

    if (form.type === "home_expense" && normalizeMoneyInput(form.totalAmount) <= 0) {
      setError("Add a total amount for the home expense.");
      return;
    }

    if (form.type === "loan" && normalizeMoneyInput(form.loanPrincipal) <= 0) {
      setError("Add the loan principal amount.");
      return;
    }

    if (form.type === "transfer") {
      if (!form.transferFrom || !form.transferTo) {
        setError("Choose who paid and who received the transfer.");
        return;
      }

      if (form.transferFrom === form.transferTo) {
        setError("Transfer from and to cannot be the same person.");
        return;
      }

      if (normalizeMoneyInput(form.totalAmount) <= 0) {
        setError("Add a transfer amount.");
        return;
      }
    }

    await onSubmit(formToEntry(form, entry));
  }

  const title = entry ? "Edit entry" : "Add entry";
  const description = buildTypeDescription(form.type);
  const totalValue = normalizeMoneyInput(form.totalAmount);
  const loanPrincipalValue = normalizeMoneyInput(form.loanPrincipal);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/75 px-4 py-6 backdrop-blur-sm sm:items-center sm:px-6">
      <div
        className="absolute inset-0"
        onClick={handleClose}
        aria-hidden="true"
      />
      <section className="relative z-10 w-full max-w-4xl rounded-[2rem] border border-white/10 bg-slate-950/95 p-5 shadow-2xl shadow-black/40 sm:p-8">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div className="space-y-2">
            <p className="heading-accent text-xs text-slate-400">ENTRY FORM</p>
            <h2 className="text-2xl font-semibold text-white">{title}</h2>
            <p className="text-sm text-slate-400">{description}</p>
          </div>

          <button type="button" className="secondary-button px-3 py-2" onClick={handleClose}>
            <X className="h-4 w-4" />
          </button>
        </div>

        <form className="space-y-6" onSubmit={handleSubmit}>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <label className="space-y-2 text-sm text-slate-300">
              <span className="font-medium">Date</span>
              <input
                type="date"
                className="soft-input"
                value={form.date}
                onChange={(event) => update("date", event.target.value)}
              />
            </label>

            <label className="space-y-2 text-sm text-slate-300">
              <span className="font-medium">Type</span>
              <select
                className="soft-select"
                value={form.type}
                onChange={(event) => handleTypeChange(event.target.value as EntryType)}
              >
                <option value="shared_purchase">Shared Purchase</option>
                <option value="home_expense">Home/Common Expense</option>
                <option value="loan">Loan</option>
                <option value="transfer">Direct Transfer</option>
              </select>
            </label>

            <label className="space-y-2 text-sm text-slate-300">
              <span className="font-medium">Created by</span>
              <select
                className="soft-select"
                value={form.createdBy}
                onChange={(event) => update("createdBy", event.target.value as Person)}
              >
                <option value="anil">Anil</option>
                <option value="manish">Manish</option>
              </select>
            </label>

            <label className="space-y-2 text-sm text-slate-300 md:col-span-2 xl:col-span-2">
              <span className="font-medium">Description</span>
              <input
                className="soft-input"
                value={form.description}
                onChange={(event) => update("description", event.target.value)}
                placeholder="What was purchased or paid?"
              />
            </label>

            <label className="space-y-2 text-sm text-slate-300">
              <span className="font-medium">Category</span>
              <input
                className="soft-input"
                value={form.category}
                onChange={(event) => update("category", event.target.value)}
                placeholder={getDefaultCategory(form.type)}
              />
            </label>
          </div>

          {form.type === "shared_purchase" ? (
            <div className="grid gap-4 rounded-[1.5rem] border border-white/10 bg-white/5 p-4 lg:grid-cols-3">
              <label className="space-y-2 text-sm text-slate-300">
                <span className="font-medium">Paid by Anil</span>
                <input
                  className="soft-input"
                  inputMode="numeric"
                  value={form.paidByAnil}
                  onChange={(event) => update("paidByAnil", event.target.value)}
                  placeholder="0"
                />
              </label>

              <label className="space-y-2 text-sm text-slate-300">
                <span className="font-medium">Paid by Manish</span>
                <input
                  className="soft-input"
                  inputMode="numeric"
                  value={form.paidByManish}
                  onChange={(event) => update("paidByManish", event.target.value)}
                  placeholder="0"
                />
              </label>

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-medium text-slate-300">Total amount</span>
                  <button
                    type="button"
                    className="text-xs font-semibold text-teal-300 transition hover:text-teal-200"
                    onClick={() => {
                      const nextTotal =
                        normalizeMoneyInput(form.paidByAnil) + normalizeMoneyInput(form.paidByManish);
                      setManualSharedTotal(false);
                      setForm((current) => ({ ...current, totalAmount: nextTotal ? String(nextTotal) : "" }));
                    }}
                  >
                    Use auto total
                  </button>
                </div>
                <input
                  className="soft-input"
                  inputMode="numeric"
                  value={form.totalAmount}
                  onChange={(event) => {
                    setManualSharedTotal(true);
                    update("totalAmount", event.target.value);
                  }}
                  placeholder="Auto-filled from payments"
                />
                <p className="text-xs text-slate-400">
                  {manualSharedTotal
                    ? "Manual total is locked in until you switch back to auto total."
                    : `Auto total: ${formatINRCompact(sharedPreview.totalAmount)}`}
                </p>
              </div>
            </div>
          ) : null}

          {form.type === "home_expense" ? (
            <div className="grid gap-4 rounded-[1.5rem] border border-white/10 bg-white/5 p-4 md:grid-cols-2">
              <label className="space-y-2 text-sm text-slate-300">
                <span className="font-medium">Total amount</span>
                <input
                  className="soft-input"
                  inputMode="numeric"
                  value={form.totalAmount}
                  onChange={(event) => update("totalAmount", event.target.value)}
                  placeholder="0"
                />
              </label>

              <label className="space-y-2 text-sm text-slate-300">
                <span className="font-medium">Paid by</span>
                <select
                  className="soft-select"
                  value={form.homePaidBy}
                  onChange={(event) => update("homePaidBy", event.target.value as Person)}
                >
                  <option value="anil">Anil</option>
                  <option value="manish">Manish</option>
                </select>
              </label>
            </div>
          ) : null}

          {form.type === "loan" ? (
            <div className="grid gap-4 rounded-[1.5rem] border border-white/10 bg-white/5 p-4 lg:grid-cols-2">
              <label className="space-y-2 text-sm text-slate-300">
                <span className="font-medium">Loan principal</span>
                <input
                  className="soft-input"
                  inputMode="numeric"
                  value={form.loanPrincipal}
                  onChange={(event) => update("loanPrincipal", event.target.value)}
                  placeholder="0"
                />
              </label>

              <label className="space-y-2 text-sm text-slate-300">
                <span className="font-medium">EMI amount (optional)</span>
                <input
                  className="soft-input"
                  inputMode="numeric"
                  value={form.emiAmount}
                  onChange={(event) => update("emiAmount", event.target.value)}
                  placeholder="0"
                />
              </label>

              <label className="space-y-2 text-sm text-slate-300">
                <span className="font-medium">EMI paid by Anil</span>
                <input
                  className="soft-input"
                  inputMode="numeric"
                  value={form.paidByAnil}
                  onChange={(event) => update("paidByAnil", event.target.value)}
                  placeholder="0"
                />
              </label>

              <label className="space-y-2 text-sm text-slate-300">
                <span className="font-medium">EMI paid by Manish</span>
                <input
                  className="soft-input"
                  inputMode="numeric"
                  value={form.paidByManish}
                  onChange={(event) => update("paidByManish", event.target.value)}
                  placeholder="0"
                />
              </label>

              <div className="rounded-[1.5rem] border border-white/10 bg-slate-950/50 p-4 lg:col-span-2">
                <p className="text-sm font-medium text-slate-300">Principal split preview</p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Anil share</p>
                    <p className="mt-2 text-lg font-semibold text-white">
                      {formatINRCompact(loanPrincipalValue / 2)}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Manish share</p>
                    <p className="mt-2 text-lg font-semibold text-white">
                      {formatINRCompact(loanPrincipalValue / 2)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          {form.type === "transfer" ? (
            <div className="grid gap-4 rounded-[1.5rem] border border-white/10 bg-white/5 p-4 md:grid-cols-3">
              <label className="space-y-2 text-sm text-slate-300">
                <span className="font-medium">From person</span>
                <select
                  className="soft-select"
                  value={form.transferFrom}
                  onChange={(event) => update("transferFrom", event.target.value as Person)}
                >
                  <option value="">Select</option>
                  <option value="anil">Anil</option>
                  <option value="manish">Manish</option>
                </select>
              </label>

              <label className="space-y-2 text-sm text-slate-300">
                <span className="font-medium">To person</span>
                <select
                  className="soft-select"
                  value={form.transferTo}
                  onChange={(event) => update("transferTo", event.target.value as Person)}
                >
                  <option value="">Select</option>
                  <option value="anil">Anil</option>
                  <option value="manish">Manish</option>
                </select>
              </label>

              <label className="space-y-2 text-sm text-slate-300">
                <span className="font-medium">Amount</span>
                <input
                  className="soft-input"
                  inputMode="numeric"
                  value={form.totalAmount}
                  onChange={(event) => update("totalAmount", event.target.value)}
                  placeholder="0"
                />
              </label>
            </div>
          ) : null}

          <label className="space-y-2 text-sm text-slate-300">
            <span className="font-medium">Notes</span>
            <textarea
              className="soft-input min-h-28 resize-y"
              value={form.notes}
              onChange={(event) => update("notes", event.target.value)}
              placeholder="Optional note or reference."
            />
          </label>

          {error ? (
            <p className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
              {error}
            </p>
          ) : null}

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" className="secondary-button" onClick={handleClose}>
              Cancel
            </button>
            <button type="submit" className="primary-button" disabled={saving}>
              {saving ? "Saving..." : entry ? "Save changes" : "Add entry"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
