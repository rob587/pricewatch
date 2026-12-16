import { Trash2, BellRing, Bell } from "lucide-react";
import type { Alert } from "../types";
import { formatPrice, formatDate } from "../utils/format";

interface Props {
  alerts: Alert[];
  onDelete: (id: number) => void;
  showProduct?: boolean;
}

export default function AlertList({
  alerts,
  onDelete,
  showProduct = false,
}: Props) {
  if (alerts.length === 0) {
    return <p className="text-slate-400">Nessun alert.</p>;
  }

  return (
    <ul className="space-y-2">
      {alerts.map((a) => {
        const triggered = Boolean(a.triggered);
        return (
          <li
            key={a.id}
            className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900 px-4 py-3"
          >
            <div className="flex items-center gap-3">
              {triggered ? (
                <BellRing size={18} className="text-emerald-400" />
              ) : (
                <Bell size={18} className="text-slate-400" />
              )}
              <div>
                {showProduct && (
                  <p className="text-sm font-medium">{a.product_name}</p>
                )}
                <p className="text-sm">
                  Soglia:{" "}
                  <span className="font-semibold">
                    {formatPrice(a.target_price)}
                  </span>
                </p>
                <p className="text-xs text-slate-400">
                  {triggered
                    ? `Scattato: ${formatDate(a.triggered_at)}`
                    : "In attesa"}
                </p>
              </div>
            </div>
            <button
              onClick={() => onDelete(a.id)}
              className="text-slate-400 transition hover:text-red-400"
              aria-label="Elimina alert"
            >
              <Trash2 size={18} />
            </button>
          </li>
        );
      })}
    </ul>
  );
}
