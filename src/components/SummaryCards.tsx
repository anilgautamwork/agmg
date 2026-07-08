import { ArrowDownRight, ArrowUpRight, Banknote, Home, Repeat2, ReceiptText } from "lucide-react";
import { formatINRCompact } from "@/lib/currency";
import { createEntrySummary } from "@/lib/calculations";

type EntrySummary = ReturnType<typeof createEntrySummary>;

interface SummaryCardsProps {
  summary: EntrySummary;
}

const cards = [
  {
    key: "sharedPurchase",
    label: "Shared purchases",
    icon: ReceiptText,
    tone: "from-cyan-400/15 to-cyan-500/5 text-cyan-200",
  },
  {
    key: "homeExpense",
    label: "Home expenses",
    icon: Home,
    tone: "from-amber-400/15 to-amber-500/5 text-amber-200",
  },
  {
    key: "loanPayment",
    label: "Loan / EMI payments",
    icon: Banknote,
    tone: "from-violet-400/15 to-violet-500/5 text-violet-200",
  },
  {
    key: "transfer",
    label: "Direct transfers",
    icon: Repeat2,
    tone: "from-emerald-400/15 to-emerald-500/5 text-emerald-200",
  },
  {
    key: "paidByAnil",
    label: "Total paid by Anil",
    icon: ArrowUpRight,
    tone: "from-sky-400/15 to-sky-500/5 text-sky-200",
  },
  {
    key: "paidByManish",
    label: "Total paid by Manish",
    icon: ArrowDownRight,
    tone: "from-rose-400/15 to-rose-500/5 text-rose-200",
  },
] as const;

export default function SummaryCards({ summary }: SummaryCardsProps) {
  return (
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {cards.map((card) => {
        const Icon = card.icon;
        const value = summary[card.key];

        return (
          <article
            key={card.key}
            className="stat-card relative overflow-hidden"
          >
            <div className={`absolute inset-0 bg-gradient-to-br ${card.tone} opacity-90`} />
            <div className="relative flex items-start justify-between gap-3">
              <div className="space-y-2">
                <p className="text-sm font-medium text-slate-300">{card.label}</p>
                <p className="text-2xl font-semibold text-white">{formatINRCompact(value)}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-3 text-white/90">
                <Icon className="h-5 w-5" />
              </div>
            </div>
          </article>
        );
      })}
    </section>
  );
}
