import { useEffect, useState } from "react";
import { getProducts } from "../api/client";
import type { Product } from "../types";
import AddProductForm from "../components/AddProductForm";
import ProductCard from "../components/ProductCard";
import Spinner from "../components/Spinner";

export default function Dashboard() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getProducts()
      .then(setProducts)
      .catch(() =>
        setError("Impossibile caricare i prodotti. Il server è attivo?"),
      )
      .finally(() => setLoading(false));
  }, []);

  const handleAdded = () => {
    getProducts().then(setProducts);
  };

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">I tuoi prodotti</h1>

      <AddProductForm onAdded={handleAdded} />

      {loading && <Spinner label="Carico i prodotti..." />}
      {error && <p className="text-red-400">{error}</p>}

      {!loading && !error && products.length === 0 && (
        <p className="py-10 text-center text-slate-400">
          Nessun prodotto ancora. Incolla un URL qui sopra per iniziare.
        </p>
      )}

      <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-4">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </div>
  );
}
