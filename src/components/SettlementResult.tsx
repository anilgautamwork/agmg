import { ChevronRight, Scale } from "lucide-react";
import { formatINRCompact } from "@/lib/currency";

interface SettlementResultProps {
  netBalance: number;
  settlementLabel: string;
}

export default function SettlementResult({
  netBalance,
  settlementLabel,
}: SettlementResultProps) {
  const tone =
    Math.abs(netBalance) < 0.5
      ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-100"
      : netBalance > 0
        ? "border-cyan-500/25 bg-cyan-500/10 text-cyan-100"
        : "border-amber-500/25 bg-amber-500/10 text-amber-100";

  return (
    <section className={`glass-panel rounded-[2rem] border ${tone} p-6 sm:p-8`}>
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-medium uppercase tracking-[0.2em] text-white/70">
            <Scale className="h-4 w-4" />
            Settlement result
          </div>
          <h3 className="max-w-2xl text-2xl font-semibold text-white sm:text-3xl">{settlementLabel}</h3>
          <p className="max-w-2xl text-sm leading-6 text-slate-300">
            Positive balance means Manish owes Anil. Negative balance means Anil owes Manish.
          </p>
        </div>

        <div className="rounded-[1.75rem] border border-white/10 bg-slate-950/50 px-6 py-5">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-slate-400">Current net</p>
          <p className="mt-3 text-3xl font-semibold text-white">{formatINRCompact(Math.abs(netBalance))}</p>
          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-200">
            <ChevronRight className="h-4 w-4" />
            {netBalance > 0 ? "Manish pays Anil" : netBalance < 0 ? "Anil pays Manish" : "Settled"}
          </div>
        </div>
      </div>
    </section>
  );
}
