import { useState } from "react";
import { Sparkles } from "lucide-react";
import { getProductVerdict } from "../api/client";
import type { Verdict } from "../types";

const styles = {
  buy: {
    label: "Buon momento per comprare",
    cls: "border-emerald-400 text-emerald-400",
  },
  wait: { label: "Meglio aspettare", cls: "border-amber-400 text-amber-400" },
  neutral: { label: "Nella norma", cls: "border-slate-500 text-slate-300" },
};

export default function VerdictCard({ productId }: { productId: number }) {
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const ask = async () => {
    setLoading(true);
    setError(null);
    try {
      setVerdict(await getProductVerdict(productId));
    } catch {
      setError("Verdetto non disponibile al momento.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="flex items-center gap-2 font-semibold">
          <Sparkles size={16} className="text-emerald-400" /> Verdetto AI
        </h3>
        <button
          onClick={ask}
          disabled={loading}
          className="rounded-lg border border-slate-700 px-3 py-1 text-sm hover:border-emerald-400 disabled:opacity-50"
        >
          {loading ? "Analizzo..." : verdict ? "Rigenera" : "Chiedi"}
        </button>
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}

      {verdict && (
        <div
          className={`rounded-lg border-l-4 bg-slate-950 p-3 ${styles[verdict.verdict].cls}`}
        >
          <p className="mb-1 font-semibold">{styles[verdict.verdict].label}</p>
          <p className="text-sm text-slate-300">{verdict.summary}</p>
        </div>
      )}

      {!verdict && !error && !loading && (
        <p className="text-sm text-slate-400">
          L'AI analizza lo storico prezzi e ti dice se è un buon momento per
          comprare.
        </p>
      )}
    </div>
  );
}
