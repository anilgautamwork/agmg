import { FilterX } from "lucide-react";
import type { FilterState } from "@/types";
import { getEntryTypeLabel } from "@/lib/calculations";

interface FiltersProps {
  filters: FilterState;
  onChange: (filters: FilterState) => void;
  categoryOptions: string[];
  entryCount: number;
  visibleCount: number;
}

const typeOptions: Array<{ value: FilterState["type"]; label: string }> = [
  { value: "all", label: "All" },
  { value: "shared_purchase", label: getEntryTypeLabel("shared_purchase") },
  { value: "home_expense", label: getEntryTypeLabel("home_expense") },
  { value: "loan", label: getEntryTypeLabel("loan") },
  { value: "transfer", label: getEntryTypeLabel("transfer") },
];

export default function Filters({
  filters,
  onChange,
  categoryOptions,
  entryCount,
  visibleCount,
}: FiltersProps) {
  function update<K extends keyof FilterState>(key: K, value: FilterState[K]) {
    onChange({ ...filters, [key]: value });
  }

  return (
    <section className="glass-panel rounded-[2rem] p-5 sm:p-6">
      <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
        <div className="grid flex-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <label className="space-y-2 text-sm text-slate-300">
            <span className="font-medium">Type</span>
            <select
              className="soft-select"
              value={filters.type}
              onChange={(event) => update("type", event.target.value as FilterState["type"])}
            >
              {typeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-2 text-sm text-slate-300">
            <span className="font-medium">Category</span>
            <input
              className="soft-input"
              list="category-options"
              placeholder="Search category"
              value={filters.category}
              onChange={(event) => update("category", event.target.value)}
            />
            <datalist id="category-options">
              {categoryOptions.map((category) => (
                <option key={category} value={category} />
              ))}
            </datalist>
          </label>

          <label className="space-y-2 text-sm text-slate-300">
            <span className="font-medium">From date</span>
            <input
              type="date"
              className="soft-input"
              value={filters.fromDate}
              onChange={(event) => update("fromDate", event.target.value)}
            />
          </label>

          <label className="space-y-2 text-sm text-slate-300">
            <span className="font-medium">To date</span>
            <input
              type="date"
              className="soft-input"
              value={filters.toDate}
              onChange={(event) => update("toDate", event.target.value)}
            />
          </label>
        </div>

        <div className="flex flex-col gap-3 xl:items-end">
          <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-300">
            Showing <span className="font-semibold text-white">{visibleCount}</span> of{" "}
            <span className="font-semibold text-white">{entryCount}</span> entries
          </div>

          <button
            type="button"
            className="secondary-button w-full xl:w-auto"
            onClick={() =>
              onChange({
                type: "all",
                category: "",
                fromDate: "",
                toDate: "",
              })
            }
          >
            <FilterX className="h-4 w-4" />
            Reset filters
          </button>
        </div>
      </div>
    </section>
  );
}
