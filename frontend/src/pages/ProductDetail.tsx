import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ExternalLink, Trash2, RefreshCw } from "lucide-react";
import {
  getProducts,
  getProductHistory,
  getAlerts,
  deleteProduct,
  deleteAlert,
  refreshProduct,
} from "../api/client";
import { getProductStats } from "../api/client";
import type { ProductStats } from "../types";
import StatsPanel from "../components/StatsPanel";
import type { Product, PricePoint, Alert } from "../types";
import { formatPrice, formatDate } from "../utils/format";
import PriceChart from "../components/PriceChart";
import AlertForm from "../components/AlertForm";
import AlertList from "../components/AlertList";
import Spinner from "../components/Spinner";

export default function ProductDetail() {
  const { id } = useParams();
  const productId = Number(id);
  const navigate = useNavigate();

  const [product, setProduct] = useState<Product | null>(null);
  const [history, setHistory] = useState<PricePoint[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [stats, setStats] = useState<ProductStats | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAlerts = useCallback(async () => {
    const all = await getAlerts();
    setAlerts(all.filter((a) => a.product_id === productId));
  }, [productId]);

  const loadAll = useCallback(async () => {
    const [products, hist, allAlerts, st] = await Promise.all([
      getProducts(),
      getProductHistory(productId),
      getAlerts(),
      getProductStats(productId),
    ]);
    const found = products.find((p) => p.id === productId) ?? null;
    if (!found) {
      setError("Prodotto non trovato");
      return;
    }
    setProduct(found);
    setHistory(hist);
    setAlerts(allAlerts.filter((a) => a.product_id === productId));
    setStats(st);
  }, [productId]);

  useEffect(() => {
    loadAll()
      .catch(() => setError("Errore nel caricamento"))
      .finally(() => setLoading(false));
  }, [loadAll]);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshProduct(productId);
      await loadAll();
    } catch {
      alert("Impossibile aggiornare il prezzo. Riprova tra poco.");
    } finally {
      setRefreshing(false);
    }
  };

  const handleDeleteProduct = async () => {
    if (!confirm("Eliminare questo prodotto e tutto il suo storico?")) return;
    await deleteProduct(productId);
    navigate("/");
  };

  const handleDeleteAlert = async (alertId: number) => {
    await deleteAlert(alertId);
    loadAlerts();
  };

  if (loading) return <Spinner label="Carico il prodotto..." />;
  if (error || !product)
    return <p className="text-red-400">{error ?? "Errore"}</p>;

  return (
    <div>
      <Link
        to="/"
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white"
      >
        <ArrowLeft size={16} /> Torna ai prodotti
      </Link>

      <div className="mb-8 flex flex-col gap-5 sm:flex-row">
        <div className="flex h-40 w-40 shrink-0 items-center justify-center rounded-xl bg-white">
          {product.image_url && (
            <img
              src={product.image_url}
              alt={product.name}
              className="max-h-full max-w-full object-contain"
            />
          )}
        </div>
        <div>
          <h1 className="mb-2 text-2xl font-bold">{product.name}</h1>
          <p className="text-3xl font-bold text-emerald-400">
            {formatPrice(product.current_price)}
          </p>
          <p className="mb-3 text-sm text-slate-400">
            Ultimo controllo: {formatDate(product.last_checked_at)}
          </p>
          <div className="flex gap-3">
            <a
              href={product.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-sm hover:border-emerald-400"
            >
              <ExternalLink size={14} /> Vai al negozio
            </a>
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-400 px-3 py-1.5 text-sm font-semibold text-slate-950 hover:bg-emerald-300 disabled:opacity-50"
            >
              <RefreshCw
                size={14}
                className={refreshing ? "animate-spin" : ""}
              />
              {refreshing ? "Controllo..." : "Controlla ora"}
            </button>
            <button
              onClick={handleDeleteProduct}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-400 px-3 py-1.5 text-sm text-red-400 hover:bg-red-400/10"
            >
              <Trash2 size={14} /> Elimina
            </button>
          </div>
        </div>
      </div>

      {stats && (
        <section className="mb-8">
          <StatsPanel stats={stats} currentPrice={product.current_price} />
        </section>
      )}

      <section className="mb-8">
        <h2 className="mb-3 text-lg font-semibold">Storico prezzi</h2>
        <PriceChart data={history} />
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold">Alert</h2>
        <div className="mb-4">
          <AlertForm productId={productId} onCreated={loadAlerts} />
        </div>
        <AlertList alerts={alerts} onDelete={handleDeleteAlert} />
      </section>
    </div>
  );
}
