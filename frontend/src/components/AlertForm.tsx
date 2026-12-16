import { useState } from "react";
import { createAlert } from "../api/client";

interface Props {
  productId: number;
  onCreated: () => void;
}

export default function AlertForm({ productId, onCreated }: Props) {
  const [target, setTarget] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const value = Number(target.replace(",", "."));
    if (!value || value <= 0) {
      setError("Inserisci un prezzo valido");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      await createAlert(productId, value);
      setTarget("");
      onCreated();
    } catch {
      setError("Impossibile creare l'alert");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="flex gap-2.5">
        <input
          type="text"
          inputMode="decimal"
          value={target}
          onChange={(e) => setTarget(e.target.value)}
          placeholder="Avvisami sotto i... (es. 99,90)"
          className="flex-1 rounded-lg border border-slate-800 bg-slate-900 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-400"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-emerald-400 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-300 disabled:opacity-50"
        >
          Crea alert
        </button>
      </div>
      {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
    </form>
  );
}
