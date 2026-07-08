const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function formatINR(amount: number): string {
  return inrFormatter.format(Number.isFinite(amount) ? amount : 0);
}

export function formatINRCompact(amount: number): string {
  return formatINR(Math.round(amount));
}

export function formatDateLabel(date: string): string {
  if (!date) {
    return "—";
  }

  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return date;
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

export function toMoneyInputValue(value: number): string {
  return Number.isFinite(value) && value !== 0 ? String(Math.round(value)) : "";
}
