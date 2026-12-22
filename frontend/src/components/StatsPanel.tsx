import { TrendingDown, TrendingUp, Minus } from "lucide-react";
import type { ProductStats } from "../types";
import { formatPrice } from "../utils/format";

interface Props {
  stats: ProductStats;
  currentPrice: string | null;
}

export default function StatsPanel({ stats, currentPrice }: Props) {
  const current = Number(currentPrice);
  const min = Number(stats.min_price);
  const first = Number(stats.first_price);

  const atLow = stats.samples > 1 && current > 0 && current <= min;
  const change = first > 0 ? ((current - first) / first) * 100 : 0;

  const Icon = change < 0 ? TrendingDown : change > 0 ? TrendingUp : Minus;
  const changeColor =
    change < 0
      ? "text-emerald-400"
      : change > 0
        ? "text-red-400"
        : "text-slate-400";

  const items = [
    { label: "Minimo", value: formatPrice(stats.min_price) },
    { label: "Massimo", value: formatPrice(stats.max_price) },
    { label: "Media", value: formatPrice(stats.avg_price) },
    { label: "Controlli", value: String(stats.samples) },
  ];

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-3">
        {atLow && (
          <span className="rounded-full bg-emerald-400/15 px-3 py-1 text-xs font-semibold text-emerald-400">
            Ai minimi storici
          </span>
        )}
        <span
          className={`inline-flex items-center gap-1 text-sm ${changeColor}`}
        >
          <Icon size={14} />
          {change > 0 ? "+" : ""}
          {change.toFixed(1)}% dal primo controllo
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {items.map((i) => (
          <div
            key={i.label}
            className="rounded-lg border border-slate-800 bg-slate-900 p-3"
          >
            <p className="text-xs text-slate-400">{i.label}</p>
            <p className="text-lg font-semibold">{i.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
