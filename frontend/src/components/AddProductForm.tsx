import { useState } from "react";
import { Plus } from "lucide-react";
import { addProduct } from "../api/client";
import type { Product } from "../types";

interface Props {
  onAdded: () => void;
}

export default function AddProductForm({ onAdded }: Props) {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const product = await addProduct(url.trim());
      onAdded();
      setUrl("");
    } catch (err) {
      console.error("ERRORE FORM:", err);
      setError(
        "Impossibile leggere il prezzo da questo URL. Prova con un altro prodotto.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mb-6">
      <div className="flex gap-2.5">
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="Incolla l'URL di un prodotto..."
          disabled={loading}
          required
          className="flex-1 rounded-lg border border-slate-800 bg-slate-900 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-400 disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={loading}
          className="flex items-center gap-1.5 rounded-lg bg-emerald-400 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus size={16} />
          {loading ? "Leggo il prezzo..." : "Aggiungi"}
        </button>
      </div>
      {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
    </form>
  );
}
